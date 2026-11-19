# TalentGrid – Academic Requirements Traceability Matrix
**Course:** CAP646 (Project Report – CA3)  
**Programme:** Master of Computer Applications (MCA)  
**Institution:** School of Computer Applications, Lovely Professional University  
**Supervisor:** Dr. Bilal Ahmed (28633), Assistant Professor  
**Student:** Ritesh Pandey (Reg. No: 12526727)  

---

## Academic Requirements Status Overview

| ID | Requirement Category | Description | Phase | Status |
|---|---|---|---|---|
| **REQ-01** | Authentication & Security | Account registration, login, secure password hashing using bcrypt, and JWT-based authentication tokens with protected routes. | Phase 1 | `Pending` |
| **REQ-02** | Role-Based Access Control | Strict role-based authorization enforcing permissions across four distinct user roles: Student/Freelancer, Business/Client, University Verifier, and Platform Admin. | Phase 1 | `Pending` |
| **REQ-03** | Student & Freelancer Profiles | Comprehensive student and freelancer profiles displaying bio, contact details, skill tags, portfolio links/files, and university verification status. | Phase 1 | `Pending` |
| **REQ-04** | Organization Profiles & Memberships | Business and academic institution profiles with organizational verification, owner assignment, and multi-user membership management. | Phase 1 | `Pending` |
| **REQ-05** | University Student Verification | Dedicated workflow allowing students to submit verification requests and authorized university verifiers to review, approve, reject, or revoke credentials. | Phase 1 | `Pending` |
| **REQ-06** | Project Listing & Marketplace | Business interface to publish short-term and freelance projects with detailed scope, required skills, budget range (INR), deadlines, and status lifecycle. | Phase 1 | `Pending` |
| **REQ-07** | Search, Filtering & Pagination | Dynamic exploration engine allowing users to browse, search, and filter project listings by category, required skills, duration, budget, and recency. | Phase 1 | `Pending` |
| **REQ-08** | Proposal & Application Submission | Proposal submission system capturing proposed budget, timeline, and cover letter, with server-side validation enforcing the single-application-per-project rule. | Phase 1 | `Pending` |
| **REQ-09** | Applicant Review & Hiring Workflow | Client applicant management enabling businesses to review proposals, evaluate applicant profiles, and shortlist, reject, or select candidates. | Phase 1 | `Pending` |
| **REQ-10** | Collaboration Workspace Engagement | Automatic creation of a collaboration engagement upon talent selection, formalizing project scope and establishing a shared workspace between client and talent. | Phase 1 | `Pending` |
| **REQ-11** | Task Management & Work Assignment | Collaborative task management inside the workspace supporting task creation, priority assignment (Low/Medium/High), status tracking (To Do, In Progress, Done), and deadlines. | Phase 1 | `Pending` |
| **REQ-12** | Milestone & Deliverable Tracking | Structured delivery checkpoints defining milestone deliverables, target dates, completion status, and foundational architecture for milestone approval. | Phase 1 | `Pending` |
| **REQ-13** | Modular Architecture & Error Handling | Modular monolithic backend architecture separating routes, controllers, services, models, and middleware, backed by centralized error-handling and REST conventions. | Phase 0/1 | `Pending` |
| **REQ-14** | Database Design, Indexing & Integrity | Normalized MongoDB schemas through Mongoose with ObjectId cross-referencing, unique constraints, compound indexes, and tenant-level access isolation. | Phase 0/1 | `Pending` |
| **REQ-15** | Responsive Frontend SPA & UX | Single-page application built with React, Vite, and Tailwind CSS delivering responsive layouts, accessible UI states, loading indicators, and resilient API communication. | Phase 0/1 | `Pending` |

---

## Detailed Requirement Specifications

### REQ-01: User Authentication & Security
- **Description:** Allow users to register accounts and log in securely.
- **Verification Criteria:**
  - Passwords are never stored in plain text (bcrypt hashing with cost factor >= 10).
  - JWT tokens issued upon successful authentication and validated via Express middleware.
  - Expired or malformed tokens are rejected with HTTP 401 Unauthorized.
- **Initial Status:** `Pending`

### REQ-02: Role-Based Access Control (RBAC)
- **Description:** Enforce access control at the server level so that routes and operations are accessible only to authorized roles (`student`, `business`, `university`, `admin`).
- **Verification Criteria:**
  - Client-side visibility alone is not used for security.
  - Server middleware `requireRole` rejects unauthorized requests with HTTP 403 Forbidden.
- **Initial Status:** `Pending`

