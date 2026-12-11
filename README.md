# TalentGrid 🚀
> **Where Talent Meets Opportunity.**  
> A University–Industry Freelance and Project Collaboration Marketplace built with the MERN stack.

---

## 1. Project Overview

**TalentGrid** bridges the gap between university students, early-career freelancers, and businesses looking for verified talent for short-term and freelance projects. 

Key pillars of the platform:
- **Verified Student Credentialing:** Universities verify student identity and enrollment status, providing clients with verified talent without requiring university involvement in hiring.
- **Structured Project Marketplace:** Clients publish projects with explicit skill requirements, budgets (in INR), and deadlines; candidates submit proposals with milestone projections.
- **Collaboration Workspace:** Selected applicants collaborate in dedicated workspaces with task boards, milestone tracking, and progress metrics.
- **Modular Monolithic Architecture:** Engineered for performance, maintainability, and clear separation of concerns across presentation, business services, and database layers.

---

## 2. Approved Development Roadmap

The development of TalentGrid follows this sequential roadmap:

- **Phase 0 – Project Foundation** *(Completed & Audited)*
- **Phase 1 – Frontend UI Foundation** *(Completed)*
- **Phase 2 – Authentication and Authorization** *(Completed & Verified)*
- **Phase 3 – Profiles and University Verification** *(Completed & Verified on MongoDB Atlas)*
- **Phase 4 – Project Marketplace** *(Completed & Verified on MongoDB Atlas)*
- **Phase 5 – Application Management** *(Completed & Verified on MongoDB Atlas)*
- **Phase 6 – Collaboration and Notifications** *(Completed & Verified on MongoDB Atlas)*
- **Phase 7 – Administration** *(Completed & Verified on MongoDB Atlas)*
- **Phase 8 – Final Testing and Academic Audit / Deployment** *(Completed & Verified on MongoDB Atlas)*

---

## 3. Technology Stack

### Frontend (`frontend/`)
- **Library/Framework:** React 18 (SPA)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS (utility-first responsive design)
- **Routing:** React Router DOM v6
- **Icons:** Lucide React
- **Code Quality:** ESLint

### Backend (`backend/`)
- **Runtime:** Node.js (LTS v20+)
- **Framework:** Express.js
- **Database ODM:** Mongoose (MongoDB Atlas / Local MongoDB)
- **Security & Auth:** bcrypt, JSON Web Token (JWT)
- **Validation:** express-validator
- **Cross-Origin & Config:** cors, dotenv
- **Development Tooling:** nodemon

---

## 4. Project Structure

