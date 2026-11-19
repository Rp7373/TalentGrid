# TalentGrid – Academic Requirements Traceability Matrix
**Course:** CAP646 (Project Report – CA3)  
**Programme:** Master of Computer Applications (MCA)  
**Institution:** School of Computer Applications, Lovely Professional University  
**Supervisor:** Dr. Bilal Ahmed (28633), Assistant Professor  
**Student:** Ritesh Pandey (Reg. No: 12526727)  

---

## Approved Development Roadmap
- **Phase 0:** Project Foundation *(Completed & Audited)*
- **Phase 1:** Clean University UI/UX Foundation *(Completed)*
- **Phase 2:** Authentication and Authorization *(Completed & Audited)*
- **Phase 3:** Profiles and University Verification *(Completed & Audited)*
- **Phase 4:** Project Marketplace *(Completed & Audited)*
- **Phase 5:** Application Management *(Completed & Audited)*
- **Phase 6:** Collaboration and Notifications *(Completed & Audited)*
- **Phase 7:** Administration *(Upcoming)*
- **Phase 8:** Final Testing and Academic Audit *(Upcoming)*

---

## Academic Requirements Status Overview

| ID | Requirement Category | Description | Target Phase | Status | Evidence / Notes |
|---|---|---|---|---|---|
| **REQ-01** | Authentication & Security | Account registration, login, secure password hashing using bcrypt, and JWT-based authentication tokens with protected routes. | Phase 2 | **Implemented & Tested** | Backend `User.js` with bcrypt hashing (`pre('save')`), JWT token signing (`jwt.js`), HttpOnly cookies, Express auth routes (`/api/auth/*`), input validation, and frontend `AuthContext.jsx`, `LoginPage.jsx`, registration forms. Verified with 32 automated test assertions. |
| **REQ-02** | Role-Based Access Control | Strict role-based authorization enforcing permissions across four distinct user roles: Student/Freelancer, Business/Client, University Verifier, and Platform Admin. | Phase 2 | **Implemented & Tested** | Backend `role.middleware.js` enforcing 403 Forbidden on unauthorized roles; frontend `ProtectedRoute.jsx` redirecting unauthenticated users to `/login` and unauthorized roles to their authorized dashboard. Public registration strictly bars the `admin` role. |
| **REQ-03** | Student & Freelancer Profiles | Comprehensive student and freelancer profiles displaying bio, contact details, skill tags, portfolio links/files, and university verification status. | Phase 3 | **Implemented & Tested** | Full Mongoose schema extension in `backend/src/models/User.js` (`studentProfile`), profile endpoints (`GET`/`PUT /api/profiles/student/me`), dynamic completion indicator algorithm (`profileCompletion.js`), frontend pages (`StudentProfilePage.jsx`, `EditStudentProfilePage.jsx`), and live MongoDB Atlas persistence verified across 15 integration tests. |
| **REQ-04** | Organization Profiles & Memberships | Business and academic institution profiles with organizational verification, owner assignment, and multi-user membership management. | Phase 3 | **Implemented & Tested** | Organization and institutional profiles implemented in `backend/src/models/User.js` (`businessProfile`, `universityProfile`), REST endpoints (`/api/profiles/business/me`, `/api/profiles/university/me`), completion metric calculators, and frontend views (`BusinessProfilePage.jsx`, `EditBusinessProfilePage.jsx`, `UniversityProfilePage.jsx`, `EditUniversityProfilePage.jsx`). |
| **REQ-05** | University Student Verification | Dedicated workflow allowing students to submit verification requests and authorized university verifiers to review, approve, reject, or revoke credentials. | Phase 3 | **Implemented & Tested** | Dedicated Mongoose model `VerificationRequest.js`, endpoints for submission, queue viewing, approval, and rejection with mandatory reason (`/api/verification/requests/*`), cross-institutional access barriers, and student & verifier interfaces (`StudentVerificationPage.jsx`, `UniversityVerificationPage.jsx`). Verified on live MongoDB Atlas. |
| **REQ-06** | Project Listing & Marketplace | Business interface to publish short-term and freelance projects with detailed scope, required skills, budget range (INR), deadlines, and status lifecycle. | Phase 4 | **Implemented & Tested** | Full Mongoose model `Project.js` with ownership references, budget ranges in INR, work modes, and complete status state machine (`Draft`, `Open`, `In Progress`, `Completed`, `Cancelled`, `Closed`). Multi-section creation form (`CreateProjectPage.jsx`), edit listing view (`EditProjectPage.jsx`), owner management view (`MyProjectsPage.jsx`), detailed project page (`ProjectDetailsPage.jsx`), and 17 automated integration tests verified on MongoDB Atlas. |
| **REQ-07** | Search, Filtering & Pagination | Dynamic exploration engine allowing users to browse, search, and filter project listings by category, required skills, duration, budget, and recency. | Phase 4 | **Implemented & Tested** | Server-side query engine in `project.controller.js` supporting full-text/regex search, category filters, skill filtering, INR budget range queries, work mode filters, experience levels, sorting (newest, deadline, budget), and pagination. Frontend discovery interface in `MarketplacePage.jsx` with real-time filter controls and skill-matched recommendations for students. |
| **REQ-08** | Proposal & Application Submission | Proposal submission system capturing proposed budget, timeline, and cover letter, with server-side validation enforcing the single-application-per-project rule. | Phase 5 | **Implemented & Tested** | Full Mongoose model `Application.js`, submission controller `submitApplication` with input validation, deadline cutoff check, owner-applicant restriction, single active application constraint (`409 Conflict`), and frontend pages `ApplyProjectPage.jsx` and `MyApplicationsPage.jsx` with real-time status tracking and voluntary withdrawal. Verified across 20 automated integration tests on MongoDB Atlas. |
| **REQ-09** | Applicant Review & Hiring Workflow | Client applicant management enabling businesses to review proposals, evaluate applicant profiles, and shortlist, reject, or select candidates. | Phase 5 | **Implemented & Tested** | Comprehensive hiring pipeline in `application.controller.js` (`shortlistApplication`, `acceptApplication`, `rejectApplication`), private internal review notes (`reviewNotes`) concealed from candidates, strict project opening limits enforcement, and business management interfaces (`BusinessApplicationsPage.jsx`, `ProjectApplicantsPage.jsx`, `ApplicationDetailsPage.jsx`). Verified across 20 automated integration tests on MongoDB Atlas. |
| **REQ-10** | Collaboration Workspace Engagement | Automatic creation of a collaboration engagement upon talent selection, formalizing project scope and establishing a shared workspace between client and talent. | Phase 6 | **Implemented & Tested** | Automatic, idempotent initialization of `Engagement` model upon candidate acceptance (`PATCH /api/applications/:id/accept`), role-based tenant isolation with `403 Forbidden` for unrelated users and university verifiers, and multi-tabbed workspace console at `/workspace/:engagementId` (`WorkspacePage.jsx`, `WorkspaceHeader.jsx`, `MyEngagementsPage.jsx`). Verified with live integration tests. |
| **REQ-11** | Task Management & Work Assignment | Collaborative task management inside the workspace supporting task creation, priority assignment (Low/Medium/High), status tracking (To Do, In Progress, Done), and deadlines. | Phase 6 | **Implemented & Tested** | Complete `Task` model with milestone association, priorities (`Low`, `Medium`, `High`), and statuses (`Todo`, `In Progress`, `In Review`, `Completed`). Interactive 4-column kanban board component `TaskBoard.jsx` with real-time status transitions, milestone filtering, and `TaskModal.jsx`. Tested across all 4 lifecycle transitions in live test suite. |
| **REQ-12** | Milestone & Deliverable Tracking | Structured delivery checkpoints defining milestone deliverables, target dates, completion status, and foundational architecture for milestone approval. | Phase 6 | **Implemented & Tested** | Mongoose models `Milestone` and `Deliverable` with versioned revisions history subdocument array, business milestone creation (`MilestoneModal.jsx`), student deliverable submission (`DeliverableModal.jsx`), and business review with mandatory feedback for revision requests (`ReviewDeliverableModal.jsx`). Prerequisite enforcement strictly blocks milestone approval without an approved deliverable. |
| **REQ-13** | Modular Architecture & Error Handling | Modular monolithic backend architecture separating routes, controllers, services, models, and middleware, backed by centralized error-handling and REST conventions. | Phase 0/1 | **Implemented & Tested (Baseline)** | Express modular structure in `backend/src/`, `errorHandler.js`, `notFoundHandler.js`, `health.controller.js`. Verified via live test script (HTTP 200/404 responses). |
| **REQ-14** | Database Design, Indexing & Integrity | Normalized MongoDB schemas through Mongoose with ObjectId cross-referencing, unique constraints, compound indexes, and tenant-level access isolation. | Phase 0/1/2/3/4/5/6 | **Implemented & Tested** | Mongoose connection module in `backend/src/config/db.js` connected to live MongoDB Atlas cluster. Models `User`, `VerificationRequest`, `Project`, `Application`, `Engagement`, `Milestone`, `Task`, `Deliverable`, and `Notification` with ObjectId foreign keys, compound indexes, unique application constraint for idempotent workspaces, deliverable versioning subdocuments, and automated teardown verified across 49 Phase 6 test assertions. |
| **REQ-15** | Responsive Frontend SPA & UX | Single-page application built with React, Vite, and Tailwind CSS delivering responsive layouts, accessible UI states, loading indicators, and resilient API communication. | Phase 1 | **Implemented & Tested (Complete UI Foundation)** | 17-component design system in `frontend/src/components/common/`, 10 routes in `frontend/src/routes/index.jsx`, responsive landing page, 4 distinct dashboards. Built with 0 build errors and 0 ESLint warnings. |

