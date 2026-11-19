# TalentGrid – Development Log

## Project Summary
- **Project:** TalentGrid – University–Industry Freelance & Project Collaboration Marketplace
- **Stack:** MongoDB Atlas, Express.js, React.js (Vite + Tailwind CSS), Node.js (MERN)
- **Author:** Ritesh Pandey (12526727)
- **Institution:** School of Computer Applications, Lovely Professional University
- **Supervisor:** Dr. Bilal Ahmed (28633), Assistant Professor

---

## Approved Development Roadmap
- **Phase 0:** Project Foundation *(Completed & Audited)*
- **Phase 1:** Clean University UI/UX Foundation *(Completed)*
- **Phase 2:** Authentication and Authorization *(Completed & Audited)*
- **Phase 3:** Profiles and University Verification *(Completed & Verified on MongoDB Atlas)*
- **Phase 4:** Project Marketplace *(Upcoming)*
- **Phase 5:** Application Management *(Upcoming)*
- **Phase 6:** Collaboration and Notifications *(Upcoming)*
- **Phase 7:** Administration *(Upcoming)*
- **Phase 8:** Final Testing and Academic Audit *(Upcoming)*

---

## Log Entries

### Phase 0: Project Foundation (Initialization & Baseline Configuration)
- **Date:** 2026-11-19
- **Status:** Completed & Audited (PASS)
- **Key Deliverables:**
  1. Workspace initialization with modular directory structure (`frontend/`, `backend/`, `docs/`, `README.md`, `.gitignore`).
  2. Git repository initialization with exclusion of sensitive `.env` files and `node_modules/`.
  3. React + Vite + Tailwind CSS + ESLint frontend configuration.
  4. Node.js + Express backend modular monolithic baseline (`config/`, `controllers/`, `models/`, `routes/`, `middleware/`, `services/`, `validators/`, `utils/`, `constants/`).
  5. JSON body parsing, CORS allowlisting, dotenv loading, centralized error-handling, and 404 handler.
  6. Non-blocking MongoDB connection module with Mongoose event logging.
  7. `GET /api/health` monitoring endpoint and native Fetch integration.
  8. University requirements matrix tracking all 15 CA-3 syllabus items.

---

### Phase 1: Clean University UI/UX Foundation (Revised Direction)
- **Date:** 2026-11-20
- **Status:** Completed
- **Design Philosophy:** Clean, professional, university-level web application design. Intuitive to explain during academic viva and straightforward to maintain without unnecessary abstractions or complex animations.
- **Color Palette:**
  - Primary: `#2563EB` (Tailwind blue-600)
  - Secondary: `#1E40AF` (Tailwind blue-800)
  - Background: `#F8FAFC` (Tailwind slate-50)
  - Surface: `#FFFFFF` (Tailwind white)
  - Text: `#1E293B` (Tailwind slate-800)
  - Secondary Text: `#64748B` (Tailwind slate-500)
  - Border: `#E2E8F0` (Tailwind slate-200)
  - Success: Green (`#16A34A`), Warning: Amber (`#D97706`), Error: Red (`#DC2626`)
- **Component Architecture:**
  - Standardized reusable components: `Navbar`, `Footer`, `Sidebar`, `Button`, `Input`, `Card`, `Badge`, `Modal`, `FormField`, `StatsCard`, `ProjectCard`, `ApplicationCard`.
- **Pages & Portals:**
  - Landing page with 10 structured sections (Hero, Platform Metrics, How It Works, Student Benefits, Business Benefits, University Benefits, Features Grid, Call to Action, Footer, and Native Fetch API Status Probe Modal).
  - 4 distinct role dashboards (Student, Business, University Verifier, Administrator) with simple sidebars, top navigation, statistics cards, recent activities, tables, and visible action buttons.
  - Straightforward authentication views (Login, Student Registration, Business Registration, University Registration) with client-side validation and helpful error feedback.