```
TalentGrid/
│
├── frontend/                   # Frontend React SPA (Vite)
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── assets/             # Images, static resources
│   │   ├── components/         # Organized component hierarchy
│   │   │   ├── common/         # 18 reusable UI primitives (Button, Card, Modal, ProtectedRoute, etc.)
│   │   │   ├── layout/         # Navbar, Footer, DashboardSidebar
│   │   │   ├── projects/       # Project marketplace components
│   │   │   ├── applications/   # Application & proposal components
│   │   │   └── dashboard/      # Role-specific dashboard widgets
│   │   ├── constants/          # Application constants & enums
│   │   ├── context/            # React context providers (AuthContext, ToastContext)
│   │   ├── hooks/              # Custom reusable React hooks (useAuth, useToast)
│   │   ├── layouts/            # Page layouts & wrappers (DashboardLayout)
│   │   ├── pages/              # View pages & route targets
│   │   │   ├── auth/           # LoginPage, StudentRegisterPage, BusinessRegisterPage, UniversityRegisterPage
│   │   │   ├── dashboard/      # StudentDashboard, BusinessDashboard, UniversityDashboard, AdminDashboard
│   │   │   └── ...             # Public pages (Landing, Projects, HowItWorks, etc.)
│   │   ├── routes/             # Client-side router configuration (AppRoutes, ProtectedRoute)
│   │   ├── services/           # Native Fetch API interaction layer (auth.service.js, api.service.js)
│   │   ├── utils/              # Helper & formatting utilities
│   │   ├── App.jsx             # Main application component wrapped in AuthProvider & ToastProvider
│   │   ├── index.css           # Global stylesheet & Tailwind directives
│   │   └── main.jsx            # React root mount entry point
│   ├── .env.example            # Frontend environment template
│   ├── eslint.config.js        # ESLint configuration
│   ├── index.html              # HTML entry page
│   ├── package.json            # Frontend dependencies and scripts
│   ├── postcss.config.js       # PostCSS configuration
│   ├── tailwind.config.js      # Tailwind CSS theme configuration
│   └── vite.config.js          # Vite configuration
│
├── backend/                    # Backend REST API (Node.js & Express)
│   ├── src/
│   │   ├── config/             # Database connection & configurations
│   │   │   └── db.js           # Mongoose MongoDB connection module
│   │   ├── constants/          # System constants, roles, and status codes
│   │   ├── controllers/        # Request handlers & HTTP response logic
│   │   │   ├── auth.controller.js # Auth endpoints (register, login, me, logout)
│   │   │   └── health.controller.js # GET /api/health
│   │   ├── middleware/         # Express middlewares
│   │   │   ├── auth.middleware.js # JWT verification & req.user attachment
│   │   │   ├── role.middleware.js # authorizeRoles RBAC enforcement
│   │   │   ├── cookieParser.js # Zero-dependency cookie parser
│   │   │   ├── errorHandler.js # Centralized error handler
│   │   │   └── notFoundHandler.js # 404 route handler
│   │   ├── models/             # Mongoose schemas & data models
│   │   │   ├── User.js         # User schema with subdocuments, bcrypt hash, matchPassword
│   │   │   └── index.js        # Model barrel export
│   │   ├── routes/             # REST route endpoints
│   │   │   ├── auth.routes.js  # /api/auth/* endpoints
│   │   │   └── health.routes.js # GET /api/health
│   │   ├── services/           # Domain business logic layer
│   │   ├── utils/              # Backend helper utilities & responders
│   │   │   ├── jwt.js          # JWT sign, setAuthCookie, clearAuthCookie
│   │   │   └── seedAdmin.js    # Secure admin CLI provisioning script
│   │   ├── validators/         # Input validation schemas (express-validator)
│   │   │   └── auth.validators.js # Registration & login validation rules
│   │   ├── app.js              # Express app configuration & middleware pipeline
│   │   └── server.js           # Server bootstrap & HTTP listener
│   ├── .env.example            # Backend environment template
│   └── package.json            # Backend dependencies and scripts
│
├── docs/                       # Project documentation
│   ├── ACADEMIC_REQUIREMENTS.md# University requirements traceability matrix (15 CA3 criteria)
│   ├── DEVELOPMENT_LOG.md      # Chronological development log
│   ├── API_DOCUMENTATION.md    # Complete REST API reference with examples
│   ├── DATABASE_SCHEMA.md      # MongoDB Mongoose schema specifications
│   └── ARCHITECTURE.md         # System architecture and security reference
│
├── .gitignore                  # Git exclusions for dependencies and sensitive env files
└── README.md                   # Project documentation
```

---

## 5. Installation Instructions

### Prerequisites
- **Node.js:** v18.0.0 or higher (v20+ recommended)
- **npm:** v9.0.0 or higher
- **MongoDB:** A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or a local MongoDB community server running on port `27017`.

### Clone & Install

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd TalentGrid
   ```

2. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   cd ..
   ```

3. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

---

## 6. Environment Configuration

### Backend Configuration (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your values:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/talentgrid
JWT_ACCESS_SECRET=your_super_secret_access_jwt_key_here
JWT_REFRESH_SECRET=your_distinct_super_secret_refresh_jwt_key_here
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
COOKIE_SAMESITE=lax
# Backward compatibility fallback if JWT_ACCESS_SECRET is not set:
JWT_SECRET=your_super_secret_access_jwt_key_here
CLIENT_URL=http://localhost:5173

# Admin Provisioning (used by npm run seed:admin)
ADMIN_NAME=Platform Administrator
ADMIN_EMAIL=admin@talentgrid.edu
ADMIN_PASSWORD=AdminSecurePassword123!
```

> **Security Note:** Never commit `.env` files to source control. They are strictly ignored by `.gitignore`.

### Frontend Configuration (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```bash
cp frontend/.env.example frontend/.env
```

Edit `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## 7. Authentication & Authorization (Phase 2)

TalentGrid implements role-based access control (RBAC) with secure session handling via standard HttpOnly cookies and JSON Web Tokens.

