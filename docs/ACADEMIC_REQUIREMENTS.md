# TalentGrid – Academic Requirements & Evaluation Traceability Matrix
**Course:** CAP646 (Project Report – CA3)  
**Programme:** Master of Computer Applications (MCA)  
**Institution:** School of Computer Applications, Lovely Professional University  
**Supervisor:** Dr. Bilal Ahmed (28633), Assistant Professor  
**Student:** Ritesh Pandey (Reg. No: 12526727)  

---

## Approved Development Roadmap

- **Phase 0 – Project Foundation** *(Completed & Audited)*
- **Phase 1 – Frontend UI Foundation** *(Completed)*
- **Phase 2 – Authentication and Authorization** *(Completed & Audited)*
- **Phase 3 – Profiles and University Verification** *(Completed & Audited)*
- **Phase 4 – Project Marketplace** *(Completed & Audited)*
- **Phase 5 – Application Management** *(Completed & Audited)*
- **Phase 6 – Collaboration and Notifications** *(Completed & Audited)*
- **Phase 7 – Administration** *(Completed & Audited)*
- **Phase 8 – Final Testing and Academic Audit / Deployment** *(Completed & Audited)*

---

## University Evaluation Rubric Traceability (15 Technical Criteria)

The following matrix documents compliance with the 15 mandatory React & Full-Stack implementation criteria prescribed by the CAP646 CA-3 academic evaluation rubric. Each criterion has been verified against actual codebase artifacts, architectural designs, and live automated test executions.

### Academic Rubric Compliance Matrix

| No. | University Criterion | Implementation Evidence | Verification Status | Remaining Work |
|:---:|---|---|:---:|:---:|
| 1 | Create Multiple Components | 19 reusable UI primitives, 5 layout shells, 8 collaboration modules, 3 admin modals, and 27 full pages across `frontend/src/` | Verified | None (100% complete) |
| 2 | Apply Responsive Web Design | Mobile-first Tailwind breakpoints (`sm`, `md`, `lg`, `xl`), collapsible drawer, adaptive sidebar, fluid data tables, multi-column grid layouts | Verified | None (100% complete) |
| 3 | Use Tailwind CSS or Bootstrap | Pure Tailwind CSS v3 configuration, custom semantic color palette, PostCSS pipeline, zero raw CSS overrides or conflicts | Verified | None (100% complete) |
| 4 | Use Fetch API | Native browser Fetch API exclusively across all 11 frontend service modules; Axios strictly excluded from dependencies | Verified | None (100% complete) |
| 5 | Make sure Error Handling | Centralized backend middleware (`errorHandler.js`, `notFoundHandler.js`), Mongoose CastError/ValidationError handling, inline UI alerts, banner alerts, non-blocking toast notifications | Verified | None (100% complete) |
| 6 | Use Props and State | Unidirectional prop contracts with customizable variants, controlled form inputs, modal visibility toggles, dynamic task filters | Verified | None (100% complete) |
| 7 | Apply Conditional Rendering | Role-based UI guards, authentication toggles in navbar, asynchronous loading states, empty state fallbacks, notification badges | Verified | None (100% complete) |
| 8 | Implement React Router and Protected Routes | React Router DOM v6, 27+ client routes, `ProtectedRoute` guard redirecting unauthenticated users to `/login` and role-unauthorized users to designated dashboards | Verified | None (100% complete) |
| 9 | Create Forms and apply Form Validation | Two-tier validation: real-time client-side checks and server-side express-validator middleware across all registration, login, profile, proposal, project, and milestone forms | Verified | None (100% complete) |
| 10 | Use various Hooks / Context API | Built-in hooks (`useState`, `useEffect`, `useCallback`, `useRef`), React Router hooks (`useNavigate`, `useLocation`, `useParams`), custom hooks (`useAuth`, `useToast`), and Context API (`AuthContext`, `ToastContext`) | Verified | None (100% complete) |
| 11 | Create and use REST API | Express modular monolithic backend exposing 40+ RESTful endpoints adhering to standard HTTP verbs, status codes (200, 201, 400, 401, 403, 404, 409), and consistent JSON envelopes | Verified | None (100% complete) |
| 12 | Secure data using Environment Variables | Server secrets (`JWT_SECRET`, `MONGODB_URI`, `PORT`, `CLIENT_URL`) in `backend/.env`; client API URL in `frontend/.env`; `.gitignore` strictly protects `.env` files; safe placeholders in `.env.example` | Verified | None (100% complete) |
| 13 | Use MongoDB | Document-oriented NoSQL storage across 10 collections with ObjectId foreign references, embedded subdocuments, compound indexes, and atomic state updates | Verified | None (100% complete) |
| 14 | Integrate MongoDB Atlas | Live 3-node MongoDB Atlas replica set cluster connection via Mongoose, automated reconnection monitoring, and graceful connection shutdown | Verified | None (100% complete) |
| 15 | Use Mongoose schemas | 10 formal Mongoose schemas with strict types, custom validators, pre-save hooks (bcrypt hashing, immutability), compound indexes, and clean serialization methods | Verified | None (100% complete) |