- **Verification & Code Quality:**
  - Frontend build: Passed (`vite build`, 62 modules transformed, 0 errors).
  - Frontend lint: Passed (`eslint .`, 0 errors, 0 warnings).
  - Backend integration: Passed (Express on port 5000, `GET /api/health` 200 OK).

---

### Phase 2: Authentication and Authorization
- **Date:** 2026-11-20
- **Status:** Completed & Audited (PASS)
- **Objectives & Deliverables:**
  1. **User Model & Data Integrity (`backend/src/models/User.js`):**
     - Mongoose schema with `name`, `email` (normalized, lowercase, unique index), `password` (hashed with bcrypt, `select: false`), and `role` (`student`, `business`, `university`, `admin`).
     - Subdocument schemas for `studentProfile`, `businessProfile`, and `universityProfile`.
     - Automated `pre('save')` bcrypt password hashing hook with 10 salt rounds.
     - Custom `matchPassword` method for secure credential comparison.
     - Custom `toJSON` method stripping password and internal metadata.
  2. **Security & JWT Infrastructure (`backend/src/utils/jwt.js` & `backend/src/middleware/`):**
     - Signed JSON Web Token generation with 7-day expiration embedding verified user ID and role.
     - HttpOnly, SameSite cookie transport mitigating client-side XSS vulnerability.
     - Authentication middleware (`auth.middleware.js`) verifying JWT from HttpOnly cookie with Authorization Bearer header fallback.
     - Role-based authorization middleware (`role.middleware.js`) enforcing 403 Forbidden for unauthorized roles.
  3. **Backend API Endpoints (`backend/src/routes/auth.routes.js`):**
     - `POST /api/auth/register/student`: Validates input, rejects duplicate emails with 409 Conflict, creates student account.
     - `POST /api/auth/register/business`: Registers organization account with verified business subprofile.
     - `POST /api/auth/register/university`: Registers institutional verifier account.
     - `POST /api/auth/login`: Authenticates credentials with bcrypt, generates JWT, sets HttpOnly cookie.
     - `GET /api/auth/me`: Retrieves authenticated user details for session persistence.
     - `POST /api/auth/logout`: Clears authentication cookie and terminates session.
     - Administrative provisioning (`seedAdmin.js`) requiring environment variable credentials.
  4. **Frontend Context & Protected Routes (`frontend/src/`):**
     - Native Fetch API service (`services/auth.service.js`) with `credentials: 'include'`.
     - `AuthContext` and `useAuth` hook managing `{ user, isAuthenticated, isLoading, login, logout, register* }`.
     - `ProtectedRoute` component enforcing authentication and role redirection.
     - Form integration on `LoginPage`, `StudentRegisterPage`, `BusinessRegisterPage`, and `UniversityRegisterPage`.
  5. **Verification Evidence & Phase 2 Corrections:**
     - **Roadmap Verification:** Fully aligned with master roadmap (Phase 0 Foundation, Phase 1 UI, Phase 2 Auth, Phase 3 Profiles & Verification, Phase 4 Marketplace, Phase 5 Applications, Phase 6 Collaboration, Phase 7 Admin, Phase 8 Testing & Deployment).
     - **Registration Alignment:** Registration endpoints do not issue tokens or set auth cookies; residual cookies are cleared; users are redirected to `/login` for independent authentication.
     - **Security Layer:** Password hashes excluded from API serialization, active status required in login and token verification, SameSite=Lax CSRF defense, CORS credentials locked to configured CLIENT_URL.
     - **Testing Hierarchy:** Unit tests (bcrypt, JWT, RBAC middleware, validators, error responses) isolated from live MongoDB dependency; live integration tests documented as requiring active MongoDB connection.
     - 35 automated unit & isolation assertions passing.
     - Production build: `vite build` completed cleanly (69 modules transformed).
     - ESLint: 0 errors, 0 warnings.

---