### Role Hierarchy
1. **Student / Professional (`student`):** Access to profile creation, proposal submissions, project discovery, and Student Dashboard (`/student/dashboard`).
2. **Business / Employer (`business`):** Access to project creation, proposal review, freelancer hiring, and Business Dashboard (`/business/dashboard`).
3. **University / Institution (`university`):** Access to student credential verification, academic partnership tracking, and University Dashboard (`/university/dashboard`).
4. **Platform Administrator (`admin`):** Access to platform oversight, compliance, user moderation, and Admin Dashboard (`/admin/dashboard`).

### Key Security Measures
- **Dual-Token HttpOnly Cookie Architecture:** Short-lived access JWTs (`15m`, `token` cookie on path `/`) paired with long-lived rotating refresh JWTs (`7d`, `refreshToken` cookie on path `/api/auth`), both issued as `HttpOnly`, `SameSite` cookies (`SameSite=None; Secure` supported for cross-site Vercel/Render deployments).
- **Hashed Refresh Token Rotation & Reuse Detection:** Refresh tokens are stored in MongoDB (`RefreshToken`) strictly as SHA-256 hashes bound to a `familyId`. Rotating a refresh token revokes the prior record atomically; replaying any revoked refresh token invalidates the entire token family.
- **Bcrypt Hashing:** Passwords hashed using `bcryptjs` with 10 salt rounds before database persistence.
- **Backend Authority:** Roles are strictly verified on the server via `authorizeRoles(...)` middleware; client-supplied role values are ignored during authorization.
- **Protected Client Routes:** Frontend `ProtectedRoute` component guards all dashboard paths, redirecting unauthenticated users to `/login` and redirecting unauthorized roles to their authorized home dashboard.
- **Restricted Admin Provisioning:** Admin accounts cannot be created via public registration endpoints. Admin provisioning is executed securely via a dedicated CLI script.

### Seeding the Platform Administrator
To provision or update the administrator account, ensure `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set in `backend/.env`, then execute:
```bash
cd backend
npm run seed:admin
```

### Authentication API Endpoints
All endpoints are prefixed with `/api/auth`:

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register/student` | Public | Register student with university, registration number, credentials |
| `POST` | `/api/auth/register/business` | Public | Register business with company name, contact person, website |
| `POST` | `/api/auth/register/university` | Public | Register university with institution name, department, faculty verifier |
| `POST` | `/api/auth/login` | Public | Authenticate user, verify bcrypt hash, issue 15m access + 7d refresh HttpOnly cookies |
| `POST` | `/api/auth/refresh` | Public | Validate refresh cookie, rotate refresh token, detect token reuse, issue fresh tokens |
| `GET` | `/api/auth/me` | Authenticated | Retrieve current session profile from JWT cookie or Bearer token |
| `POST` | `/api/auth/logout` | Public / Protected | Revoke active refresh token in MongoDB and clear both authentication cookies |

---

## 8. Profiles & University Verification (Phase 3)

TalentGrid implements role-specific profile management and a database-backed student university verification workflow.

### Profile Capabilities
- **Student Profile (`/student/profile`, `/student/profile/edit`):** Academic details, skills management (add/remove tags), biography, external links (GitHub, LinkedIn, Portfolio), dynamic completion indicator, and verification credential status.
- **Business Profile (`/business/profile`, `/business/profile/edit`):** Company name, industry, company size, headquarters, website, organization description, and representative contact information.
- **University Profile (`/university/profile`, `/university/profile/edit`):** Institution name, code, category, department, location, website, and verification queue summary.

### University Verification Workflow
1. **Institutional Authorization Barrier:** Newly registered university accounts receive `isAuthorized: false` by default. Unauthorized university accounts may view and edit their institutional profile, but backend middleware (`requireAuthorizedUniversity`) strictly prevents access to student verification queues, approvals, and rejections (HTTP `403 Forbidden`).
2. **Controlled CLI Provisioning:** Platform administrators authorize verified educational institutions using a dedicated CLI utility:
   ```bash
   cd backend
   npm run authorize:university -- --email=faculty@university.edu
   ```