### REQ-03: Student & Freelancer Profiles
- **Description:** Enable students and independent professionals to build and manage comprehensive public profiles.
- **Verification Criteria:**
  - Profiles contain full name, email, avatar, bio, skills array, and portfolio items.
  - Verification badge dynamically displayed when certified by a university.
- **Initial Status:** `Pending`

### REQ-04: Organization Profiles & Memberships
- **Description:** Support multi-tenant business and institutional profiles.
- **Verification Criteria:**
  - Organizations have name, type (business/university), verification status, and owner.
  - User memberships link individuals to organizations with defined roles.
- **Initial Status:** `Pending`

### REQ-05: University Student Verification
- **Description:** Provide a verification pipeline connecting students with university representatives.
- **Verification Criteria:**
  - Students can submit student ID / enrollment documents.
  - University verifiers can query pending requests from their institution and approve or reject them.
  - Audit trail stores reviewer ID, decision status, and review timestamp.
- **Initial Status:** `Pending`

### REQ-06: Project Listing & Publishing
- **Description:** Allow verified businesses to create and post short-term project listings.
- **Verification Criteria:**
  - Project schema contains title, description, required skills, project type, budget (min/max), deadline, and status (`draft`, `open`, `in_progress`, `completed`, `closed`).
  - Validation ensures valid deadlines and positive budget values.
- **Initial Status:** `Pending`

### REQ-07: Search, Filtering & Pagination
- **Description:** Fast, index-backed discovery of open project opportunities.
- **Verification Criteria:**
  - Full-text or regex search across project titles and descriptions.
  - Filters by category, skill tags, budget range, and duration.
  - Paginated API responses to support scalable browsing.
- **Initial Status:** `Pending`

### REQ-08: Proposal & Application Submission
- **Description:** Allow eligible candidates to apply for open projects.
- **Verification Criteria:**
  - Submission includes cover letter, proposed budget, and estimated timeline.
  - Backend enforces strict uniqueness: an applicant cannot submit more than one application per project.
  - Returns HTTP 409 Conflict if duplicate application attempted.
- **Initial Status:** `Pending`

### REQ-09: Applicant Review & Hiring Workflow
- **Description:** Provide clients with an applicant pipeline to evaluate proposals.
- **Verification Criteria:**
  - Business owners can view all applicants for their listings.
  - Actions supported: `shortlisted`, `rejected`, `selected`.
  - Only authorized organization members can modify application status.
- **Initial Status:** `Pending`

### REQ-10: Collaboration Workspace Engagement
- **Description:** Initialize project collaboration when an applicant is selected.
- **Verification Criteria:**
  - Selecting an applicant transitions project state and generates a `Collaboration` record.
  - Links client organization and selected student/freelancer as collaboration participants.
- **Initial Status:** `Pending`

### REQ-11: Collaborative Task Management
- **Description:** Provide project workspace tools for task coordination.
- **Verification Criteria:**
  - Tasks can be created, assigned to team members, given priorities (High/Medium/Low), and marked with statuses (To Do, In Progress, Completed).
  - Indexed by `collaborationId` for low-latency queries.
- **Initial Status:** `Pending`

### REQ-12: Milestone & Deliverable Tracking
- **Description:** Track project phases and deliverables towards completion.
- **Verification Criteria:**
  - Milestones include title, target completion date, milestone amount, and delivery state.
  - Serves as the foundation for Phase 2 escrow and payments.
- **Initial Status:** `Pending`

### REQ-13: Modular Architecture & Centralized Error Handling
- **Description:** Establish clean code separation and consistent API error responses.
- **Verification Criteria:**
  - Controller handles HTTP translation, service layer encapsulates business logic, models define schemas.
  - Centralized Express middleware intercepts errors and returns consistent JSON errors without leaking sensitive internals in production.
- **Initial Status:** `Pending`

### REQ-14: Database Design, Indexing & Data Integrity
- **Description:** Schema design with relational integrity and query optimization.
- **Verification Criteria:**
  - Mongoose models enforce schema validation and timestamps.
  - Compound indexes on frequent queries (e.g., `projects(status, createdAt)`).
  - Multi-tenant query isolation preventing cross-organization data leakage.
- **Initial Status:** `Pending`

### REQ-15: Responsive Frontend SPA & Resilient UX
- **Description:** Accessible, responsive user interface built with modern frontend tooling.
- **Verification Criteria:**
  - React + Vite + Tailwind CSS responsive across mobile, tablet, and desktop viewports.
  - Clear loading states, error boundaries, empty states, and health connectivity feedback.
- **Initial Status:** `Pending`