### Phase 3: User Profiles and University Verification
- **Date:** 2026-11-20
- **Status:** Completed & Verified on MongoDB Atlas (PASS)
- **Database Status:** Connected to live MongoDB Atlas cluster; all persistence operations verified.
- **Objectives & Deliverables:**
  1. **User Schema Extensions (`backend/src/models/User.js`):**
     - Enriched `studentProfile` with `admissionYear`, `graduationYear`, `skills` array, `bio`, `profilePhoto`, `githubUrl`, `portfolioUrl`, `linkedinUrl`, `verificationStatus` enum (`['Not Submitted', 'Pending', 'Approved', 'Rejected']`), `verificationRejectionReason`, `verifiedAt`, and `verifiedBy` ObjectId reference.
     - Enriched `businessProfile` with `companyName`, `contactPerson`, `industry`, `companySize`, `website`, `description`, `location`, `logoUrl`, and `isVerified`.
     - Enriched `universityProfile` with `institutionName`, `institutionCode`, `institutionType`, `department`, `facultyName`, `contactPerson`, `website`, `location`, `description`, and `isAuthorized`.
  2. **Verification Request Model (`backend/src/models/VerificationRequest.js`):**
     - Mongoose model capturing `student` (ObjectId ref User), `studentName`, `studentEmail`, `institutionName`, `registrationNumber`, `programme`, `department`, `admissionYear`, `graduationYear`, `status` (`Pending`, `Approved`, `Rejected`), `reviewedBy` (ObjectId ref User), `reviewedByName`, `reviewedAt`, `rejectionReason`, and timestamps.
     - Compound indexes on `{ institutionName: 1, status: 1 }` and `{ student: 1, status: 1 }`.
  3. **Profile Completion Algorithm (`backend/src/utils/profileCompletion.js`):**
     - Weighted percentage calculator for Student (100%), Business (100%), and University (100%) profiles with real-time missing field tracking.
  4. **Backend REST Endpoints (`backend/src/routes/profile.routes.js` & `verification.routes.js`):**
     - `GET /api/profiles/student/me`: Retrieves student profile and completion metrics.
     - `PUT /api/profiles/student/me`: Validates and updates student fields (disallows modifying verification status or email directly).
     - `GET /api/profiles/business/me` & `PUT /api/profiles/business/me`: Manages employer organization profile.
     - `GET /api/profiles/university/me` & `PUT /api/profiles/university/me`: Manages institutional verifier profile.
     - `POST /api/verification/requests`: Student submits verification request; enforces single active pending request rule.
     - `GET /api/verification/requests/me`: Student views their verification history and rejection reasons.
     - `GET /api/verification/requests/pending`: University views its pending verification queue.
     - `GET /api/verification/requests`: Filterable requests for the authorized institution.
     - `GET /api/verification/requests/:id`: Detailed record view with role ownership enforcement.
     - `PATCH /api/verification/requests/:id/approve`: University verifier approves request; sets student `isVerified = true` and updates audit trail.
     - `PATCH /api/verification/requests/:id/reject`: University verifier rejects request with mandatory reason; updates student profile.
  5. **Frontend Service & Page Implementation (`frontend/src/`):**
     - Native Fetch services: `profile.service.js` and `verification.service.js` with `credentials: 'include'`.
     - Views: `StudentProfilePage.jsx`, `EditStudentProfilePage.jsx`, `StudentVerificationPage.jsx`.
     - Views: `BusinessProfilePage.jsx`, `EditBusinessProfilePage.jsx`.
     - Views: `UniversityProfilePage.jsx`, `EditUniversityProfilePage.jsx`, `UniversityVerificationPage.jsx`.
     - Integrated profile completion indicators, verification status badges, and direct navigation links in `StudentDashboard.jsx`, `BusinessDashboard.jsx`, and `UniversityDashboard.jsx`.
     - Updated `Sidebar.jsx` with direct routes to profiles and verification queues.
  6. **Live MongoDB Atlas Verification:**
     - 15-point automated integration test suite verified on live MongoDB Atlas: 34/34 assertions passing (100%).
     - Verified duplicate request prevention (`409 Conflict`), cross-institutional barrier enforcement (`403 Forbidden`), and persistent database state across simulated restarts.
     - Frontend ESLint: 0 errors, 0 warnings.
     - Frontend Build: `vite build` completed cleanly (82 modules transformed in 5.67s).