3. **Submission (`/student/verification`):** Authenticated students query authorized institutions (`GET /api/verification/universities`) and submit their enrollment verification request. The backend permanently anchors the request using a stable database reference (`university: ObjectId`), preventing name collision and maintaining access isolation across institutions. Only one active `Pending` request is allowed per student (`409 Conflict`).
4. **Institutional Queue (`/university/verifications`):** Authorized university verifiers view pending submissions strictly scoped to their institution's unique database identifier (`university: req.user._id`).
5. **Decision & Audit:**
   - **Approve:** Updates the student record to `isVerified: true` and awards an official "Verified Student" academic badge.
   - **Reject:** Requires a mandatory rejection reason (min 5 characters) to provide actionable feedback to the student, who may then submit a corrected request.
   - **Terminal State Lock:** Requests already approved or rejected cannot be re-processed (HTTP `400 Bad Request`).
   - **Institutional Boundary Security:** The backend blocks attempts by any university officer to view or process verification requests belonging to another institution (`403 Forbidden`).

### Profile & Verification Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/verification/universities` | Authenticated | List all active, administratively authorized university partners |
| `GET` | `/api/profiles/student/me` | Student | Get student profile and dynamic completion metrics |
| `PUT` | `/api/profiles/student/me` | Student | Update student bio, academic info, skills, and links (verification fields locked) |
| `GET` | `/api/profiles/business/me` | Business | Get business organization profile and completion |
| `PUT` | `/api/profiles/business/me` | Business | Update organization details, industry, and contact info |
| `GET` | `/api/profiles/university/me` | University | Get university profile and pending request count |
| `PUT` | `/api/profiles/university/me` | University | Update institutional details (cannot self-authorize verification authority) |
| `POST` | `/api/verification/requests` | Student | Submit academic verification request referencing an authorized institution |
| `GET` | `/api/verification/requests/me` | Student | View student's verification request history and feedback |
| `GET` | `/api/verification/requests/pending` | Authorized University | View pending verification requests for verifier's institution |
| `GET` | `/api/verification/requests` | Authorized University | List institution requests (supports `?status=` filter) |
| `GET` | `/api/verification/requests/:id` | Student/Assigned Univ | View specific verification request details |
| `PATCH` | `/api/verification/requests/:id/approve` | Authorized University | Approve student verification request |
| `PATCH` | `/api/verification/requests/:id/reject` | Authorized University | Reject verification request with mandatory reason |

### Security & Integrity Verification Suite
The Phase 3 institutional authorization and verification security constraints are validated against MongoDB Atlas with an automated test suite:
```bash
cd backend
npm run test:security
```

---

## 9. Core Project Marketplace (Phase 4)

TalentGrid features a project marketplace connecting business employers with verified student developers and early-career talent.

### Key Capabilities
- **Business Project Management (`/business/projects`, `/business/projects/create`, `/business/projects/:id/edit`):**
  - Multi-section project creator (Basic Info, Description, Required Skills, Budget in INR, Timeline/Deadlines, Work Mode, Deliverables).
  - Draft state saving and immediate publishing validation.
  - Strict ownership checks preventing cross-business editing or modification.
  - Lifecycle management: Draft, Publish (`Open`), Unpublish, Close, and Cancel with confirmation prompts.
- **Student Discovery & Filtering (`/projects`):**
  - Real-time search by title, company name, summary, and keywords.
  - Dynamic filters: category, required skills, work mode (Remote/On-site/Hybrid), experience levels, and budget ranges in INR.
  - Sorting: Newest, upcoming deadline, budget high-to-low, budget low-to-high.
  - Pagination to avoid loading large collections.
  - Skills-based recommendations on Student Dashboard using direct profile skill matching.
- **Project Details (`/projects/:id`):**
  - Detailed overview of scope, budget range in INR, duration, work mode, timeline, deliverables, and employer details.
  - Apply action showing an informative application gateway modal (transitioning to Phase 5).

