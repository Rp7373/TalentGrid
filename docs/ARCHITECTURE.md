# TalentGrid – System Architecture

This document outlines the architectural principles, authentication workflows, and system design for **TalentGrid**.

---

## 1. High-Level Architecture Overview

TalentGrid is architected as a **modular monolithic MERN stack application** with a clean decoupled React Single Page Application (SPA) on the frontend and an Express REST API on the backend.

```
┌─────────────────────────────────────────────────────────────┐
│                       Client Browser                        │
│  (React 18 + Vite 6 + Tailwind CSS + React Context API)     │
└───────────────▲─────────────────────────────┬───────────────┘
                │                             │
    HTTP Responses (JSON)          HTTP Requests (Fetch)
    HttpOnly Session Cookie        Credentials: include
                │                             │
┌───────────────┴─────────────────────────────▼───────────────┐
│                    Express.js REST API                      │
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ Middleware Pipeline:                                │   │
│   │ 1. CORS (credentials: true)                         │   │
│   │ 2. JSON & URL-encoded body parsers                  │   │
│   │ 3. Lightweight Cookie Parser                        │   │
│   │ 4. Route Dispatchers (/api/health, /api/auth)       │   │
│   │ 5. Error & 404 Handlers                             │   │
│   └─────────────────────────────────────────────────────┘   │
│                                                             │
│   ┌─────────────────────────────────────────────────────┐   │
│   │ Auth & Security Layer:                              │   │
│   │ • bcrypt.js (10 salt rounds for passwords)          │   │
│   │ • jsonwebtoken (JWT with 7-day expiration)          │   │
│   │ • authenticate middleware (checks cookie/Bearer)    │   │
│   │ • authorizeRoles middleware (enforces 403 blocks)   │   │
│   └─────────────────────────────────────────────────────┘   │
└─────────────────────────────┬───────────────────────────────┘
                              │
                    Mongoose ORM Connection
                              │
┌─────────────────────────────▼───────────────────────────────┐
│                     MongoDB Database                        │
│            (Users Collection with Role Schemas)             │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Authentication Flow

### Registration Flow
1. User submits role-specific registration form on frontend (`/register/student`, `/register/business`, or `/register/university`).
2. Client-side validation checks field lengths, required values, email format, and password confirmation.
3. Native Fetch request posts data to backend with `credentials: 'include'`.
4. Backend `express-validator` validates and sanitizes input.
5. Controller checks for duplicate accounts; returns `409 Conflict` if email exists.
6. Mongoose `pre('save')` hook hashes password with `bcryptjs`.
7. User record created in MongoDB. No JWT or authentication cookie is issued upon registration; any existing cookie is explicitly cleared.
8. User is directed to `/login` with a clear confirmation toast to sign in separately.

### Login Flow
1. User enters email and password at `/login`.
2. Backend queries user with `.select('+password')`.
3. `user.matchPassword(enteredPassword)` executes `bcrypt.compare`.
4. If invalid, server returns `401 Unauthorized` (`"Invalid email address or password"`).
5. If valid and account is `active`, server generates a `familyId`, signs a 15-minute access JWT (`JWT_ACCESS_SECRET` / `JWT_SECRET`) and a 7-day refresh JWT (`JWT_REFRESH_SECRET`), and persists the SHA-256 hash of the refresh token in MongoDB (`RefreshToken`).
6. Server sets both HttpOnly cookies (`token` on `/` with 15m expiry, and `refreshToken` on `/api/auth` with 7d expiry; `Secure` in production and configurable `SameSite` supporting `None` for cross-site Vercel/Render deployments).
7. Frontend `AuthContext` receives user details, updates state, and redirects user to their role-specific dashboard:
   - `student` → `/student/dashboard`
   - `business` → `/business/dashboard`
   - `university` → `/university/dashboard`
   - `admin` → `/admin/dashboard`

### Refresh Token Rotation & Reuse Detection Flow
1. Client sends `POST /api/auth/refresh` with the HttpOnly `refreshToken` cookie.
2. Backend verifies the refresh JWT signature and expiration (`JWT_REFRESH_SECRET`), computes its SHA-256 hash, and atomically claims the active database record via `RefreshToken.findOneAndUpdate({ tokenHash, revokedAt: null, expiresAt: { $gt: now } })`.
3. If the token was already revoked, reuse is detected: all active tokens in that `familyId` are revoked immediately, cookies are cleared, and `401 Unauthorized` is returned.
4. If valid and user remains `active`, a new access + refresh token pair is minted in the same `familyId`, the new SHA-256 hash is persisted with `replacedByTokenHash` linked on the prior record, and updated HttpOnly cookies are set.
5. On explicit `POST /api/auth/logout` or admin user suspension (`PATCH /api/admin/users/:id/suspend`), active refresh tokens are revoked in MongoDB and cookies are cleared.

### Session Persistence Flow
1. When user reloads the application, `AuthProvider` calls `GET /api/auth/me`.
2. Browser automatically transmits the HttpOnly `token` cookie with `credentials: 'include'`.
3. `auth.middleware.js` verifies the JWT signature and populates `req.user`.
4. If valid, user state is restored immediately.
5. If expired or missing, `user` resets to `null` and protected routes redirect to `/login`.

---

## 3. Role-Based Access Control (RBAC)

TalentGrid enforces role-based access control **on both frontend and backend**:

1. **Frontend Enforcement (`ProtectedRoute.jsx`):**
   - Intercepts route navigation.
   - If not authenticated, redirects to `/login` preserving target route in `location.state.from`.
   - If user attempts to navigate to a dashboard outside their role, automatically redirects them to their authorized role dashboard.
2. **Backend Enforcement (`role.middleware.js`):**
   - Evaluates `req.user.role` extracted from the cryptographically signed JWT.
   - Rejects unauthorized access with `403 Forbidden` (`"Forbidden: Role 'student' is not authorized to access this resource"`).
   - Prevents bypass through direct API probing or modified client state.
3. **Admin Privilege Isolation:**
   - The `admin` role cannot be registered through public endpoints (`POST /api/auth/register/admin` returns `404 Not Found`).
   - Admins can only be provisioned through server-level execution (`npm run seed:admin`) using environment variables.

---

## 4. Security Architecture & CSRF Defense Decision

Cookie-based authentication requires explicit CSRF (Cross-Site Request Forgery) protection strategies. The TalentGrid security architecture employs a layered defense-in-depth model:

1. **`SameSite=Lax` Cookie Attribute (Primary Defense):**
   - The authentication cookie (`token`) is set with `SameSite: 'lax'` (or configurable via `COOKIE_SAMESITE`).
   - In modern browsers, `SameSite=Lax` guarantees that the authentication cookie is **never attached to cross-site subrequests** (e.g. `fetch()`, `XMLHttpRequest`) or cross-site data-mutating requests (`POST`, `PUT`, `DELETE`, `PATCH`).
   - This prevents malicious third-party websites from executing authenticated actions on behalf of a logged-in user.

2. **CORS Strict Origin Whitelisting:**
   - The Express backend strictly validates `req.headers.origin` against the allowed `CLIENT_URL` (e.g. `http://localhost:5173` in development, production client URL in production).
   - Wildcards (`*`) are disallowed when `credentials: true`.
   - Unauthorized origins are rejected immediately with a CORS policy violation error.