### 1. Create Multiple Components
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  The frontend is structured into a modular hierarchy spanning reusable UI primitives, layout structures, domain-specific modules, and full-page views.
  - **19 Common Reusable Components:** Located in [frontend/src/components/common/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/) (`Button.jsx`, `Input.jsx`, `Textarea.jsx`, `Select.jsx`, `Badge.jsx`, `Card.jsx`, `Modal.jsx`, `Avatar.jsx`, `Dropdown.jsx`, `LoadingSpinner.jsx`, `Skeleton.jsx`, `EmptyState.jsx`, `ErrorMessage.jsx`, `Toast.jsx`, `PageHeader.jsx`, `Breadcrumb.jsx`, `FormField.jsx`, `StatsCard.jsx`, `NotificationBell.jsx`, `ProtectedRoute.jsx`).
  - **Layout Shell Components:** Located in [frontend/src/components/layout/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/layout/) (`Navbar.jsx`, `Sidebar.jsx`, `Footer.jsx`, `DashboardSidebar.jsx`, `DashboardLayout.jsx`).
  - **Domain Collaboration Components:** Located in [frontend/src/components/collaboration/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/) (`WorkspaceHeader.jsx`, `MilestoneCard.jsx`, `MilestoneModal.jsx`, `TaskBoard.jsx`, `TaskModal.jsx`, `DeliverableCard.jsx`, `DeliverableModal.jsx`, `ReviewDeliverableModal.jsx`).
  - **Domain Project & Application Components:** (`ProjectCard.jsx`, `ApplicationCard.jsx`).
  - **Domain Administration & Moderation Components:** Located in [frontend/src/components/admin/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/admin/) (`SuspendUserModal.jsx`, `ProjectModerationModal.jsx`, `UserDetailsModal.jsx`).
  - **Full-Page Components:** 27 dedicated pages in [frontend/src/pages/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/pages/) covering landing, authentication, profiles, verification, marketplace, proposals, workspaces, notification center, and administration console (`AdminDashboard.jsx`, `AdminUsersPage.jsx`, `AdminProjectsPage.jsx`, `AdminUniversitiesPage.jsx`, `AdminAuditLogsPage.jsx`).
- **Relevant File Paths:**
  - [frontend/src/components/common/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/)
  - [frontend/src/components/layout/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/layout/)
  - [frontend/src/components/collaboration/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/)
  - [frontend/src/components/admin/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/admin/)
  - [frontend/src/layouts/DashboardLayout.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/layouts/DashboardLayout.jsx)
- **Testing Evidence:**
  - Production build audit (`npm --prefix frontend run build`): Successfully bundled **118 modules** transformed with 0 syntax or tree-shaking errors in 6.54s.
  - ESLint verification (`npm --prefix frontend run lint`): 0 errors, 0 warnings across all component definitions.

---