### Marketplace Endpoints (`/api/projects`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/projects` | Public / Any | Explore open marketplace projects (supports search, filters, pagination) |
| `GET` | `/api/projects/categories` | Public / Any | List categories with active project counts |
| `GET` | `/api/projects/skills` | Public / Any | List top required skills across active projects |
| `GET` | `/api/projects/recommendations` | Student | Get recommended projects matching student profile skills |
| `GET` | `/api/projects/:id` | Public / Any | View detailed project information (drafts restricted to owner) |
| `POST` | `/api/projects` | Business | Create a new project listing (as `Draft` or `Open`) |
| `GET` | `/api/projects/my-projects` | Business | List business owner's projects with status counts and filters |
| `PUT` | `/api/projects/:id` | Business (Owner) | Edit project details (validated budget, deadline, and ownership) |
| `PATCH` | `/api/projects/:id/publish` | Business (Owner) | Publish a draft project to `Open` status |
| `PATCH` | `/api/projects/:id/unpublish` | Business (Owner) | Revert an open project to `Draft` status |
| `PATCH` | `/api/projects/:id/close` | Business (Owner) | Close a project (no further proposals accepted) |
| `PATCH` | `/api/projects/:id/cancel` | Business (Owner) | Cancel a project with optional reason |

### Marketplace Integration Test Suite
The Phase 4 marketplace functionality is validated with 17 integration tests against MongoDB Atlas:
```bash
cd backend
npm run test:marketplace
```

---

## 10. Running the Application

### Start Backend Server
From the `backend/` directory:
```bash
cd backend

# For development (auto-reloads on file changes via nodemon):
npm run dev

# For production start:
npm start
```
The server will start on `http://localhost:5000`.  
Verify health by navigating to: `http://localhost:5000/api/health`.

### Start Frontend Client
In a new terminal window, from the `frontend/` directory:
```bash
cd frontend

# Start Vite development server:
npm run dev
```
Open your browser at `http://localhost:5173`.  
The landing view displays **TalentGrid – Where Talent Meets Opportunity** and provides an integrated health connectivity test against the backend.

---

## 10. Application & Proposal Management (Phase 5)

Phase 5 establishes a complete candidate proposal and application workflow connecting student talent with hiring organizations:

### Capabilities Delivered
- **Student Proposal Submission:** Dedicated application view (`/projects/:id/apply`) presenting project constraints and capturing proposed budget (INR), estimated duration, cover letter (20-3000 chars), and portfolio links.
- **Single Active Application Rule:** Server-side validation enforcing that a student cannot submit multiple active (`Pending`, `Shortlisted`, `Accepted`) proposals for the same project (`409 Conflict`).
- **Student Application Dashboard:** Centralized tracking portal (`/student/applications`) displaying live status breakdown, submission details, and voluntary withdrawal for pending/shortlisted proposals.
- **Business Candidate Evaluation:** Multi-project proposals portal (`/business/applications`) and focused project applicants console (`/business/projects/:projectId/applicants`) surfacing verified university credentials, student skills, and cover letters.
- **Hiring State Transitions:** Role-enforced actions for `Shortlist`, `Accept`, and `Reject` with optional feedback notes.
- **Project Opening Limits:** Enforces capacity rules so a project cannot accept more candidates than its available seats (`acceptedCount < openings`).
- **Data Privacy:** Internal business evaluation notes (`reviewNotes`) are strictly concealed from student applicants.