---

## Phase 1 Frontend Technical Evidence

### 1. Multiple Components & Hierarchy
- **UI Components:** Reusable components in `frontend/src/components/common/`, `projects/`, `applications/`, and `dashboard/` (`Button`, `Input`, `Textarea`, `Select`, `Badge`, `Card`, `Modal`, `Avatar`, `Dropdown`, `LoadingSpinner`, `Skeleton`, `EmptyState`, `ErrorMessage`, `Toast`, `PageHeader`, `Breadcrumb`, `FormField`, `StatsCard`, `ProjectCard`, `ApplicationCard`).
- **Layout Components:** `Navbar.jsx`, `Footer.jsx`, `Sidebar.jsx`, `DashboardSidebar.jsx`, `DashboardLayout.jsx`.
- **Pages:** `LandingPage.jsx`, `AboutPage.jsx`, `LoginPage.jsx`, `StudentRegisterPage.jsx`, `BusinessRegisterPage.jsx`, `UniversityRegisterPage.jsx`, `StudentDashboard.jsx`, `BusinessDashboard.jsx`, `UniversityDashboard.jsx`, `AdminDashboard.jsx`.

### 2. Responsive Design & Tailwind CSS
- Configured custom design tokens in `frontend/tailwind.config.js` (`primary: #172554`, `secondary: #334155`, `accent: #4F46E5`, `surface: #FFFFFF`, `surface-subtle: #F8FAFC`, `line: #E2E8F0`).
- Responsive breakpoints (`sm:`, `md:`, `lg:`, `xl:`) utilized across navigation drawers, grid systems, and dashboard cards.
- Sticky navigation bar with mobile hamburger drawer and collapsible desktop sidebar.