3. **Preflight Enforcement for JSON Payloads:**
   - All state-altering API requests (`/api/auth/*`) require `Content-Type: application/json`.
   - Standard HTML forms cannot send `application/json` without triggering a browser CORS preflight `OPTIONS` request.
   - The preflight request does not include credentials; if the origin is not whitelisted by CORS, the preflight fails and the browser drops the actual mutating request before it can reach the backend handler.

4. **HttpOnly & Secure Flags:**
   - `httpOnly: true`: Prevents client-side JavaScript access via `document.cookie`, mitigating credential theft via Cross-Site Scripting (XSS).
   - `secure: true`: In production (`NODE_ENV === 'production'`), cookies are strictly transmitted over encrypted HTTPS connections.

5. **Session Invalidation:**
   - Explicit logout (`POST /api/auth/logout`) clears the authentication cookie with `expires: new Date(0)`.
   - Registration endpoints also clear any residual cookie so unauthenticated states are strictly maintained after sign-up.

---

## 5. Profiles & University Verification Architecture (Phase 3)

### 5.1 Verification Workflow State Machine
The verification subsystem connects students with university verification officers through a managed state machine:

```
                  ┌──────────────────────┐
                  │    Not Submitted     │
                  └──────────┬───────────┘
                             │ Student submits request
                             ▼
                  ┌──────────────────────┐
       ┌──────────┤       Pending        │◄─────────┐
       │          └──────────┬───────────┘          │ Student re-submits
       │ Verifier approves   │ Verifier rejects     │ with corrections
       ▼                     ▼                      │
┌──────────────┐      ┌──────────────┐              │
│   Approved   │      │   Rejected   ├──────────────┘
│(isVerified)  │      │(with reason) │
└──────────────┘      └──────────────┘
```