### Available Application REST Endpoints
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/applications` | Student | Submit proposal to an open project |
| `GET` | `/api/applications/my-applications` | Student | View submitted applications with counts and filters |
| `GET` | `/api/applications/:id` | Student / Business | Get detailed proposal record (authorized actors only) |
| `PATCH` | `/api/applications/:id/withdraw` | Student | Voluntarily withdraw pending/shortlisted proposal |
| `GET` | `/api/applications/business` | Business | Get all proposals received across all business projects |
| `GET` | `/api/applications/project/:projectId` | Business | Get candidate applications for a specific project |
| `PATCH` | `/api/applications/:id/shortlist` | Business | Shortlist candidate application |
| `PATCH` | `/api/applications/:id/accept` | Business | Accept candidate proposal (enforces opening limit) |
| `PATCH` | `/api/applications/:id/reject` | Business | Reject candidate proposal with optional feedback |
| `PATCH` | `/api/applications/:id/notes` | Business | Save private internal evaluation notes |

---

## 11. Phase 6: Collaboration and Notifications

Phase 6 implements post-proposal engagement workspaces and an integrated in-app notification center.

### Core Capabilities
- **Automated Workspace Generation:** When a business accepts a candidate proposal (`PATCH /api/applications/:id/accept`), an `Engagement` record is initialized idempotently with a database-level unique index on `application`.
- **Tenant Isolation & Access Control:** Dedicated workspace routes (`/workspace/:engagementId`) strictly allow access only to the assigned student contractor and employer business. Unrelated users and university verifiers receive `403 Forbidden`.
- **Milestone Management:** Structured delivery phases with deadlines and sequence numbers. A milestone cannot be marked `Approved` without an approved deliverable.
- **Sprint Task Board:** Interactive 4-column kanban board (`Todo`, `In Progress`, `In Review`, `Completed`) with real-time status transitions and priority filtering.
- **Deliverable Versioning & Peer Review:** Students submit deliverable URLs (GitHub, Figma, docs); businesses review with acceptance or revision requests. Each revision preserves the complete submission history and increments the version counter.
- **In-App Notification Center:** Database-backed notifications for 10 distinct collaboration lifecycle events, with real-time header bell indicator, unread counts, and quick dropdown navigation.

### Collaboration REST Endpoints
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/engagements` | Student / Business | Get user's project engagements with counts |
| `GET` | `/api/engagements/:id` | Workspace Participants | Get detailed engagement workspace and metrics |
| `PATCH` | `/api/engagements/:id/status` | Business | Update engagement lifecycle status (Active/Completed) |
| `POST` | `/api/milestones` | Business | Create a new project milestone |
| `GET` | `/api/milestones/engagement/:engagementId` | Workspace Participants | List milestones in sequential order |
| `PUT` | `/api/milestones/:id` | Business | Update milestone details and due dates |
| `PATCH` | `/api/milestones/:id/status` | Business | Update milestone status (enforces deliverable prerequisite) |
| `POST` | `/api/tasks` | Business | Create actionable sprint task |
| `GET` | `/api/tasks/engagement/:engagementId` | Workspace Participants | Get tasks with 4-column kanban board counts |
| `PATCH` | `/api/tasks/:id/status` | Workspace Participants | Transition task progress status |
| `POST` | `/api/deliverables` | Student | Submit initial milestone deliverable |
| `GET` | `/api/deliverables/engagement/:engagementId` | Workspace Participants | List all deliverables with revision histories |
| `PATCH` | `/api/deliverables/:id/review` | Business | Approve or request revision with mandatory feedback |
| `POST` | `/api/deliverables/:id/revisions` | Student | Submit revised deliverable (increments version) |
| `GET` | `/api/notifications` | Authenticated | Get notifications list with pagination |
| `GET` | `/api/notifications/unread-count` | Authenticated | Get active unread notifications count |
| `PATCH` | `/api/notifications/:id/read` | Authenticated | Mark a single notification as read |
| `PATCH` | `/api/notifications/read-all` | Authenticated | Mark all notifications as read |

---

## 12. Phase 7: Administration and Platform Management

Phase 7 implements superuser platform governance, real-time metrics, listing quality moderation, institutional verifier controls, and an immutable security audit journal.

### Core Capabilities
- **Real-Time Database Aggregation Dashboard:** `/admin/dashboard` provides live statistics aggregated directly from MongoDB Atlas collections: total users, role breakdown (students, businesses, universities, admins), active vs. suspended accounts, verified students, authorized universities, project listing counts by lifecycle status, proposals, active engagements, and verification requests.
- **Tenant & User Account Governance:** Filterable and searchable account registry (`/admin/users`) with detailed profile and metrics inspector. Supports account suspension with mandatory justification and account reactivation.
- **Account Suspension Security Safeguards:**
  - Administrators cannot suspend their own account (`HTTP 400`).
  - Last active administrator protection prevents system lockout (`HTTP 400`).
  - Concurrency serialization via MongoDB multi-document transactions and an atomic governance mutex write lock (`admin_suspension_mutex`), guaranteeing that two simultaneous suspension requests cannot leave the platform without an active administrator.
  - Suspended users are immediately denied access across all protected endpoints (`HTTP 403`) and login attempts (`HTTP 403`).
  - User records and historical data (projects, proposals, workspaces) remain preserved upon suspension.