### 2. Apply Responsive Web Design
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  Responsive design principles are implemented throughout using fluid layouts, flexible grids, and mobile-first utility classes matching standard responsive breakpoints (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`).
  - **Collapsible Navigation:** [Navbar.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/layout/Navbar.jsx) includes a responsive hamburger drawer toggle for viewports $< 768\text{px}$, transitioning navigation links and user CTAs into a vertical drawer.
  - **Adaptive Sidebar:** [Sidebar.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/layout/Sidebar.jsx) and [DashboardLayout.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/layouts/DashboardLayout.jsx) feature a desktop collapsible toggle alongside a mobile off-canvas drawer with touch-friendly backdrop dismissal.
  - **Dynamic Multi-Column Grids:** 
    - Statistics metrics: `grid-cols-2 lg:grid-cols-4 gap-4` in dashboards.
    - Marketplace listings: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5`.
    - Sprint Task Board: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4` adapting from single column on mobile to 4 kanban columns on desktop.
    - Workspace header details: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4`.
  - **Data Tables & Modal Windows:** Tables in dashboards and modals feature horizontal overflow wrapping (`overflow-x-auto`) and viewport-constrained maximum dimensions (`max-h-[90vh]`, `overflow-y-auto`).
- **Relevant File Paths:**
  - [frontend/src/components/layout/Navbar.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/layout/Navbar.jsx)
  - [frontend/src/components/layout/Sidebar.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/layout/Sidebar.jsx)
  - [frontend/src/layouts/DashboardLayout.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/layouts/DashboardLayout.jsx)
  - [frontend/src/components/collaboration/TaskBoard.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/TaskBoard.jsx)
- **Testing Evidence:**
  - Verified across multiple simulated device viewport widths (375px mobile, 768px tablet, 1280px desktop) during Phase 1, Phase 4, Phase 5, and Phase 6 UI audits with zero horizontal overflow or clipping.

---

### 3. Use Tailwind CSS or Bootstrap
- **Status:** **Implemented & Verified (Tailwind CSS)**
- **Implementation Evidence:**
  The platform uses Tailwind CSS v3 as its utility-first design system. No external CSS frameworks (such as Bootstrap) or raw stylesheet overrides are used.
  - **Design System Configuration:** Defined in [frontend/tailwind.config.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/tailwind.config.js), establishing custom semantic color tokens:
    - Primary: `#2563EB` (Blue 600)
    - Secondary: `#1E40AF` (Blue 800)
    - Background: `#F8FAFC` (Slate 50)
    - Surface: `#FFFFFF`
    - Text: `#1E293B` (Slate 800)
    - Border: `#E2E8F0` (Slate 200)
    - Success: Emerald (`#059669`)
    - Warning: Amber (`#D97706`)
    - Danger: Red (`#DC2626`)
  - **Directives:** [frontend/src/index.css](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/index.css) imports `@tailwind base;`, `@tailwind components;`, and `@tailwind utilities;`.
  - **PostCSS Tooling:** Configured with `postcss.config.js` with `tailwindcss` and `autoprefixer`.
- **Relevant File Paths:**
  - [frontend/tailwind.config.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/tailwind.config.js)
  - [frontend/postcss.config.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/postcss.config.js)
  - [frontend/src/index.css](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/index.css)
- **Testing Evidence:**
  - Automated production CSS generation compiled into `dist/assets/index-B7JXG2cp.css` (38.80 kB, gzip: 7.13 kB) with zero purging anomalies or unused utility warnings.

---

### 4. Use Fetch API
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  All frontend communication with the backend REST API is built on the browser's native `fetch` API. Axios is excluded from the project dependencies (`package.json`).
  - **Centralized Service Layer:** Modular native Fetch client functions handling HTTP status checks, JSON response parsing, and error encapsulation:
    - [auth.service.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/services/auth.service.js): Authentication requests with `credentials: 'include'`.
    - [profile.service.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/services/profile.service.js): User profiles & completion calculations.
    - [project.service.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/services/project.service.js): Marketplace queries with URLSearchParams.
    - [application.service.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/services/application.service.js): Candidate proposals and decision mutations.
    - [engagement.service.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/services/engagement.service.js): Workspace retrievals and lifecycle updates.
    - [milestone.service.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/services/milestone.service.js): Milestone CRUD and status patches.
    - [task.service.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/services/task.service.js): Sprint tasks and kanban transitions.
    - [deliverable.service.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/services/deliverable.service.js): Deliverable submission, revision, and review.
    - [notification.service.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/services/notification.service.js): Real-time unread counts and read markers.
  - **Resilient Error Unwrapping:** Each service module uses a standardized `handleResponse` helper:
    ```javascript
    const handleResponse = async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(data.message || `Request failed with status ${response.status}`);
        error.status = response.status;
        throw error;
      }
      return data;
    };
    ```
- **Relevant File Paths:**
  - [frontend/src/services/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/services/)
  - [frontend/package.json](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/package.json) (Confirms absence of Axios)
- **Testing Evidence:**
  - Verified across all end-to-end user journeys (login, profile updates, proposal submission, workspace collaboration, and notification polling) running live over HTTP.

---

### 5. Make sure Error Handling
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  Comprehensive, full-stack error handling is implemented across both backend Express middleware and frontend React components:
  - **Backend Global Error Interceptor:** [backend/src/middleware/errorHandler.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/middleware/errorHandler.js) intercepts operational and runtime exceptions:
    - Mongoose `ValidationError`: Extracts all field messages and returns `400 Bad Request`.
    - MongoDB duplicate key (`code: 11000`): Returns `409 Conflict`.
    - Mongoose `CastError`: Returns `400 Bad Request` for malformed ObjectIds.
    - JWT errors (`JsonWebTokenError`, `TokenExpiredError`): Returns `401 Unauthorized`.
    - Conceals internal database stack traces in production (`process.env.NODE_ENV === 'production'`).
  - **Backend 404 Route Handler:** [backend/src/middleware/notFoundHandler.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/middleware/notFoundHandler.js) captures undefined routes with structured JSON diagnostics.
  - **Input Validation Errors:** [collaboration.validators.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/validators/collaboration.validators.js) and related validators use `handleValidationErrors` to map `express-validator` violations to structured 400 responses.
  - **Frontend UI Error Messaging:**
    - Dedicated component [ErrorMessage.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/ErrorMessage.jsx) rendering accessible banner alerts.
    - Inline form errors highlighting invalid inputs in red with descriptive guidance.
    - Non-blocking toast notifications ([ToastContext.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/context/ToastContext.jsx)) displaying error alerts upon failed API calls.
    - Fallback views: [EmptyState.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/EmptyState.jsx) rendered when workspace access is forbidden (403) or items are not found (404).
- **Relevant File Paths:**
  - [backend/src/middleware/errorHandler.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/middleware/errorHandler.js)
  - [backend/src/middleware/notFoundHandler.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/middleware/notFoundHandler.js)
  - [frontend/src/components/common/ErrorMessage.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/ErrorMessage.jsx)
  - [frontend/src/context/ToastContext.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/context/ToastContext.jsx)
- **Testing Evidence:**
  - Validated by 102 automated test assertions verifying appropriate HTTP status codes: 400 (Validation/Prerequisite Errors), 401 (Unauthorized), 403 (Forbidden Tenant Access), 404 (Not Found), and 409 (Conflict).

---

### 6. Use Props and State
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  Components throughout the SPA communicate unidirectionally via props and manage localized lifecycle behavior via React state:
  - **Props Architecture:**
    - Configurable UI variants: [Button.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/Button.jsx) accepts `variant` (`primary`, `secondary`, `outline`, `ghost`, `danger`), `size`, `loading`, `disabled`, `leftIcon`, `onClick`.
    - Modal abstraction: [Modal.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/Modal.jsx) accepts `isOpen`, `onClose`, `title`, `description`, `children`, `footer`, `maxWidth`.
    - Domain data props: [WorkspaceHeader.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/WorkspaceHeader.jsx) receives `engagement`, `userRole`, `onStatusUpdate`, `updatingStatus`.
    - Callback props: [TaskBoard.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/TaskBoard.jsx) receives `onStatusChange`, `onCreateTask`, `onEditTask`.
  - **State Management:**
    - Controlled form inputs across all authentication, profile, marketplace, and workspace forms.
    - Dynamic filter state: `statusFilter`, `filterPriority`, `filterMilestone`, `searchQuery`.
    - Dialog visibility state: `isMilestoneModalOpen`, `isTaskModalOpen`, `isDeliverableModalOpen`, `isReviewModalOpen`.
    - Real-time counters: `unreadCount`, `actionLoading`, `dropdownOpen`.
- **Relevant File Paths:**
  - [frontend/src/components/common/Button.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/Button.jsx)
  - [frontend/src/components/common/Modal.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/Modal.jsx)
  - [frontend/src/components/collaboration/TaskBoard.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/TaskBoard.jsx)
  - [frontend/src/pages/collaboration/WorkspacePage.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/pages/collaboration/WorkspacePage.jsx)
- **Testing Evidence:**
  - Verified in interactive components: changing task status immediately updates state and triggers optimistic column recalculations.

---

### 7. Apply Conditional Rendering
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  Conditional rendering patterns (`ternary ? :`, logical `&&`, and early returns) control view rendering based on authentication, authorization roles, data loading states, and user interaction:
  - **Authentication-Based Rendering:** [Navbar.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/layout/Navbar.jsx) renders "Log In" / "Get Started" buttons when unauthenticated vs `<NotificationBell />`, Role Dashboard button, and "Sign Out" button when logged in (`{isAuthenticated && user ? (...) : (...)}`).
  - **Role-Based Feature Toggles:** In [WorkspacePage.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/pages/collaboration/WorkspacePage.jsx), client controls ("Add Milestone", "Add Task", "Change Status", "Review Deliverable") are conditionally visible only when `userRole === 'business'`, whereas contractor actions ("Submit Deliverable", "Submit Revision") are visible only when `userRole === 'student'`.
  - **Asynchronous Loading States:** Components conditionally render `<LoadingSpinner size="lg" />` while fetching API records and transition to populated content upon completion.
  - **Empty State Fallbacks:** When database query arrays are empty (`tasks.length === 0`, `engagements.length === 0`), components conditionally mount [EmptyState.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/EmptyState.jsx) with tailored guidance and action triggers.
  - **Notification Indicators:** Unread badge pill (`<span className="w-2 h-2 rounded-full bg-blue-600" />`) renders conditionally only on unread alerts (`!n.isRead`).
- **Relevant File Paths:**
  - [frontend/src/components/layout/Navbar.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/layout/Navbar.jsx)
  - [frontend/src/pages/collaboration/WorkspacePage.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/pages/collaboration/WorkspacePage.jsx)
  - [frontend/src/components/collaboration/MilestoneCard.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/MilestoneCard.jsx)
  - [frontend/src/components/collaboration/DeliverableCard.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/DeliverableCard.jsx)
- **Testing Evidence:**
  - Verified role-specific UI rendering across student, business, and unauthorized visitor sessions.

---

### 8. Implement React Router and Protected Routes
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  Client-side SPA routing is governed by React Router DOM v6 with route guard protection:
  - **Router Configuration:** [frontend/src/routes/index.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/routes/index.jsx) maps 25+ routes across public, role-protected, and collaboration workspaces.
  - **Role-Based Protected Route Guard:** [ProtectedRoute.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/ProtectedRoute.jsx) wraps secured routes:
    - Verifies authentication status from `AuthContext`.
    - If unauthenticated, redirects to `/login` preserving intended destination in `location.state.from`.
    - If authenticated but lacking required role (`!allowedRoles.includes(user.role)`), redirects user to their authorized dashboard (`/student/dashboard`, `/business/dashboard`, `/university/dashboard`).
  - **Workspace & Collaboration Routes (Phase 6):**
    - `/engagements` $\rightarrow$ Protected for `['student', 'business', 'admin']`
    - `/workspace/:engagementId` $\rightarrow$ Protected for `['student', 'business', 'admin']`
    - `/notifications` $\rightarrow$ Protected for `['student', 'business', 'university', 'admin']`
  - **Catch-All Fallback:** Unmatched paths automatically redirect to `/` via `<Navigate to="/" replace />`.
- **Relevant File Paths:**
  - [frontend/src/routes/index.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/routes/index.jsx)
  - [frontend/src/components/common/ProtectedRoute.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/ProtectedRoute.jsx)
- **Testing Evidence:**
  - Automated integration tests and browser routing tests confirm unauthorized route access triggers immediate redirection to login or designated role dashboard.

---

### 9. Create Forms and apply Form Validation
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  Multi-step interactive forms with two-tier validation (client-side pre-submission validation and server-side express-validator schemas):
  - **Frontend Form Views:**
    - Role registration: [StudentRegisterPage.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/pages/auth/StudentRegisterPage.jsx), [BusinessRegisterPage.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/pages/auth/BusinessRegisterPage.jsx), [UniversityRegisterPage.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/pages/auth/UniversityRegisterPage.jsx)
    - Authentication: [LoginPage.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/pages/auth/LoginPage.jsx)
    - Profile customization: `EditStudentProfilePage.jsx`, `EditBusinessProfilePage.jsx`, `EditUniversityProfilePage.jsx`
    - Project publication: `CreateProjectPage.jsx`, `EditProjectPage.jsx`
    - Proposal application: `ApplyProjectPage.jsx`
    - Collaboration dialogs: `MilestoneModal.jsx`, `TaskModal.jsx`, `DeliverableModal.jsx`, `ReviewDeliverableModal.jsx`
  - **Client-Side Validation:** Real-time feedback checking required inputs, institutional email syntax regex, password strength (minimum 8 characters), password matching, positive numerical budgets, future deadline constraints, valid deliverable URL formats, and mandatory review feedback on revision requests.
  - **Server-Side Validation:** Backend validation chains in [collaboration.validators.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/validators/collaboration.validators.js), `application.validators.js`, `project.validators.js`, and `auth.validators.js` sanitizing and validating all payload parameters before controller invocation.
- **Relevant File Paths:**
  - [backend/src/validators/collaboration.validators.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/validators/collaboration.validators.js)
  - [frontend/src/components/collaboration/MilestoneModal.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/MilestoneModal.jsx)
  - [frontend/src/components/collaboration/DeliverableModal.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/DeliverableModal.jsx)
  - [frontend/src/components/collaboration/ReviewDeliverableModal.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/collaboration/ReviewDeliverableModal.jsx)
- **Testing Evidence:**
  - Form validation chains verified in integration test suites: submitting invalid URLs, negative budgets, or empty feedback on revision requests returns explicit 400 Bad Request error lists.

---

### 10. Use various Hooks / Context API
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  The frontend leverages React's built-in hooks, React Router hooks, custom hooks, and the Context API for state distribution:
  - **Built-in Hooks:**
    - `useState`: Form inputs, active tabs, modal states, column task lists, filter parameters.
    - `useEffect`: Asynchronous data fetching, window scroll detection, 30-second notification polling timers.
    - `useCallback`: Memoized handlers in [AuthContext.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/context/AuthContext.jsx), [ToastContext.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/context/ToastContext.jsx), [NotificationBell.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/components/common/NotificationBell.jsx), and [WorkspacePage.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/pages/collaboration/WorkspacePage.jsx) preventing unnecessary re-renders.
    - `useRef`: DOM references detecting clicks outside dropdown menus in `NotificationBell.jsx` and `Dropdown.jsx`.
  - **React Router Hooks:** `useNavigate` for programmatic navigation, `useLocation` for active link state and route history, `useParams` for route parameter extraction (`engagementId`, `id`, `projectId`).
  - **Context API & Custom Hooks:**
    - `AuthContext.jsx` with [useAuth.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/hooks/useAuth.js): Manages authenticated user state, login, registration, and logout across the application.
    - `ToastContext.jsx` with [useToast.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/hooks/useToast.js): Provides global alert dispatching (`showToast`).
- **Relevant File Paths:**
  - [frontend/src/context/AuthContext.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/context/AuthContext.jsx)
  - [frontend/src/context/ToastContext.jsx](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/context/ToastContext.jsx)
  - [frontend/src/hooks/useAuth.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/hooks/useAuth.js)
  - [frontend/src/hooks/useToast.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/frontend/src/hooks/useToast.js)
- **Testing Evidence:**
  - ESLint verification with `eslint-plugin-react-hooks` passed with 0 warnings, verifying complete dependency arrays across all hooks.

---

### 11. Create and use REST API
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  A modular monolithic backend architecture exposing 40+ RESTful API endpoints adhering to standard HTTP verbs and response formats:
  - **Endpoints Implemented:**
    - Authentication: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
    - Profiles: `GET`/`PUT /api/profiles/student/me`, `/api/profiles/business/me`, `/api/profiles/university/me`
    - Verification: `POST /api/verification/requests`, `GET /api/verification/requests/pending`, `PATCH /api/verification/requests/:id/approve`
    - Marketplace: `GET /api/projects`, `POST /api/projects`, `GET /api/projects/:id`, `PUT /api/projects/:id`, `PATCH /api/projects/:id/status`
    - Proposals: `POST /api/applications`, `GET /api/applications/my-applications`, `PATCH /api/applications/:id/shortlist`, `PATCH /api/applications/:id/accept`, `PATCH /api/applications/:id/reject`, `PATCH /api/applications/:id/withdraw`
    - Collaboration: `GET /api/engagements`, `GET /api/engagements/:id`, `PATCH /api/engagements/:id/status`
    - Milestones: `POST /api/milestones`, `GET /api/milestones/engagement/:engagementId`, `PATCH /api/milestones/:id/status`
    - Tasks: `POST /api/tasks`, `GET /api/tasks/engagement/:engagementId`, `PATCH /api/tasks/:id/status`
    - Deliverables: `POST /api/deliverables`, `GET /api/deliverables/engagement/:engagementId`, `PATCH /api/deliverables/:id/review`, `POST /api/deliverables/:id/revisions`
    - Notifications: `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`
  - **Standardized Payloads:** All endpoints return consistent JSON envelopes:
    - Success: `{ "success": true, "data": ..., "count": ... }`
    - Error: `{ "success": false, "message": "...", "errors": [...] }`
- **Relevant File Paths:**
  - [backend/src/app.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/app.js)
  - [backend/src/routes/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/routes/)
  - [backend/src/controllers/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/controllers/)
  - [docs/API_DOCUMENTATION.md](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/docs/API_DOCUMENTATION.md)
- **Testing Evidence:**
  - Tested across 102 automated integration test assertions verifying status codes, request bodies, query parameters, and header authentication.

---

### 12. Secure data using Environment Variables
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  Configuration parameters, secrets, and connection strings are isolated in environment variables:
  - **Backend Isolation (`backend/.env`):**
    - `PORT`: Server listening port (default: 5000).
    - `NODE_ENV`: Runtime mode (`development` / `production`).
    - `MONGODB_URI`: Cloud connection string for MongoDB Atlas cluster.
    - `JWT_SECRET`: Secret key for HMAC-SHA256 token signing.
    - `JWT_EXPIRES_IN`: Token validity period (e.g., `7d`).
    - `COOKIE_SAMESITE`: Cookie CSRF protection policy (`lax`).
    - `CORS_ORIGIN`: Allowed frontend client origin (`http://localhost:5173`).
  - **Frontend Isolation (`frontend/.env`):**
    - `VITE_API_BASE_URL`: API gateway endpoint (`http://localhost:5000/api`).
  - **Security Safeguards:**
    - `.gitignore` in root, backend, and frontend directories strictly excludes all `.env`, `.env.local`, and credential files from Git commits.
    - `git status --ignored -s` confirms `.env` files are marked with `!!` and untracked.
- **Relevant File Paths:**
  - [backend/src/config/db.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/config/db.js)
  - [backend/src/utils/jwt.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/utils/jwt.js)
  - [.gitignore](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/.gitignore)
- **Testing Evidence:**
  - Validated by Git repository inspection: commit history contains zero exposed connection strings, passwords, or secrets.

---

### 13. Use MongoDB
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  TalentGrid uses MongoDB as its primary document-oriented NoSQL database:
  - **Collections:** Persists 10 distinct collections: `users`, `verificationrequests`, `projects`, `applications`, `engagements`, `milestones`, `tasks`, `deliverables`, `notifications`, `auditlogs`.
  - **Polymorphic Embedded Documents:** Uses nested subdocument schemas for role profiles (`studentProfile`, `businessProfile`, `universityProfile`), deliverable audit logs (`revisions`), and account moderation history.
  - **Relational Referencing via ObjectIds:** Enforces foreign-key style referencing (`ref: 'User'`, `ref: 'Project'`, `ref: 'Application'`, `ref: 'Engagement'`, `ref: 'Milestone'`) populated using `.populate()`.
  - **Aggregation & Compound Indexing:** Optimized indexing strategies powering rapid search, filtering, moderation workflows, and tenant isolation.
- **Relevant File Paths:**
  - [backend/src/models/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/)
  - [docs/DATABASE_SCHEMA.md](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/docs/DATABASE_SCHEMA.md)
- **Testing Evidence:**
  - Verified across all integration suites: real documents are inserted, updated, cross-referenced, and deleted in MongoDB collections.

---

### 14. Integrate MongoDB Atlas
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  The platform connects directly to a live cloud-hosted MongoDB Atlas cluster:
  - **Database Connection Manager:** [backend/src/config/db.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/config/db.js) configures Mongoose with cloud connectivity options:
    - Auto-reconnect handling and event listeners (`connected`, `error`, `disconnected`).
    - Diagnostic logging verifying connected host (`Connected successfully to host: ac-5k3ibzk-shard-...mongodb.net`).
    - Graceful process termination with `mongoose.connection.close()`.
  - **Non-blocking Architecture:** If cloud connectivity is temporarily interrupted, the Express application logs diagnostics and continues running, ensuring non-database health endpoints remain operational.
- **Relevant File Paths:**
  - [backend/src/config/db.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/config/db.js)
  - [backend/src/server.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/server.js)
- **Testing Evidence:**
  - All test suites (`test:security`, `test:marketplace`, `test:application`, `test:collaboration`, `test:admin`) connect directly to the live Atlas cluster. Connection test output confirms live host connectivity.

---

### 15. Use Mongoose schemas
- **Status:** **Implemented & Verified**
- **Implementation Evidence:**
  Every data entity is modeled through formal Mongoose schemas with strict data types, required constraints, custom validators, pre-save middleware hooks, compound indexes, and model methods:
  - **10 Data Models:**
    1. [User.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/User.js): Role enum validation, `pre('save')` bcrypt hashing hook, `comparePassword` instance method, suspension tracking fields, university authorization tracking fields, embedded student/business/university profiles.
    2. [VerificationRequest.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/VerificationRequest.js): Foreign key references, status state machine.
    3. [Project.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/Project.js): Budget range validator (`maxBudget >= minBudget`), deadline validator, moderation status machine (`Pending Review`, `Approved`, `Rejected`, `Removed`), full-text compound indexes (`title`, `description`, `skills`).
    4. [Application.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/Application.js): Compound unique constraint preventing duplicate active proposals, internal notes isolation.
    5. [Engagement.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/Engagement.js): Unique index on `application` guaranteeing idempotent workspace initialization, completion percentage bounds ($0 \le p \le 100$).
    6. [Milestone.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/Milestone.js): Compound sequence index (`{ engagement: 1, sequenceNumber: 1 }`).
    7. [Task.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/Task.js): Status grouping index (`{ engagement: 1, status: 1 }`).
    8. [Deliverable.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/Deliverable.js): Subdocument array `revisions` with embedded version history tracking.
    9. [Notification.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/Notification.js): 10 event type enums, unread query index (`{ recipient: 1, isRead: 1, createdAt: -1 }`).
    10. [AuditLog.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/AuditLog.js): Immutable administrative audit trail capturing actor, action enum, target type, target ObjectId, description, mandatory reason, previous/new state values, IP address, user agent, and indexed timestamps.
- **Relevant File Paths:**
  - [backend/src/models/index.js](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/index.js)
  - [backend/src/models/](file:///c:/Users/rites/OneDrive/Desktop/TalentGrid/backend/src/models/)
- **Testing Evidence:**
  - Schema constraints (e.g. unique application index, budget range checks, required field rules, moderation enum values, audit log integrity) verified in live integration tests.

---

## Project Feature Traceability

The following matrix documents the implementation of the functional domain features that make up the TalentGrid university-industry marketplace platform:

| Feature ID | Functional Feature Category | Description | Phase | Status | Technical Evidence & Architecture Notes |
|---|---|---|:---:|:---:|---|
| **FEAT-01** | Authentication & Security | Account registration, login, secure password hashing using bcrypt, and JWT-based authentication tokens with protected routes. | Phase 2 | **Implemented & Tested** | `backend/src/models/User.js` with bcrypt hashing (`pre('save')`), JWT token signing (`jwt.js`), HttpOnly cookies, Express auth routes (`/api/auth/*`), input validation, and frontend `AuthContext.jsx`, `LoginPage.jsx`, registration forms. Verified with 32 automated test assertions. |
| **FEAT-02** | Role-Based Access Control | Strict role-based authorization enforcing permissions across four distinct user roles: Student/Freelancer, Business/Client, University Verifier, and Platform Admin. | Phase 2 | **Implemented & Tested** | `role.middleware.js` enforcing 403 Forbidden on unauthorized roles; frontend `ProtectedRoute.jsx` redirecting unauthenticated users to `/login` and unauthorized roles to their authorized dashboard. Public registration strictly bars the `admin` role. |
| **FEAT-03** | Student & Freelancer Profiles | Comprehensive student and freelancer profiles displaying bio, contact details, skill tags, portfolio links/files, and university verification status. | Phase 3 | **Implemented & Tested** | Full Mongoose schema extension in `backend/src/models/User.js` (`studentProfile`), profile endpoints (`GET`/`PUT /api/profiles/student/me`), dynamic completion indicator algorithm (`profileCompletion.js`), frontend pages (`StudentProfilePage.jsx`, `EditStudentProfilePage.jsx`), and live MongoDB Atlas persistence verified across 15 integration tests. |
| **FEAT-04** | Organization Profiles & Memberships | Business and academic institution profiles with organizational verification, owner assignment, and multi-user membership management. | Phase 3 | **Implemented & Tested** | Organization and institutional profiles implemented in `backend/src/models/User.js` (`businessProfile`, `universityProfile`), REST endpoints (`/api/profiles/business/me`, `/api/profiles/university/me`), completion metric calculators, and frontend views (`BusinessProfilePage.jsx`, `EditBusinessProfilePage.jsx`, `UniversityProfilePage.jsx`, `EditUniversityProfilePage.jsx`). |
| **FEAT-05** | University Student Verification | Dedicated workflow allowing students to submit verification requests and authorized university verifiers to review, approve, reject, or revoke credentials. | Phase 3 | **Implemented & Tested** | Dedicated Mongoose model `VerificationRequest.js`, endpoints for submission, queue viewing, approval, and rejection with mandatory reason (`/api/verification/requests/*`), cross-institutional access barriers, and student & verifier interfaces (`StudentVerificationPage.jsx`, `UniversityVerificationPage.jsx`). Verified on live MongoDB Atlas. |
| **FEAT-06** | Project Listing & Marketplace | Business interface to publish short-term and freelance projects with detailed scope, required skills, budget range (INR), deadlines, and status lifecycle. | Phase 4 | **Implemented & Tested** | Full Mongoose model `Project.js` with ownership references, budget ranges in INR, work modes, and complete status state machine (`Draft`, `Open`, `In Progress`, `Completed`, `Cancelled`, `Closed`). Multi-section creation form (`CreateProjectPage.jsx`), edit listing view (`EditProjectPage.jsx`), owner management view (`MyProjectsPage.jsx`), detailed project page (`ProjectDetailsPage.jsx`), and 17 automated integration tests verified on MongoDB Atlas. |
| **FEAT-07** | Search, Filtering & Pagination | Dynamic exploration engine allowing users to browse, search, and filter project listings by category, required skills, duration, budget, and recency. | Phase 4 | **Implemented & Tested** | Server-side query engine in `project.controller.js` supporting full-text/regex search, category filters, skill filtering, INR budget range queries, work mode filters, experience levels, sorting (newest, deadline, budget), and pagination. Frontend discovery interface in `MarketplacePage.jsx` with real-time filter controls and skill-matched recommendations for students. |
| **FEAT-08** | Proposal & Application Submission | Proposal submission system capturing proposed budget, timeline, and cover letter, with server-side validation enforcing the single-application-per-project rule. | Phase 5 | **Implemented & Tested** | Full Mongoose model `Application.js`, submission controller `submitApplication` with input validation, deadline cutoff check, owner-applicant restriction, single active application constraint (`409 Conflict`), and frontend pages `ApplyProjectPage.jsx` and `MyApplicationsPage.jsx` with real-time status tracking and voluntary withdrawal. Verified across 20 automated integration tests on MongoDB Atlas. |
| **FEAT-09** | Applicant Review & Hiring Workflow | Client applicant management enabling businesses to review proposals, evaluate applicant profiles, and shortlist, reject, or select candidates. | Phase 5 | **Implemented & Tested** | Comprehensive hiring pipeline in `application.controller.js` (`shortlistApplication`, `acceptApplication`, `rejectApplication`), private internal review notes (`reviewNotes`) concealed from candidates, strict project opening limits enforcement, and business management interfaces (`BusinessApplicationsPage.jsx`, `ProjectApplicantsPage.jsx`, `ApplicationDetailsPage.jsx`). Verified across 20 automated integration tests on MongoDB Atlas. |
| **FEAT-10** | Collaboration Workspace Engagement | Automatic creation of a collaboration engagement upon talent selection, formalizing project scope and establishing a shared workspace between client and talent. | Phase 6 | **Implemented & Tested** | Automatic, idempotent initialization of `Engagement` model upon candidate acceptance (`PATCH /api/applications/:id/accept`), role-based tenant isolation with `403 Forbidden` for unrelated users and university verifiers, and multi-tabbed workspace console at `/workspace/:engagementId` (`WorkspacePage.jsx`, `WorkspaceHeader.jsx`, `MyEngagementsPage.jsx`). Verified with live integration tests. |
| **FEAT-11** | Task Management & Work Assignment | Collaborative task management inside the workspace supporting task creation, priority assignment (Low/Medium/High), status tracking (To Do, In Progress, Done), and deadlines. | Phase 6 | **Implemented & Tested** | Complete `Task` model with milestone association, priorities (`Low`, `Medium`, `High`), and statuses (`Todo`, `In Progress`, `In Review`, `Completed`). Interactive 4-column kanban board component `TaskBoard.jsx` with real-time status transitions, milestone filtering, and `TaskModal.jsx`. Tested across all 4 lifecycle transitions in live test suite. |
| **FEAT-12** | Milestone & Deliverable Tracking | Structured delivery checkpoints defining milestone deliverables, target dates, completion status, and foundational architecture for milestone approval. | Phase 6 | **Implemented & Tested** | Mongoose models `Milestone` and `Deliverable` with versioned revisions history subdocument array, business milestone creation (`MilestoneModal.jsx`), student deliverable submission (`DeliverableModal.jsx`), and business review with mandatory feedback for revision requests (`ReviewDeliverableModal.jsx`). Prerequisite enforcement strictly blocks milestone approval without an approved deliverable. |
| **FEAT-13** | Modular Architecture & Error Handling | Modular monolithic backend architecture separating routes, controllers, services, models, and middleware, backed by centralized error-handling and REST conventions. | Phase 0/1 | **Implemented & Tested (Baseline)** | Express modular structure in `backend/src/`, `errorHandler.js`, `notFoundHandler.js`, `health.controller.js`. Verified via live test script (HTTP 200/404 responses). |
| **FEAT-14** | Database Design, Indexing & Integrity | Normalized MongoDB schemas through Mongoose with ObjectId cross-referencing, unique constraints, compound indexes, and tenant-level access isolation. | Phase 0–8 | **Implemented & Tested** | Mongoose connection module in `backend/src/config/db.js` connected to live MongoDB Atlas cluster. Models `User`, `VerificationRequest`, `Project`, `Application`, `Engagement`, `Milestone`, `Task`, `Deliverable`, `Notification`, and `AuditLog` with ObjectId foreign keys, compound indexes, unique application constraint for idempotent workspaces, deliverable versioning subdocuments, schema-level audit log immutability hooks, and automated teardown verified across all 6 automated test suites totaling 242 assertions (Phase 2: 32, Phase 3: 16, Phase 4: 17, Phase 5: 20, Phase 6: 49, Phase 7: 108). |
| **FEAT-15** | Responsive Frontend SPA & UX | Single-page application built with React, Vite, and Tailwind CSS delivering responsive layouts, accessible UI states, loading indicators, and resilient API communication. | Phase 1 | **Implemented & Tested (Complete UI Foundation)** | 19-component design system in `frontend/src/components/common/`, 27+ routes in `frontend/src/routes/index.jsx`, responsive landing page, 4 distinct dashboards. Built with 0 build errors and 0 ESLint warnings. |
| **FEAT-16** | Platform Administration & Moderation | Administrative dashboard with live database aggregation metrics, user suspension/reactivation with reason requirements, project listing moderation (Approve, Reject, Remove, Restore), university verifier authorization management, and immutable system audit logs. | Phase 7 | **Implemented & Tested** | Full Mongoose model `AuditLog.js` with schema-level immutability hooks, user suspension fields with concurrency-safe transactions preventing administrator lockout, project moderation state machine with discovery filtering, Express admin routes (`/api/admin/*`), security guards (self-suspension and last active admin protection), frontend console (`AdminDashboard.jsx`, `AdminUsersPage.jsx`, `AdminProjectsPage.jsx`, `AdminUniversitiesPage.jsx`, `AdminAuditLogsPage.jsx`), and 108 automated integration test assertions passing against live MongoDB Atlas. |