### 3. Props, State & Conditional Rendering
- State-driven form inputs with client-side validation logic and inline error messaging in all registration and login views.
- Conditional rendering for UI states: Loading spinners, modal visibility, mobile drawers, active route indicators, and toast notification popups.
- Configurable component props for variants (`primary`, `secondary`, `outline`, `ghost`, `danger`), sizes (`sm`, `md`, `lg`), disabled states, and icon slots.

### 4. React Hooks Usage
- `useState`: Form fields, modal triggers, drawer toggles, dropdown popovers, and validation error maps.
- `useEffect`: Scroll listeners for sticky navbar, ESC key event listeners for accessible modals.
- `useCallback`: Toast dispatch and removal in `ToastContext.jsx`.
- Custom Hook: `useToast` in `frontend/src/hooks/useToast.js` for lightweight notification triggers without global state bloat.

### 5. React Router Configuration
- Client-side SPA routing powered by `react-router-dom` v6 in `frontend/src/routes/index.jsx`.
- 10 distinct routes mapped (`/`, `/about`, `/login`, `/register/student`, `/register/business`, `/register/university`, `/student/dashboard`, `/business/dashboard`, `/university/dashboard`, `/admin/dashboard`) with catch-all redirection.

### 6. Form Validation & Native Fetch API
- Real-time client-side checks for required fields, email format regex, password length (minimum 8 characters), and password matching.
- Native `fetch` retained and integrated inside `LandingPage.jsx` diagnostic modal communicating with `GET /api/health`.