- **Project Listing Moderation Engine:** Independent moderation state machine (`Pending Review`, `Approved`, `Rejected`, `Removed`) separated from publication status. Admin actions: Approve, Reject (mandatory reason), Remove (mandatory reason), and Restore. Unapproved listings (`Pending Review`, `Rejected`, `Removed`) are strictly excluded from public marketplace discovery (`GET /api/projects`). Project restoration enforces normal project validation rules (deadline must be in the future, required skills present).
- **University Verifier Authorization Console:** Dedicated institutional console (`/admin/universities`) to authorize or revoke student credential verification privileges for university accounts. Unauthorized universities are barred with `HTTP 403` from student verification queues.
- **Immutable System Audit Journal:** Append-only security audit log model (`AuditLog`) capturing actor, action, target entity, justification, state diffs, IP address, user agent, and timestamps. Immutability is enforced at both the Mongoose schema layer (pre-hooks rejecting update and deletion mutations) and the application routing layer (complete omission of update/delete endpoints). Strictly restricted to administrators (`HTTP 403` for non-admins). Application and schema-level immutability is enforced; database-level WORM (Write Once Read Many) storage is not claimed.

### Administration REST Endpoints
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/admin/dashboard/stats` | Admin | Real-time aggregated platform metrics |
| `GET` | `/api/admin/dashboard/recent-activity` | Admin | Live feeds of recent users, projects, and audit logs |
| `GET` | `/api/admin/users` | Admin | Paginated user accounts with search and role/status filters |
| `GET` | `/api/admin/users/:id` | Admin | User detail view with role-specific stats and audit logs |
| `PATCH` | `/api/admin/users/:id/suspend` | Admin | Suspend user account with mandatory reason |
| `PATCH` | `/api/admin/users/:id/reactivate` | Admin | Reactivate suspended user account |
| `GET` | `/api/admin/projects` | Admin | Paginated project listings with moderation filters |
| `GET` | `/api/admin/projects/:id` | Admin | Project detail view with applicants and moderation history |
| `PATCH` | `/api/admin/projects/:id/approve` | Admin | Approve project listing for marketplace discovery |
| `PATCH` | `/api/admin/projects/:id/reject` | Admin | Reject project listing with mandatory reason |
| `PATCH` | `/api/admin/projects/:id/remove` | Admin | Remove policy-violating project listing with mandatory reason |
| `PATCH` | `/api/admin/projects/:id/restore` | Admin | Restore rejected/removed listing to Approved status |
| `GET` | `/api/admin/universities` | Admin | Paginated university accounts with authorization filter |
| `PATCH` | `/api/admin/universities/:id/authorize` | Admin | Authorize university student verification privileges |
| `PATCH` | `/api/admin/universities/:id/revoke-authorization` | Admin | Revoke university verification privileges |
| `GET` | `/api/admin/audit-logs` | Admin | Paginated platform audit logs with action filters |

---

## 13. Database Setup Instructions

1. **Using MongoDB Atlas (Recommended):**
   - Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
   - Go to **Database Access** and create a database user with read/write privileges.
   - Go to **Network Access** and add your IP address (or `0.0.0.0/0` for development access).
   - Click **Connect** → **Drivers** (Node.js) and copy the connection string.
   - Replace `<username>` and `<password>` with your credentials and set the database name to `talentgrid`.
   - Paste the resulting URI into `backend/.env` as `MONGODB_URI`.

2. **Using Local MongoDB:**
   - Install MongoDB Community Server on your system.
   - Ensure the MongoDB service is active (`mongod`).
   - Set `MONGODB_URI=mongodb://127.0.0.1:27017/talentgrid` in `backend/.env`.

> **Non-blocking Connection:** If MongoDB is unavailable or unreachable upon startup, the server logs a clear diagnostic message and continues running so that health checks and non-database routes remain accessible.

---

## 14. Testing & Quality Assurance

TalentGrid includes 6 automated backend integration suites and frontend static analysis verification:

| Test Suite | Command | Assertions | Description |
|---|---|:---:|---|
| **Phase 2: Authentication & RBAC** | `npm --prefix backend run test:auth` | 32 / 32 | Registration, login, JWT/cookie issuance, invalid credentials, token tampering, and RBAC boundaries |
| **Phase 3: Security & Verification** | `npm --prefix backend run test:security` | 16 / 16 | University verification state defaults, authorization barriers, and isolated institutional queues |
| **Phase 4: Marketplace Discovery** | `npm --prefix backend run test:marketplace` | 17 / 17 | Project publication, search, multi-filter queries, pagination, and ownership protections |
| **Phase 5: Application Management** | `npm --prefix backend run test:application` | 20 / 20 | Proposal submissions, opening limits, review pipeline, candidate withdrawal, and duplicate prevention |
| **Phase 6: Collaboration & Workspaces** | `npm --prefix backend run test:collaboration` | 49 / 49 | Idempotent engagement creation, kanban task board, versioned deliverables, and notification polling |
| **Phase 7: Administration & Governance** | `npm --prefix backend run test:admin` | 108 / 108 | Live aggregation metrics, account suspension, transactional concurrency serialization, moderation, and schema audit log immutability |
| **Frontend Code Quality (ESLint)** | `npm --prefix frontend run lint` | 0 errors | ESLint verification across all React components, contexts, and hooks |
| **Frontend Production Build** | `npm --prefix frontend run build` | 118 modules | Vite production bundling with tree-shaking and minification |