1. **Submission Constraints:**
   - A student can only have one active `Pending` request at any time (`409 Conflict`).
   - Requests permanently anchor to target institutions via stable foreign key references (`university: ObjectId`).
   - If a request is `Approved`, further verification submissions are blocked.
   - If a request is `Rejected`, the student can view the specific feedback reason provided by the university verifier and submit a corrected request.
   - Once a request is decided (`Approved` or `Rejected`), it enters a terminal state and cannot be re-processed (`400 Bad Request`).

2. **Institutional Isolation & Strict Authorization:**
   - **Default Unauthorized State:** Newly registered university accounts default to `isAuthorized: false`. They may configure their institutional profile but are strictly barred by `requireAuthorizedUniversity` middleware from accessing pending queues or approving/rejecting requests (`403 Forbidden`).
   - **Controlled Provisioning:** Authorization is provisioned exclusively by platform administrators using a secure CLI utility (`npm run authorize:university -- --email=...`).
   - **Stable Database References:** Requests are queried and assigned by immutable `university: ObjectId` rather than mutable display names, preventing institution name collisions and maintaining access isolation across institutions.
   - **Institutional Boundary Enforcement:** Authorized university verifiers can only view, approve, or reject requests matching `request.university === req.user._id`. Attempts to process requests belonging to another institution return `403 Forbidden`.

3. **Dynamic Profile Completion Engine:**
   - The platform calculates weighted completion metrics in real time:
     - **Student Profile:** Full Name (10%), Bio (15%), University & Dept (15%), Programme & Cohort (15%), Skills (20%), Links (15%), Verified Credentials (10%).
     - **Business Profile:** Contact Person (15%), Company Name (20%), Industry (15%), Size (15%), Location (15%), Description (10%), Website (10%).
     - **University Profile:** Officer Name (15%), Institution Name (25%), Code (15%), Type (15%), Department (15%), Location/Description (15%).


---

## 6. Project Marketplace Architecture (Phase 4)

### 6.1 Project Lifecycle State Machine

The project marketplace is governed by a state machine enforcing deterministic project lifecycles:

```
                    ┌────────────────────────┐
                    │         Draft          │◄────────────────┐
                    └───────────┬────────────┘                 │
                                │                              │
                        Publish │                              │ Unpublish
                                ▼                              │
                    ┌────────────────────────┐                 │
         ┌──────────┤          Open          ├─────────────────┘
         │          └───────────┬────────────┘
         │                      │
   Close │                      │ Cancel (with audit reason)
         ▼                      ▼
  ┌──────────────┐       ┌──────────────┐
  │    Closed    │       │  Cancelled   │
  │  (Terminal)  │       │  (Terminal)  │
  └──────────────┘       └──────────────┘
```

1. **State Transition Rules:**
   - **Creation:** A business user can create a listing either in `Draft` status (saved for later completion) or publish directly in `Open` status.
   - **Publish (`PATCH /publish`):** Transitions listing from `Draft` to `Open` and stamps `publishedAt: Date.now()`. Validates that `applicationDeadline` is still in the future.
   - **Unpublish (`PATCH /unpublish`):** Transitions listing from `Open` back to `Draft`, immediately delisting it from public searches.
   - **Close (`PATCH /close`):** Transitions listing from `Open` to `Closed` and stamps `closedAt: Date.now()`.
   - **Cancel (`PATCH /cancel`):** Transitions listing from `Draft` or `Open` to `Cancelled`, stamps `cancelledAt: Date.now()`, and records mandatory `cancellationReason`.
   - **Terminal States:** Projects in `Closed` or `Cancelled` status cannot be updated (`PUT /api/projects/:id` returns `400 Bad Request`) or republished.

