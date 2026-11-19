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
- **Phase 3:** Profiles and University Verification *(Upcoming)*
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