---

### Phase 3 Security Correction & Final Verification (Institutional Authorization & Integrity)
- **Date:** 2026-11-20
- **Status:** Completed & Fully Verified on MongoDB Atlas (100% PASS)
- **Security Audits & Mitigations Implemented:**
  1. **Strict University Authorization Enforcement:**
     - Corrected critical security risk where `universityProfile.isAuthorized` defaulted to `true`.
     - In `backend/src/models/User.js`, default is strictly set to `false`. Newly registered university verifier accounts are unauthorized by default.
     - Unauthorized accounts can configure their institutional profile, but cannot access pending queues, approve, or reject student requests.
     - Backend middleware `requireAuthorizedUniversity` enforces HTTP `403 Forbidden` across all verification routes before request validation or processing.
     - Profile controller explicitly prevents self-authorization via profile updates.
  2. **Administrative Provisioning CLI:**
     - Created controlled administrative CLI utility `backend/src/utils/authorizeUniversity.js` (`npm run authorize:university -- --email=faculty@university.edu`).
  3. **Stable MongoDB References for Verification Requests:**
     - Replaced text-only institution matching in `VerificationRequest` with a stable foreign key ObjectId reference (`university: { type: ObjectId, ref: 'User', required: true, index: true }`).
     - Added endpoint `GET /api/verification/universities` allowing students to query active authorized university partners.
     - In `backend/src/models/VerificationRequest.js`, updated compound index to `{ university: 1, status: 1 }`.
     - Prevents display name collisions, case discrepancies, and unauthorized ownership transfers when an institution changes its display name.
  4. **State Machine & Integrity Protections:**
     - Locked verification requests into terminal states once approved or rejected; attempts to re-process return HTTP `400 Bad Request`.
     - Rejection requires a mandatory reason (minimum 5 characters, maximum 500 characters).
     - Students strictly barred from modifying verification fields directly in profile updates.
     - Duplicate pending requests blocked with HTTP `409 Conflict`.
  5. **Frontend Security Enhancements:**
     - `StudentVerificationPage.jsx`: Fetches authorized institutions via `getAuthorizedUniversities()` and provides a secure select dropdown bound to `universityId`.
     - `UniversityVerificationPage.jsx`: Checks authorization state and renders an explicit pending authorization banner with disabled action controls for unauthorized accounts.
     - `UniversityDashboard.jsx`: Shows "Pending Authorization" badge and an informational alert if the university account has not yet been approved by administrators.
  6. **Automated Verification Suite:**
     - Dedicated integration test suite `backend/tests/security_verification.cjs` (`npm run test:security`) testing all 13 core security constraints against live MongoDB Atlas:
       - Test 01: Newly registered university is unauthorized by default (`isAuthorized: false`) [PASS]
       - Test 02: Unauthorized university cannot view verification queue (HTTP 403) [PASS]
       - Test 03: Unauthorized university cannot approve requests (HTTP 403) [PASS]
       - Test 04: Unauthorized university cannot reject requests (HTTP 403) [PASS]
       - Test 05: University cannot authorize itself by modifying profile [PASS]
       - Test 06: Authorized university can view its own pending requests [PASS]
       - Test 07: Authorized university cannot view/process another institution's requests (HTTP 403) [PASS]
       - Test 08: Identically named institutions remain isolated via ObjectId [PASS]
       - Test 09: Renaming an institution does not transfer request ownership [PASS]
       - Test 10: Student cannot modify verification fields [PASS]
       - Test 11: Duplicate pending requests are rejected (HTTP 409) [PASS]
       - Test 12: Already processed requests cannot be re-processed (HTTP 400) [PASS]
       - Test 13: Approval and rejection persist correctly in MongoDB [PASS]
  7. **Build & Code Quality:**
     - Frontend ESLint: 0 errors, 0 warnings.
     - Frontend Build: `vite build` completed cleanly in 4.46s (82 modules transformed).