### 6.2 Discovery Pipeline & Query Engine

The public marketplace query engine is designed for high throughput, low latency, and zero leakage of unlisted projects:

```
Incoming Request: GET /api/projects?search=...&category=...&workMode=...&sort=...
                          │
                          ▼
             ┌──────────────────────────┐
             │ Public Baseline Filter:  │
             │ status == 'Open'         │
             │ deadline >= Date.now()   │
             └────────────┬─────────────┘
                          │
                          ▼
             ┌──────────────────────────┐
             │ Dynamic Criteria Engine: │
             │ • Text/Regex Search      │
             │ • Category Match         │
             │ • Work Mode / Experience │
             │ • Budget Range Overlap   │
             │ • Skills Tag Match       │
             └────────────┬─────────────┘
                          │
                          ▼
             ┌──────────────────────────┐
             │ Compound Index Scan      │
             │ {status: 1, deadline: 1, │
             │  createdAt: -1}          │
             └────────────┬─────────────┘
                          │
                          ▼
             ┌──────────────────────────┐
             │ Paginated Response + Meta│
             │ { total, pages, data }   │
             └──────────────────────────┘
```

1. **Baseline Invariant:**
   - All public discovery queries strictly include `{ status: 'Open', applicationDeadline: { $gte: new Date() } }`.
   - Projects in `Draft`, `Closed`, or `Cancelled` states, as well as listings whose deadlines have expired, are excluded at the database index level.
2. **Text Search & Fallback:**
   - Utilizes MongoDB full-text search indexes (`$text: { $search: query }`) for whole-term queries, supplemented with case-insensitive regex patterns (`$regex`, `$options: 'i'`) across `title`, `summary`, and `description` for partial-string matching.
3. **Compound Range Filtering:**
   - Budget thresholds use range intersection logic: `minBudget` filter ensures `maxBudget >= query.minBudget`; `maxBudget` filter ensures `minBudget <= query.maxBudget`.

### 6.3 Skills-Based Recommendation Engine

Students are provided targeted project recommendations based on academic profile competency:

1. When an authenticated student accesses `/api/projects/recommended` or loads the `StudentDashboard`, the server extracts the student's registered `skills` array.
2. The recommendation query matches active `Open` projects where the project's required `skills` array overlaps with the student's skills (`skills: { $in: studentSkills }`).
3. Results are sorted by creation date, limited to 6 priority listings, and returned with highlighted matching tags.

### 6.4 Ownership Isolation & Phase Decoupling

1. **Business-Exclusive Authority:**
   - Project authoring and lifecycle modifications are locked to authenticated business users (`requireRoles('business')`).
   - Students, university verifiers, and unauthenticated visitors cannot create or modify listings (`403 Forbidden`).
2. **Owner-Matching Guardrail:**
   - In all mutating endpoints (`PUT`, `PATCH /publish`, `PATCH /unpublish`, `PATCH /close`, `PATCH /cancel`), the controller verifies:
     ```javascript
     if (project.owner.toString() !== req.user._id.toString()) {
       return res.status(403).json({ success: false, message: 'Unauthorized: You do not own this project listing' });
     }
     ```
3. **Draft Privacy:**
   - Detailed project view (`GET /api/projects/:id`) allows access to non-open projects only if `req.user._id` matches `project.owner`. Non-owners receive `404 Not Found`, preventing discovery of unreleased listings.
4. **Phase 5 Application Decoupling:**
   - In adherence to the strict phase roadmap, Phase 4 does not create application records in the database.
   - When a student clicks the "Apply Now" button on `MarketplacePage` or `ProjectDetailsPage`, a clean university-level modal appears informing the user that application management and proposal submissions will open in **Phase 5: Application Management**.


---

## 7. Application & Proposal Management Architecture (Phase 5)