**Grand Total: 242 / 242 automated backend test assertions passing** against the live MongoDB Atlas cluster.

---

## 15. Production Deployment Guide

TalentGrid is structured for flexible production deployment as either decoupled services (frontend on Vercel/Netlify, backend on Render/Railway) or a unified full-stack service.

### Option A: Decoupled Deployment (Recommended)

#### 1. Backend Deployment (Render / Railway / DigitalOcean App Platform)
1. Link your Git repository to your cloud hosting platform.
2. Set root directory to `backend/`.
3. Set Build Command: `npm install`
4. Set Start Command: `npm start` (or `node src/server.js`)
5. Configure Environment Variables:
   - `PORT`: `5000` (or assigned by host)
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: Your MongoDB Atlas connection string (`mongodb+srv://...`)
   - `JWT_SECRET`: A strong, random 256-bit cryptographic secret string
   - `JWT_EXPIRES_IN`: `7d`
   - `CLIENT_URL`: `https://your-frontend-domain.vercel.app` (Exact production frontend domain)
   - `COOKIE_SAMESITE`: `none` (if frontend and backend reside on different domains) or `lax`
6. Verify deployment by probing `https://your-backend-api.onrender.com/api/health`.

#### 2. Frontend Deployment (Vercel / Netlify / Cloudflare Pages)
1. Link your Git repository and set root directory to `frontend/`.
2. Set Build Command: `npm run build`
3. Set Output Directory: `dist`
4. Configure Environment Variable:
   - `VITE_API_BASE_URL`: `https://your-backend-api.onrender.com/api`
5. Client-Side SPA Routing Fallback:
   - For Vercel: [frontend/vercel.json](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/vercel.json) rewrites all routes to `/index.html`.
   - For Netlify: [frontend/public/_redirects](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/public/_redirects) routes `/* /index.html 200`.

### Option B: Unified Deployment (Single Container / VPS)
1. Build frontend: `cd frontend && npm install && npm run build`.
2. The built assets in `frontend/dist` are automatically served statically by Express in [backend/src/app.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/app.js) when `NODE_ENV=production`.
3. Non-API routes automatically fall back to `frontend/dist/index.html`.

### Option C: Docker Compose (Containerized Local Stack)
TalentGrid provides multi-container Docker support via [docker-compose.yml](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/docker-compose.yml), [backend/Dockerfile](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/Dockerfile), and [frontend/Dockerfile](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/Dockerfile).

1. Copy `.env.example` to `.env` in the repository root and configure `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`.
2. Build and start the stack:
   ```bash
   docker compose up --build
   ```
3. Access the frontend at `http://localhost:3000` and backend health check at `http://localhost:5000/api/health`.
4. See [DOCKER.md](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/DOCKER.md) for full Docker usage, log inspection, and troubleshooting commands.

---

## 16. Comprehensive Documentation

- [Academic Requirements Matrix (15 CA3 Criteria)](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/docs/ACADEMIC_REQUIREMENTS.md)
- [Chronological Development Log](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/docs/DEVELOPMENT_LOG.md)
- [REST API Documentation & Examples](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/docs/API_DOCUMENTATION.md)
- [Database Schema & Data Models](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/docs/DATABASE_SCHEMA.md)
- [System Architecture & Security Reference](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/docs/ARCHITECTURE.md)

---

## 17. Academic Context
- **Academic Course:** CAP646 (Project Report – CA3)
- **Programme:** Master of Computer Applications (MCA)
- **Department:** School of Computer Applications, Lovely Professional University
- **Student:** Ritesh Pandey (Registration No: 12526727)
- **Project Supervisor:** Dr. Bilal Ahmed (28633), Assistant Professor