### 7.1 Application Status State Machine

The proposal lifecycle connects students and hiring businesses through a deterministic finite state machine:

```
                      ┌──────────────────────┐
                      │       Pending        │◄─────────────┐
                      └──────────┬───────────┘              │
                                 │                          │
        ┌────────────────────────┼──────────────────────────┤
        │ Shortlist              │ Accept                   │ Student withdraws
        ▼                        ▼                          ▼
 ┌──────────────┐         ┌──────────────┐          ┌──────────────┐
 │ Shortlisted  ├────────►│   Accepted   │          │  Withdrawn   │
 └──────┬───────┘ Accept  │  (Terminal)  │          │  (Terminal)  │
        │                 └──────────────┘          └──────────────┘
        │ Reject                 ▲
        ▼                        │
 ┌──────────────┐                │ (Requires formal re-opening)
 │   Rejected   ├────────────────┘
 │  (Terminal)  │
 └──────────────┘
```

1. **State Transition Rules:**
   - **Submission:** An application starts strictly in `Pending` status. Students cannot set their own initial status.
   - **Shortlisting (`PATCH /shortlist`):** A business owner can shortlist an application from `Pending` $\rightarrow$ `Shortlisted`.
   - **Acceptance (`PATCH /accept`):** Valid from either `Pending` or `Shortlisted`. Immediately commits the hiring decision and reserves one opening seat. Rejects attempts to accept rejected or withdrawn proposals.
   - **Rejection (`PATCH /reject`):** Valid from either `Pending` or `Shortlisted`. Moves proposal to terminal `Rejected` state with optional feedback reason.
   - **Withdrawal (`PATCH /withdraw`):** Permitted only while an application is in `Pending` or `Shortlisted` status. Once an application is `Accepted` or `Rejected`, student withdrawal is locked (`400 Bad Request`).
   - **Terminal States:** `Accepted`, `Rejected`, and `Withdrawn` represent closed application states.

### 7.2 Project Capacity & Opening Limits Enforcement

To avoid overselling or overbooking seats on projects:
1. When a business accepts a candidate, the system checks:
   $$\text{acceptedCount} = \text{Count}(\text{Application where } \text{project} = \text{projectId} \text{ and } \text{status} = \text{'Accepted'})$$
2. If $\text{acceptedCount} \ge \text{project.openings}$, the operation fails with `400 Bad Request`:
   `"Cannot accept application: Project has already filled all available openings."`
3. This guarantees that a project with $N$ openings can accept at most $N$ candidates.

### 7.3 Information Boundary & Data Privacy

1. **Review Notes Isolation:**
   - Businesses can record private evaluation notes on each candidate (`reviewNotes`).
   - In all student-facing endpoints (`GET /api/applications/my-applications` and `GET /api/applications/:id`), `reviewNotes` is systematically concealed (`.select('-reviewNotes')` or deleted from the response object).
2. **Academic Verification Visibility:**
   - When businesses view candidate proposals (`GET /api/applications/business` and `GET /api/applications/project/:projectId`), the student's academic credentials (`isVerified`, `university`, `programme`, `graduationYear`, `skills`) are populated from MongoDB, providing authentic proof of student enrollment.
3. **Multi-Tenant Ownership Verification:**
   - Non-owner businesses attempting to view or decide on another organization's applicants receive `403 Forbidden`.
   - Non-owner students attempting to view another student's private proposals receive `403 Forbidden`.


---

## 8. Collaboration & Workspace Architecture (Phase 6)

Phase 6 extends TalentGrid from proposal acceptance into structured post-hire delivery execution.

### 8.1 Idempotent Workspace Initialization

```
[Business Accepts Proposal]
           │
           ▼
[PATCH /api/applications/:id/accept]
           │
   ┌───────┴────────────────────────┐
   ▼                                ▼
[Application Status -> Accepted]    [Find Existing Engagement by application._id]
                                    │
                        ┌───────────┴───────────┐
                        ▼                       ▼
              [Exists? Return It]      [Not Found? Create Engagement]
                                                │
                                    ┌───────────┴───────────┐
                                    ▼                       ▼
                        [Notify Student via DB]  [Notify Business via DB]
```

- **Database-Level Idempotency:** The `Engagement` model enforces a unique index on `application`:
  ```javascript
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    unique: true
  }
  ```
  If an API call is retried or executed concurrently, MongoDB prevents duplicate workspace creation, ensuring exactly one workspace per accepted proposal.

### 8.2 Tenant Isolation & Workspace Authorization Boundaries

1. **Workspace Participants Only:**
   - Every workspace endpoint (`/api/engagements/:id`, `/api/milestones/engagement/:id`, `/api/tasks/engagement/:id`, `/api/deliverables/engagement/:id`) validates that the authenticated requester is either:
     - The assigned student contractor (`engagement.student.toString() === req.user._id.toString()`)
     - The employer business client (`engagement.business.toString() === req.user._id.toString()`)
     - Platform `admin`
2. **Third-Party & University Isolation:**
   - Unrelated students and businesses receive `403 Forbidden`.
   - University verifier accounts receive `403 Forbidden` (`"Forbidden: University verifiers cannot access private project workspaces."`), safeguarding private IP, commercial deliverables, and organizational financial data.

### 8.3 Deliverable Review & Milestone Approval Prerequisites

To ensure academic and professional delivery rigor:
- A milestone represents a scheduled project phase.
- Students submit deliverables consisting of web URLs (e.g. GitHub repositories, live demo URLs, Figma links, technical documentation).
- **Prerequisite Enforcement:** A milestone cannot be marked `Approved` without a corresponding deliverable that has been reviewed and approved by the business client:
  ```javascript
  const approvedDeliverable = await Deliverable.findOne({
    milestone: milestone._id,
    status: 'Approved'
  });
  if (!approvedDeliverable) {
    return res.status(400).json({
      message: 'Cannot approve milestone: An approved deliverable is required before milestone approval.'
    });
  }
  ```
- **Student Self-Approval Defense:** If a student attempts to call `PATCH /api/deliverables/:id/review`, the controller immediately rejects the call with `403 Forbidden`.

### 8.4 Deliverable Versioning & History Preservation

Instead of overwriting previous work when revisions are requested:
1. Version 1 is created upon initial submission (`version: 1`).
2. If the business requests revisions with mandatory feedback, the deliverable moves to `Revision Requested`.
3. When the student submits a revision, the previous version's state (`version`, `submissionUrl`, `description`, `feedback`, `submittedAt`, `reviewedAt`) is appended to the `revisions` subdocument array.
4. The deliverable increments to `version: 2` (or $N+1$), and its status returns to `Submitted` for client verification.

### 8.5 In-App Notification Center Architecture

```
[Collaboration Event Occurs] ──► [Notification.create({ recipient, type, message, engagement })]
                                                    │
                                                    ▼
[Client Header Polls /api/notifications/unread-count] (30s interval)
                                                    │
                                                    ▼
[NotificationBell Displays Badge Counter (e.g. "2")]
                                                    │
                                                    ▼
[Click -> Quick Dropdown -> One-Click Navigation to /workspace/:id]
```

- Notifications are persisted in MongoDB Atlas with indexing on `{ recipient: 1, isRead: 1, createdAt: -1 }`.
- Lightweight unread-count queries (`GET /api/notifications/unread-count`) minimize server overhead while providing real-time notification alerts.

---

## 9. Platform Administration & Governance Architecture (Phase 7)

Phase 7 introduces the superuser administrative plane, establishing system-wide security, tenant moderation, listing quality control, and an immutable security audit journal.

### 9.1 Administrative Access Control & Defense in Depth

```
┌─────────────────────────────────────────────────────────────┐
│                 Incoming Administrative Request             │
│                      e.g. PATCH /api/admin/*                │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
            ┌──────────────────────────────────────┐
            │ 1. authenticate Middleware           │
            │    • Verifies JWT session token      │
            │    • Loads User document from DB     │
            │    • Enforces user.status === 'active'│
            └──────────────────┬───────────────────┘
                               │ (OK)
                               ▼
            ┌──────────────────────────────────────┐
            │ 2. authorizeRoles('admin')           │
            │    • Checks req.user.role === 'admin'│
            │    • Rejects students/clients (403)  │
            └──────────────────┬───────────────────┘
                               │ (OK)
                               ▼
            ┌──────────────────────────────────────┐
            │ 3. express-validator Schemas         │
            │    • Validates ObjectId parameters   │
            │    • Enforces mandatory reasons      │
            └──────────────────┬───────────────────┘
                               │ (OK)
                               ▼
            ┌──────────────────────────────────────┐
            │ 4. Admin Controller Safeguards       │
            │    • Blocks admin self-suspension    │
            │    • Protects last active admin      │
            │    • Creates immutable AuditLog entry│
            └──────────────────┬───────────────────┘
                               │
                               ▼
                     [MongoDB Operations]
```

1. **Strict 403 Barrier on Non-Admins:**
   - Any request from an unauthenticated caller returns `401 Unauthorized`.
   - Any request from a `student`, `business`, or `university` account returns `403 Forbidden`.
2. **Account Suspension Defense:**
   - `auth.middleware.js` checks `if (user.status !== 'active') return res.status(403)`.
   - `auth.controller.js` blocks login with `HTTP 403` if account status is suspended.
   - When an account is suspended, all existing relational records (projects, proposals, workspaces) remain preserved in the database.
3. **Self-Suspension Guard:**
   - An administrator cannot suspend their own account (`req.user._id.toString() === targetUser._id.toString()`).
4. **Last Active Administrator Protection:**
   - System counts active admins: `User.countDocuments({ role: 'admin', status: 'active' })`.
   - If active count $\le 1$, suspension is strictly rejected with `400 Bad Request` to prevent accidental platform lockout.

### 9.2 Project Listing Moderation State Machine

Listing moderation is architected as an independent state dimension from publication status:

```
                  ┌──────────────────────┐
                  │    Business Posts    │
                  │ (status: Draft/Open) │
                  └──────────┬───────────┘
                             │
                             ▼
                ┌──────────────────────────┐
                │ moderationStatus:        │
                │ Approved (Default)       │
                └──────────┬───────────────┘
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
┌─────────────────────────┐ ┌─────────────────────────┐
│ moderationStatus:       │ │ moderationStatus:       │
│ Rejected                │ │ Removed                 │
│ (Mandatory Reason)      │ │ (Mandatory Reason)      │
└────────────┬────────────┘ └────────────┬────────────┘
             │                           │
             └─────────────┬─────────────┘
                           ▼
              ┌──────────────────────────┐
              │ Admin Restore Action     │
              │ (moderationStatus:       │
              │  Approved)               │
              └──────────────────────────┘
```

- **Marketplace Isolation:** Public exploration queries (`GET /api/projects`) append `{ moderationStatus: { $nin: ['Rejected', 'Removed'] } }`. Rejected and removed listings are excluded from public search and category facets.
- **Detail Access Restriction:** If `project.moderationStatus` is `Rejected` or `Removed`, `getProjectById` strictly permits access only to the listing owner business or platform `admin`.

### 9.3 University Verifier Governance

- Newly registered universities default to `isAuthorized: false`.
- Platform administrators review institutional credentials via `GET /api/admin/universities`.
- Authorization is toggled via `PATCH /api/admin/universities/:id/authorize` or `revoke-authorization`.
- Verification middleware `requireAuthorizedUniversity` enforces that only authorized institutions can access student verification queues (`GET /api/verification/requests/pending`).

### 9.4 Immutable Security Audit Log Engine

- Model: `AuditLog.js` in collection `auditlogs`.
- Every administrative action generates an immutable record capturing:
  - `actor`: ObjectId reference to acting administrator.
  - `action`: Specific operation enum.
  - `targetType`: `User` or `Project`.
  - `targetId`: Unique target ObjectId.
  - `description`: Human-readable summary.
  - `reason`: Mandatory operational justification.
  - `previousValue` and `newValue`: State diff.
  - `ipAddress` and `userAgent`: Client metadata.
  - `createdAt`: Indexed audit timestamp.
- The audit log is read-only and accessible exclusively through `GET /api/admin/audit-logs`. Non-admin accounts receive `HTTP 403`.
