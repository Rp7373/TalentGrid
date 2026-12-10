# TalentGrid – API Documentation

This document describes the REST API endpoints implemented for the **TalentGrid** platform.

**Base URL:** `http://localhost:5000` (or configured `PORT`)  
**Format:** JSON (`application/json`)  
**Authentication:** HttpOnly JWT Session Cookie or `Authorization: Bearer <token>` header.

---

## 1. System & Monitoring Endpoints

### 1.1 Root Info
- **Endpoint:** `GET /`
- **Access:** Public
- **Description:** Returns basic API service information and status.
- **Response (200 OK):**
```json
{
  "name": "TalentGrid API",
  "description": "University–Industry Freelance & Project Collaboration Marketplace API",
  "status": "online",
  "healthCheck": "/api/health"
}
```

### 1.2 System Health Check
- **Endpoint:** `GET /api/health`
- **Access:** Public
- **Description:** Returns server uptime, environment, and database connection state (`disconnected`, `connected`, `connecting`).
- **Response (200 OK - when disconnected):**
```json
{
  "status": "ok",
  "message": "TalentGrid API server is running smoothly",
  "timestamp": "2026-11-20T01:25:00.000Z",
  "uptime": "142s",
  "environment": "development",
  "database": "disconnected",
  "version": "1.0.0"
}
```

---

## 2. Authentication & Authorization Endpoints

### 2.1 Student Registration
- **Endpoint:** `POST /api/auth/register/student`
- **Access:** Public
- **Description:** Registers a new Student/Freelancer account with `student` role. Note: Registration creates the account but does NOT authenticate or issue an auth cookie. The user must sign in separately.
- **Request Body:**
```json
{
  "fullName": "Ananya Patel",
  "email": "ananya@lpu.in",
  "password": "Password123!",
  "university": "Lovely Professional University",
  "registrationNumber": "12501923"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Student account registered successfully. Please sign in with your credentials.",
  "user": {
    "_id": "673cf2b4...",
    "name": "Ananya Patel",
    "email": "ananya@lpu.in",
    "role": "student",
    "status": "active",
    "studentProfile": {
      "university": "Lovely Professional University",
      "registrationNumber": "12501923",
      "isVerified": false
    },
    "createdAt": "2026-11-20T01:25:00.000Z",
    "updatedAt": "2026-11-20T01:25:00.000Z"
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: Validation failure (missing fields or password < 6 characters).
  - `409 Conflict`: Email already registered.

### 2.2 Business Registration
- **Endpoint:** `POST /api/auth/register/business`
- **Access:** Public
- **Description:** Registers an organization client account with `business` role. Does not issue an auth cookie.
- **Request Body:**
```json
{
  "companyName": "InnovateTech Solutions Pvt. Ltd.",
  "contactPerson": "Vikram Sharma",
  "workEmail": "vikram@innovatetech.in",
  "website": "https://innovatetech.in",
  "password": "Password123!"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "Business account registered successfully. Please sign in with your credentials.",
  "user": {
    "_id": "673cf2b5...",
    "name": "Vikram Sharma",
    "email": "vikram@innovatetech.in",
    "role": "business",
    "status": "active",
    "businessProfile": {
      "companyName": "InnovateTech Solutions Pvt. Ltd.",
      "contactPerson": "Vikram Sharma",
      "website": "https://innovatetech.in",
      "isVerified": false
    }
  }
}
```

### 2.3 University Verifier Registration
- **Endpoint:** `POST /api/auth/register/university`
- **Access:** Public
- **Description:** Registers an institutional verification officer with `university` role. Does not issue an auth cookie.
- **Request Body:**
```json
{
  "institutionName": "Lovely Professional University",
  "department": "School of Computer Applications",
  "facultyName": "Dr. Bilal Ahmed",
  "institutionalEmail": "faculty@lpu.co.in",
  "password": "Password123!"
}
```
- **Response (201 Created):**
```json
{
  "success": true,
  "message": "University verifier account registered successfully. Please sign in with your credentials.",
  "user": {
    "_id": "673cf2b6...",
    "name": "Dr. Bilal Ahmed",
    "email": "faculty@lpu.co.in",
    "role": "university",
    "status": "active",
    "universityProfile": {
      "institutionName": "Lovely Professional University",
      "department": "School of Computer Applications",
      "facultyName": "Dr. Bilal Ahmed",
      "isAuthorized": false
    }
  }
}
```

### 2.4 User Login
- **Endpoint:** `POST /api/auth/login`
- **Access:** Public
- **Description:** Authenticates user credentials, generates a 15-minute access JWT and a 7-day rotating refresh JWT (stored hashed in MongoDB), and sets both as HttpOnly cookies.
- **Request Body:**
```json
{
  "email": "ananya@lpu.in",
  "password": "Password123!"
}
```
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful.",
  "user": {
    "_id": "673cf2b4...",
    "name": "Ananya Patel",
    "email": "ananya@lpu.in",
    "role": "student",
    "status": "active"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```
- **Headers Set:**
  - `Set-Cookie: token=<access_jwt>; Path=/; Max-Age=900; HttpOnly; SameSite=Lax`
  - `Set-Cookie: refreshToken=<refresh_jwt>; Path=/api/auth; Max-Age=604800; HttpOnly; SameSite=Lax`

### 2.5 Refresh Access Token (Token Rotation)
- **Endpoint:** `POST /api/auth/refresh`
- **Access:** Public (requires valid `refreshToken` HttpOnly cookie)
- **Description:** Validates the refresh JWT signature and SHA-256 hash against MongoDB, atomically revokes the presented refresh token, verifies the user remains `active`, and issues a rotated access + refresh token pair within the same `familyId`. If a previously revoked refresh token is presented (reuse detected), the entire token family is revoked and cookies are cleared.
- **Headers:** `Cookie: refreshToken=<refresh_jwt>`
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Token refreshed successfully.",
  "user": {
    "_id": "673cf2b4...",
    "name": "Ananya Patel",
    "email": "ananya@lpu.in",
    "role": "student",
    "status": "active"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```
- **Error Responses:**
  - `401 Unauthorized`: Missing, expired, tampered, unknown, or reused refresh token.
  - `403 Forbidden`: Associated account is suspended or inactive (all active tokens revoked).

### 2.6 Current Authenticated User (Session Verification)
- **Endpoint:** `GET /api/auth/me`
- **Access:** Protected (Any authenticated user)
- **Description:** Retrieves the authenticated user profile for session hydration.
- **Headers:** `Cookie: token=<jwt>` OR `Authorization: Bearer <jwt>`
- **Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "_id": "673cf2b4...",
    "name": "Ananya Patel",
    "email": "ananya@lpu.in",
    "role": "student",
    "status": "active",
    "studentProfile": {
      "university": "Lovely Professional University",
      "registrationNumber": "12501923",
      "isVerified": false
    }
  }
}
```
- **Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Authentication required. No token provided."
}
```

### 2.7 User Logout
- **Endpoint:** `POST /api/auth/logout`
- **Access:** Public / Protected
- **Description:** Revokes the active refresh token in MongoDB (if present) and clears both `token` (`/`) and `refreshToken` (`/api/auth`) HttpOnly cookies using matching cookie flags.
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```
- **Headers Set:**
  - `Set-Cookie: token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly`
  - `Set-Cookie: refreshToken=; Path=/api/auth; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly`

---

## 3. Administrative Provisioning
The platform administrator role (`admin`) is **not publicly registrable** through any API endpoint. Attempts to post to `/api/auth/register/admin` return `404 Not Found`.

Admins are securely provisioned via the backend utility:
```bash
ADMIN_EMAIL=admin@talentgrid.local ADMIN_PASSWORD=StrongPassword123! npm run seed:admin
```

---

## 4. Profile Management Endpoints (`/api/profiles`)

All profile endpoints require active authentication and apply strict role-based access control.

### 4.1 Student Profile Retrieval
- **Endpoint:** `GET /api/profiles/student/me`
- **Access:** Private (`student` only)
- **Response (200 OK):**
```json
{
  "success": true,
  "user": {
    "_id": "673cf2b4...",
    "name": "Rohan Sharma",
    "email": "rohan@lpu.in",
    "role": "student",
    "studentProfile": {
      "university": "Lovely Professional University",
      "department": "Computer Science & Engineering",
      "programme": "B.Tech CSE",
      "registrationNumber": "12519920",
      "skills": ["React", "Node.js", "MongoDB"],
      "bio": "Passionate full-stack developer.",
      "isVerified": true,
      "verificationStatus": "Approved"
    }
  },
  "completion": {
    "percentage": 100,
    "missingFields": []
  }
}
```

### 4.2 Student Profile Update
- **Endpoint:** `PUT /api/profiles/student/me`
- **Access:** Private (`student` only)
- **Request Body:**
```json
{
  "name": "Rohan Sharma",
  "university": "Lovely Professional University",
  "department": "Computer Science & Engineering",
  "programme": "B.Tech CSE",
  "graduationYear": 2026,
  "skills": ["React", "Node.js", "MongoDB", "Express", "Tailwind CSS"],
  "bio": "Full-stack developer focused on university collaborations.",
  "githubUrl": "https://github.com/rohan-sharma",
  "linkedinUrl": "https://linkedin.com/in/rohan-sharma"
}
```
- **Response (200 OK):** Returns updated user object and recomputed completion score.

### 4.3 Business Organization Profile
- **Endpoint:** `GET /api/profiles/business/me` & `PUT /api/profiles/business/me`
- **Access:** Private (`business` only)
- **Update Payload:** `companyName`, `industry`, `companySize`, `website`, `description`, `location`, `name` (contact person).

### 4.4 University Institutional Profile
- **Endpoint:** `GET /api/profiles/university/me` & `PUT /api/profiles/university/me`
- **Access:** Private (`university` only)
- **Response:** Returns institution profile, completion percentage, and count of pending student verification requests.

---

## 5. University Verification Workflow Endpoints (`/api/verification`)

### 5.1 List Authorized Universities
- **Endpoint:** `GET /api/verification/universities`
- **Access:** Private (Any authenticated user)
- **Description:** Returns the active list of university accounts that have been administratively authorized to verify student credentials.
- **Response (200 OK):**
```json
{
  "success": true,
  "count": 1,
  "universities": [
    {
      "_id": "673da0e8e8a9d9ea7fc24240",
      "institutionName": "Lovely Professional University",
      "institutionCode": "LPU001",
      "location": "Phagwara, Punjab",
      "department": "School of Computer Applications"
    }
  ]
}
```

### 5.2 Submit Verification Request
- **Endpoint:** `POST /api/verification/requests`
- **Access:** Private (`student` only)
- **Request Body:**
```json
{
  "universityId": "673da0e8e8a9d9ea7fc24240",
  "institutionName": "Lovely Professional University",
  "registrationNumber": "12519920",
  "programme": "B.Tech CSE",
  "department": "School of Computer Science",
  "admissionYear": 2022,
  "graduationYear": 2026
}
```
- **Response (201 Created):** Creates verification request permanently anchored to `targetUniversity._id` with status `"Pending"`.
- **Constraint:**
  - Returns `400 Bad Request` if the target institution is unauthorized or does not exist.
  - Returns `409 Conflict` if the student already has an active pending request or is already verified.

### 5.3 Student Verification Requests History
- **Endpoint:** `GET /api/verification/requests/me`
- **Access:** Private (`student` only)
- **Description:** Returns all historical requests submitted by the student, along with approval dates and rejection reasons.

### 5.4 University Pending Queue
- **Endpoint:** `GET /api/verification/requests/pending`
- **Access:** Private (`university` only with `universityProfile.isAuthorized: true`)
- **Description:** Returns pending verification requests scoped strictly by stable database ObjectId (`university: req.user._id`).
- **Security:** Returns `403 Forbidden` if the university account has not yet received administrative authorization.

### 5.5 University Request Decision: Approve
- **Endpoint:** `PATCH /api/verification/requests/:id/approve`
- **Access:** Private (Assigned `university` only with `isAuthorized: true`)
- **Security:**
  - Returns `403 Forbidden` if the verifier account is not authorized.
  - Returns `403 Forbidden` if the request belongs to another university (`request.university !== req.user._id`).
  - Returns `400 Bad Request` if the request is already approved or rejected.
- **Effect:** Sets request status to `"Approved"` and updates student user profile `isVerified = true` and `verificationStatus = "Approved"`.

### 5.6 University Request Decision: Reject
- **Endpoint:** `PATCH /api/verification/requests/:id/reject`
- **Access:** Private (Assigned `university` only with `isAuthorized: true`)
- **Request Body:**
```json
{
  "reason": "Registration number does not match current enrollment records for the 2022 cohort."
}
```
- **Validation:** `reason` is mandatory (min 5 characters, max 500 characters).
- **Security:**
  - Returns `403 Forbidden` if the verifier account is not authorized.
  - Returns `403 Forbidden` if the request belongs to another university (`request.university !== req.user._id`).
  - Returns `400 Bad Request` if the request is already approved or rejected.
- **Effect:** Sets request status to `"Rejected"`, stores rejection reason, and updates student profile with feedback.


---

## 6. Project Marketplace Endpoints

### 6.1 Browse Marketplace Projects
- **Endpoint:** `GET /api/projects`
- **Access:** Public
- **Description:** Returns a paginated catalog of active project listings. Only projects with `status: 'Open'` and `applicationDeadline >= now` are returned.
- **Query Parameters:**
  - `search` (optional): Case-insensitive keyword search against `title`, `summary`, and `description`.
  - `category` (optional): Filter by exact project category (e.g., `Web Development`, `Mobile Development`).
  - `workMode` (optional): Filter by work mode (`Remote`, `Hybrid`, `On-site`).
  - `experienceLevel` (optional): Filter by experience (`Entry-Level`, `Intermediate`, `Expert`, `All Levels`).
  - `skill` (optional): Filter by required skill tag (case-insensitive substring/regex).
  - `minBudget` (optional): Filter projects with compensation ceiling above or equal to this threshold.
  - `maxBudget` (optional): Filter projects with compensation base below or equal to this threshold.
  - `sort` (optional): Sorting order (`newest` [default], `deadline`, `budget-high`, `budget-low`).
  - `page` (optional): Page number (default: 1).
  - `limit` (optional): Items per page (default: 10, max: 50).
- **Response (200 OK):**
```json
{
  "success": true,
  "count": 1,
  "total": 1,
  "page": 1,
  "totalPages": 1,
  "hasPrev": false,
  "hasNext": false,
  "data": [
    {
      "_id": "673e4b...",
      "title": "Full-Stack React & Node Portal",
      "summary": "Build a responsive web application for student collaboration.",
      "description": "Comprehensive project description covering deliverables and tech stack...",
      "category": "Web Development",
      "skills": ["React", "Node.js", "MongoDB", "Tailwind CSS"],
      "owner": {
        "_id": "673e4a...",
        "name": "Acme Innovations",
        "email": "contact@acme.com"
      },
      "companyName": "Acme Innovations",
      "budgetType": "Fixed",
      "minBudget": 25000,
      "maxBudget": 35000,
      "currency": "INR",
      "duration": "1 - 3 Months",
      "applicationDeadline": "2026-12-31T23:59:59.000Z",
      "openings": 2,
      "workMode": "Remote",
      "experienceLevel": "Intermediate",
      "deliverables": ["REST API", "Responsive SPA"],
      "requirements": ["Proficient with JavaScript", "Git workflow"],
      "status": "Open",
      "applicantsCount": 0,
      "publishedAt": "2026-11-20T02:00:00.000Z",
      "createdAt": "2026-11-20T02:00:00.000Z"
    }
  ]
}
```

### 6.2 Get Marketplace Categories
- **Endpoint:** `GET /api/projects/categories`
- **Access:** Public
- **Description:** Returns the complete list of 8 supported categories along with real-time count of active open projects in each category.
- **Response (200 OK):**
```json
{
  "success": true,
  "data": [
    { "name": "Web Development", "count": 4 },
    { "name": "Mobile Development", "count": 2 },
    { "name": "AI & Machine Learning", "count": 3 },
    { "name": "UI/UX & Design", "count": 1 },
    { "name": "Data Science & Analytics", "count": 0 },
    { "name": "Cloud & DevOps", "count": 0 },
    { "name": "Cybersecurity", "count": 0 },
    { "name": "Other", "count": 0 }
  ]
}
```

### 6.3 Get Aggregated Marketplace Skills
- **Endpoint:** `GET /api/projects/skills`
- **Access:** Public
- **Description:** Returns distinct skill tags currently required by open marketplace projects, sorted alphabetically for autocomplete and quick filtering.
- **Response (200 OK):**
```json
{
  "success": true,
  "data": ["Docker", "Express", "Figma", "MongoDB", "Node.js", "Python", "React", "Tailwind CSS"]
}
```

### 6.4 Get Recommended Projects
- **Endpoint:** `GET /api/projects/recommended`
- **Access:** Private (`student` only)
- **Description:** Returns up to 6 open project listings whose required skill tags match skills listed in the authenticated student's profile.
- **Response (200 OK):**
```json
{
  "success": true,
  "count": 2,
  "data": [ ... ]
}
```

### 6.5 Get Project Details by ID
- **Endpoint:** `GET /api/projects/:id`
- **Access:** Public for `status: 'Open'`; Private (Owner business only) for `Draft`, `Closed`, or `Cancelled`.
- **Description:** Retrieves complete project listing including owner contact person, industry, company description, deliverables, and requirements.
- **Security:**
  - Non-owners querying non-open projects receive `404 Not Found` (`"Project not found or is no longer publicly visible"`).
  - Invalid ObjectIds return `400 Bad Request`.
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "673e4b...",
    "title": "Full-Stack React & Node Portal",
    "summary": "Build a responsive web application...",
    "description": "Detailed multi-paragraph project description...",
    "category": "Web Development",
    "skills": ["React", "Node.js", "MongoDB"],
    "owner": {
      "_id": "673e4a...",
      "name": "Acme Innovations",
      "email": "contact@acme.com",
      "businessProfile": {
        "companyName": "Acme Innovations",
        "industry": "Software Services",
        "location": "Bengaluru",
        "website": "https://acme.example.com"
      }
    },
    "companyName": "Acme Innovations",
    "budgetType": "Fixed",
    "minBudget": 25000,
    "maxBudget": 35000,
    "currency": "INR",
    "duration": "1 - 3 Months",
    "applicationDeadline": "2026-12-31T23:59:59.000Z",
    "openings": 2,
    "workMode": "Remote",
    "experienceLevel": "Intermediate",
    "deliverables": ["REST API", "Responsive SPA"],
    "requirements": ["Proficient with JavaScript", "Git workflow"],
    "status": "Open",
    "applicantsCount": 0,
    "publishedAt": "2026-11-20T02:00:00.000Z"
  }
}
```

### 6.6 Create Project Listing
- **Endpoint:** `POST /api/projects`
- **Access:** Private (`business` role only)
- **Description:** Creates a new project listing owned by the authenticated business user (`req.user._id`). Can be saved as a draft (`status: "Draft"`) or published directly (`status: "Open"`).
- **Request Body:**
```json
{
  "title": "Next.js Mobile-Friendly SaaS Dashboard",
  "summary": "Design and build an interactive analytics dashboard for our B2B customers.",
  "description": "We need an experienced developer to create a responsive, production-ready dashboard using Next.js and Tailwind...",
  "category": "Web Development",
  "skills": ["Next.js", "TypeScript", "Tailwind CSS"],
  "companyName": "Acme Innovations",
  "budgetType": "Range",
  "minBudget": 30000,
  "maxBudget": 45000,
  "currency": "INR",
  "duration": "1 - 3 Months",
  "applicationDeadline": "2026-12-15T23:59:59.000Z",
  "openings": 1,
  "workMode": "Remote",
  "experienceLevel": "Intermediate",
  "deliverables": ["Dashboard UI", "API integration", "Documentation"],
  "requirements": ["Strong TypeScript skills", "Portfolio with Next.js projects"],
  "status": "Draft"
}
```
- **Validation Rules:**
  - `title`: 5 to 120 characters.
  - `summary`: 20 to 300 characters.
  - `description`: 50 to 5000 characters.
  - `category`: Must be one of the 8 supported categories.
  - `budgetType`: `Fixed`, `Hourly`, `Range`, or `Stipend`.
  - `maxBudget`: Must be greater than or equal to `minBudget`.
  - `applicationDeadline`: Must be a valid date in the future.
  - `workMode`: `Remote`, `Hybrid`, or `On-site`.
  - `experienceLevel`: `Entry-Level`, `Intermediate`, `Expert`, or `All Levels`.
- **Response (201 Created):** Returns created project document with `owner: req.user._id`.

### 6.7 Get Business's Own Projects
- **Endpoint:** `GET /api/projects/my-projects`
- **Access:** Private (`business` role only)
- **Description:** Returns all projects created by the authenticated business user, categorized by status breakdown (`total`, `open`, `draft`, `closed`).
- **Query Parameters:**
  - `status` (optional): Filter by specific status (`Draft`, `Open`, `Closed`, `Cancelled`).
  - `page` (optional): Page number (default: 1).
  - `limit` (optional): Limit per page (default: 20).
- **Response (200 OK):**
```json
{
  "success": true,
  "counts": {
    "total": 4,
    "open": 2,
    "draft": 1,
    "closed": 1
  },
  "total": 4,
  "page": 1,
  "totalPages": 1,
  "data": [ ... ]
}
```

### 6.8 Update Project Listing
- **Endpoint:** `PUT /api/projects/:id`
- **Access:** Private (`business` role only, owner verification required)
- **Description:** Updates the specification, timeline, requirements, or budget of an existing project listing.
- **Security:**
  - Returns `403 Forbidden` if `req.user._id` does not match `project.owner`.
  - Returns `400 Bad Request` if attempting to modify a project in `Closed` or `Cancelled` terminal state.
- **Response (200 OK):** Returns updated project document.

### 6.9 Publish Project Listing
- **Endpoint:** `PATCH /api/projects/:id/publish`
- **Access:** Private (`business` role only, owner verification required)
- **Description:** Transitions project status from `Draft` to `Open` and sets `publishedAt` to the current timestamp. Validates that `applicationDeadline` is still in the future before publishing.
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Project published to marketplace successfully",
  "data": { ... }
}
```

### 6.10 Unpublish Project Listing
- **Endpoint:** `PATCH /api/projects/:id/unpublish`
- **Access:** Private (`business` role only, owner verification required)
- **Description:** Transitions project status from `Open` back to `Draft`, immediately removing it from public marketplace discovery.
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Project unpublished and moved to drafts",
  "data": { ... }
}
```

### 6.11 Close Project Listing
- **Endpoint:** `PATCH /api/projects/:id/close`
- **Access:** Private (`business` role only, owner verification required)
- **Description:** Closes an open project listing, marking it as completed or no longer accepting submissions. Sets `closedAt` timestamp.
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Project marked as closed",
  "data": { ... }
}
```

### 6.12 Cancel Project Listing
- **Endpoint:** `PATCH /api/projects/:id/cancel`
- **Access:** Private (`business` role only, owner verification required)
- **Description:** Cancels a project listing. Requires an audit reason in the request body. Sets `cancelledAt` timestamp.
- **Request Body:**
```json
{
  "reason": "Internal restructuring of department priorities."
}
```
- **Validation:** `reason` is required (minimum 5 characters).
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Project cancelled successfully",
  "data": { ... }
}
```


---

## 7. Application & Proposal Management Endpoints

### 7.1 Submit Project Proposal
- **Endpoint:** `POST /api/applications`
- **Access:** Private (`student` role only)
- **Description:** Submits a formal project proposal and bid for an active marketplace project.
- **Request Body:**
```json
{
  "projectId": "673e4b789123456789abcdef",
  "proposedBudget": 28000,
  "estimatedDuration": "3 Weeks",
  "coverLetter": "I have built multiple production React and Node applications and can deliver this within 3 weeks with full test coverage.",
  "relevantLinks": "https://github.com/student/portfolio"
}
```
- **Validation Rules & Business Logic:**
  - `projectId`: Must be a valid MongoDB ObjectId pointing to an existing project.
  - Project must have `status: "Open"` (`400 Bad Request` if Closed or Cancelled).
  - Current date must not exceed `project.applicationDeadline` (`400 Bad Request` if expired).
  - Student cannot apply to their own project listing (`400 Bad Request`).
  - Student cannot have an active application in `['Pending', 'Shortlisted', 'Accepted']` for this project (`409 Conflict`).
  - `coverLetter`: Required, between 20 and 3000 characters.
  - `proposedBudget`: Numeric value, cannot be negative.
  - `estimatedDuration`: Required string (2 to 100 characters).
- **Response (201 Created):** Returns created application document with `status: "Pending"`.

### 7.2 Get Student's Submitted Applications
- **Endpoint:** `GET /api/applications/my-applications`
- **Access:** Private (`student` role only)
- **Description:** Returns the authenticated student's submitted applications with live status breakdown and populated project/organization details.
- **Query Parameters:**
  - `status` (optional): Filter by `Pending`, `Shortlisted`, `Accepted`, `Rejected`, or `Withdrawn`.
  - `page` (optional): Page number (default: 1).
  - `limit` (optional): Limit per page (default: 10, max: 50).
- **Security:** Private employer notes (`reviewNotes`) are strictly excluded from the query response.
- **Response (200 OK):**
```json
{
  "success": true,
  "counts": {
    "total": 3,
    "pending": 1,
    "shortlisted": 1,
    "accepted": 1,
    "rejected": 0,
    "withdrawn": 0
  },
  "count": 3,
  "total": 3,
  "page": 1,
  "totalPages": 1,
  "hasPrev": false,
  "hasNext": false,
  "data": [
    {
      "_id": "673f12...",
      "student": "673cf2...",
      "project": {
        "_id": "673e4b...",
        "title": "Full-Stack React & Node Portal",
        "category": "Web Development",
        "budgetType": "Fixed",
        "minBudget": 25000,
        "maxBudget": 35000,
        "currency": "INR",
        "duration": "1 - 3 Months",
        "status": "Open",
        "companyName": "Acme Innovations"
      },
      "business": {
        "_id": "673e4a...",
        "name": "Acme Innovations",
        "email": "contact@acme.com",
        "businessProfile": {
          "companyName": "Acme Innovations",
          "industry": "Software Services",
          "location": "Bengaluru"
        }
      },
      "coverLetter": "Detailed technical approach...",
      "proposedBudget": 28000,
      "estimatedDuration": "3 Weeks",
      "relevantLinks": "https://github.com/...",
      "status": "Shortlisted",
      "submittedAt": "2026-11-20T03:00:00.000Z",
      "createdAt": "2026-11-20T03:00:00.000Z"
    }
  ]
}
```

### 7.3 Get Detailed Application Record
- **Endpoint:** `GET /api/applications/:id`
- **Access:** Private (Applicant Student or Project Business Owner only)
- **Description:** Retrieves complete application record including candidate academic information and project overview.
- **Security:**
  - Non-owners receive `403 Forbidden` (`"Forbidden: You are not authorized to view this application"`).
  - When the student views the record, `reviewNotes` is dynamically omitted.
  - When the business owner views the record, `reviewNotes` and student verified profile attributes are included.
- **Response (200 OK):** Returns populated application document.

### 7.4 Withdraw Application
- **Endpoint:** `PATCH /api/applications/:id/withdraw`
- **Access:** Private (Applicant Student only)
- **Description:** Voluntarily withdraws an eligible application.
- **Security & Business Rules:**
  - Must be owned by the authenticated student (`403 Forbidden` otherwise).
  - Can only withdraw applications with status `Pending` or `Shortlisted`.
  - Applications in terminal states (`Accepted` or `Rejected`) cannot be withdrawn (`400 Bad Request`).
  - Already withdrawn applications return `400 Bad Request`.
- **Response (200 OK):** Returns updated application with `status: "Withdrawn"`.

### 7.5 Get Business Received Applications
- **Endpoint:** `GET /api/applications/business`
- **Access:** Private (`business` role only)
- **Description:** Returns all candidate proposals received across all projects created by the authenticated business user, with status counts.
- **Query Parameters:**
  - `projectId` (optional): Filter applications for a single specific project.
  - `status` (optional): Filter by `Pending`, `Shortlisted`, `Accepted`, `Rejected`, or `Withdrawn`.
  - `page` (optional): Page number (default: 1).
  - `limit` (optional): Items per page (default: 20).
- **Response (200 OK):**
```json
{
  "success": true,
  "counts": {
    "total": 5,
    "pending": 2,
    "shortlisted": 1,
    "accepted": 2,
    "rejected": 0
  },
  "count": 5,
  "total": 5,
  "page": 1,
  "totalPages": 1,
  "data": [ ... ]
}
```

### 7.6 Get Applicants for a Specific Project
- **Endpoint:** `GET /api/applications/project/:projectId`
- **Access:** Private (`business` role only, owner verification required)
- **Description:** Returns candidate proposals submitted to a specific project along with live capacity metrics (`openings`, `acceptedCount`, `openingsRemaining`).
- **Security:** Returns `403 Forbidden` if `project.owner !== req.user._id`.
- **Response (200 OK):**
```json
{
  "success": true,
  "project": {
    "_id": "673e4b...",
    "title": "Full-Stack React & Node Portal",
    "openings": 2,
    "acceptedCount": 1,
    "openingsRemaining": 1,
    "status": "Open"
  },
  "count": 3,
  "data": [ ... ]
}
```

### 7.7 Shortlist Candidate Application
- **Endpoint:** `PATCH /api/applications/:id/shortlist`
- **Access:** Private (`business` role only, owner verification required)
- **Description:** Transitions an application from `Pending` to `Shortlisted`. Accepts optional internal `reviewNotes`.
- **Validation:** Only applications in `Pending` status can be shortlisted (`400 Bad Request` if already Accepted, Rejected, Withdrawn, or Shortlisted).
- **Response (200 OK):** Returns updated application with `status: "Shortlisted"` and `reviewedAt` timestamp.

### 7.8 Accept Candidate Application
- **Endpoint:** `PATCH /api/applications/:id/accept`
- **Access:** Private (`business` role only, owner verification required)
- **Description:** Accepts candidate proposal and reserves one project opening seat.
- **Validation & Capacity Guardrails:**
  - Only `Pending` or `Shortlisted` applications can be accepted.
  - Rejects attempts to accept rejected or withdrawn applications (`400 Bad Request`).
  - Rejects attempts to accept candidates if project status is `Closed` or `Cancelled` (`400 Bad Request`).
  - **Opening Limit Enforcement:** Counts existing accepted applications for the project. If `acceptedCount >= project.openings`, returns `400 Bad Request` (`"Cannot accept application: Project has already filled all available openings"`).
- **Response (200 OK):** Returns updated application with `status: "Accepted"` and `decidedAt` timestamp.

### 7.9 Reject Candidate Application
- **Endpoint:** `PATCH /api/applications/:id/reject`
- **Access:** Private (`business` role only, owner verification required)
- **Description:** Rejects candidate proposal. Accepts optional candidate-facing feedback `reason` and private internal `reviewNotes`.
- **Validation:** Only `Pending` or `Shortlisted` applications can be rejected (`400 Bad Request` if already accepted, rejected, or withdrawn).
- **Response (200 OK):** Returns updated application with `status: "Rejected"` and `decisionReason`.

### 7.10 Update Internal Review Notes
- **Endpoint:** `PATCH /api/applications/:id/notes`
- **Access:** Private (`business` role only, owner verification required)
- **Description:** Updates employer's private evaluation notes without altering application status.
- **Request Body:**
```json
{
  "reviewNotes": "Candidate demonstrated strong understanding of MongoDB indexing; awaiting final interview."
}
```
- **Response (200 OK):** Returns updated application document.


---

## 8. Collaboration & Engagement Workspace Endpoints (Phase 6)

### 8.1 Get User Project Engagements
- **Endpoint:** `GET /api/engagements`
- **Access:** Private (`student` or `business`)
- **Query Parameters:** `status` (`Active`, `On Hold`, `Completed`, `Cancelled`), `page`, `limit`
- **Description:** Returns paginated engagements for the authenticated user with status breakdown counts.
- **Response (200 OK):**
```json
{
  "success": true,
  "counts": {
    "total": 3,
    "active": 2,
    "completed": 1,
    "onHold": 0
  },
  "count": 3,
  "data": [
    {
      "_id": "6aff78e53cc580820df26f15",
      "title": "E-Commerce Microfrontend Architecture",
      "status": "Active",
      "completionPercentage": 50,
      "agreedBudget": 20000,
      "student": { "name": "Student Collab", "email": "student@lpu.in" },
      "business": { "name": "Client Business", "businessProfile": { "companyName": "Apex Software Labs" } }
    }
  ]
}
```

### 8.2 Get Engagement Workspace Details by ID
- **Endpoint:** `GET /api/engagements/:id`
- **Access:** Private (Authorized engagement participants or `admin`)
- **Security:** Returns `403 Forbidden` if user is neither the assigned student nor employer business.
- **Description:** Retrieves complete workspace details, dynamically recalculating completion percentage based on approved milestones.
- **Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "6aff78e53cc580820df26f15",
    "title": "E-Commerce Microfrontend Architecture",
    "description": "Comprehensive React & Node.js frontend workspace implementation.",
    "status": "Active",
    "completionPercentage": 50,
    "agreedBudget": 20000,
    "startDate": "2026-11-20T03:55:00.000Z",
    "expectedCompletionDate": "2026-12-20T03:55:00.000Z"
  },
  "metrics": {
    "milestonesTotal": 2,
    "milestonesApproved": 1,
    "tasksTotal": 4,
    "tasksCompleted": 3,
    "pendingDeliverables": 0,
    "completionPercentage": 50
  }
}
```

### 8.3 Update Engagement Lifecycle Status
- **Endpoint:** `PATCH /api/engagements/:id/status`
- **Access:** Private (`business` role only)
- **Description:** Changes lifecycle status (`Active`, `On Hold`, `Completed`, `Cancelled`).
- **Validation:** Marking an engagement as `Completed` enforces that all configured milestones have been approved; returns `400 Bad Request` if unapproved milestones or deliverables remain.
- **Response (200 OK):** Returns updated engagement with `status: "Completed"` and `completedAt` timestamp.

### 8.4 Create Milestone
- **Endpoint:** `POST /api/milestones`
- **Access:** Private (`business` role only)
- **Request Body:**
```json
{
  "engagementId": "6aff78e53cc580820df26f15",
  "title": "Sprint 1: UI Foundation & Layout",
  "description": "Complete high-fidelity responsive header, sidebar, and dashboard grid.",
  "sequenceNumber": 1,
  "dueDate": "2026-11-27T00:00:00.000Z"
}
```
- **Response (201 Created):** Returns created milestone document with `status: "Not Started"`. Emits in-app notification to student contractor.

### 8.5 Get Milestones by Engagement
- **Endpoint:** `GET /api/milestones/engagement/:engagementId`
- **Access:** Private (Workspace participants only)
- **Description:** Returns all milestones for the engagement sorted by `sequenceNumber` ascending.

### 8.6 Update Milestone Status
- **Endpoint:** `PATCH /api/milestones/:id/status`
- **Access:** Private (`business` role only)
- **Description:** Updates milestone status.
- **Prerequisite Validation:** Marking a milestone as `Approved` requires a matching approved deliverable (`Deliverable.findOne({ milestone, status: 'Approved' })`). Returns `400 Bad Request` if attempted prematurely.

### 8.7 Create Sprint Task
- **Endpoint:** `POST /api/tasks`
- **Access:** Private (`business` role only)
- **Request Body:**
```json
{
  "engagementId": "6aff78e53cc580820df26f15",
  "milestoneId": "6aff78f6969251a4d3f0ea99",
  "title": "Develop Responsive Navigation Drawer",
  "description": "Implement accessible Tailwind CSS drawer with mobile toggle support.",
  "priority": "High",
  "dueDate": "2026-11-24T00:00:00.000Z"
}
```
- **Response (201 Created):** Returns task document with `status: "Todo"`.

### 8.8 Get Tasks by Engagement
- **Endpoint:** `GET /api/tasks/engagement/:engagementId`
- **Access:** Private (Workspace participants only)
- **Query Parameters:** `status`, `priority`, `milestoneId`
- **Response (200 OK):** Returns task array along with aggregated counts for each 4-column kanban status (`todo`, `inProgress`, `inReview`, `completed`).

### 8.9 Update Task Progress Status
- **Endpoint:** `PATCH /api/tasks/:id/status`
- **Access:** Private (Workspace participants: Student contractor or Business client)
- **Request Body:** `{ "status": "In Progress" }` (`Todo`, `In Progress`, `In Review`, `Completed`)
- **Response (200 OK):** Returns updated task document.

### 8.10 Submit Initial Milestone Deliverable
- **Endpoint:** `POST /api/deliverables`
- **Access:** Private (`student` role only, assigned contractor)
- **Request Body:**
```json
{
  "engagementId": "6aff78e53cc580820df26f15",
  "milestoneId": "6aff78f6969251a4d3f0ea99",
  "title": "Frontend Component Library v1",
  "description": "Complete UI component implementation with documentation.",
  "submissionUrl": "https://github.com/talentgrid/ecommerce-frontend/tree/v1.0.0"
}
```
- **Response (201 Created):** Returns deliverable with `version: 1`, `status: "Submitted"`. Automatically updates milestone status to `Submitted` and notifies business employer.

### 8.11 Review Milestone Deliverable
- **Endpoint:** `PATCH /api/deliverables/:id/review`
- **Access:** Private (`business` role only, employer client)
- **Request Body:**
```json
{
  "status": "Approved",
  "feedback": "Contrast issues resolved. Excellent work!"
}
```
- **Validation:**
  - Status must be `Approved` or `Revision Requested`.
  - Student self-approval rejected with `403 Forbidden`.
  - If `Revision Requested`, feedback is mandatory.
  - Upon approval, the linked milestone is automatically updated to `status: "Approved"` with `approvedAt` timestamp.
- **Response (200 OK):** Returns updated deliverable and notifies student contractor.

### 8.12 Submit Deliverable Revision
- **Endpoint:** `POST /api/deliverables/:id/revisions`
- **Access:** Private (`student` role only)
- **Request Body:**
```json
{
  "submissionUrl": "https://github.com/talentgrid/ecommerce-frontend/tree/v1.1.0-revised",
  "description": "Updated button contrast ratios according to WCAG 2.1 AA standards."
}
```
- **Versioning Behavior:**
  - Previous submission URL, description, feedback, and timestamps are pushed to the `revisions` history subdocument array.
  - Deliverable version increments (`version: 2`).
  - Status resets to `Submitted`.
- **Response (200 OK):** Returns updated deliverable with archived revisions.

---

## 9. Notification Center Endpoints (Phase 6)

### 9.1 Get User Notifications
- **Endpoint:** `GET /api/notifications`
- **Access:** Private (Authenticated user)
- **Query Parameters:** `isRead` (`true` | `false`), `page`, `limit`
- **Response (200 OK):**
```json
{
  "success": true,
  "unreadCount": 2,
  "total": 5,
  "page": 1,
  "totalPages": 1,
  "data": [
    {
      "_id": "6aff7900ae6be26c16fb4930",
      "type": "Deliverable Submitted",
      "title": "Deliverable Submitted for Review",
      "message": "Student submitted deliverable for milestone 'Sprint 1'.",
      "isRead": false,
      "relatedEntityType": "Deliverable",
      "relatedEntityId": "6aff78f6969251a4d3f0ea99",
      "createdAt": "2026-11-20T03:56:00.000Z"
    }
  ]
}
```

### 9.2 Get Unread Notification Count
- **Endpoint:** `GET /api/notifications/unread-count`
- **Access:** Private (Authenticated user)
- **Response (200 OK):** `{ "success": true, "count": 2 }`

### 9.3 Mark Single Notification as Read
- **Endpoint:** `PATCH /api/notifications/:id/read`
- **Access:** Private (Recipient user only)
- **Response (200 OK):** Returns notification with `isRead: true` and `readAt` timestamp.

### 9.4 Mark All Notifications as Read
- **Endpoint:** `PATCH /api/notifications/read-all`
- **Access:** Private (Authenticated user)
- **Response (200 OK):** `{ "success": true, "message": "All notifications marked as read", "modifiedCount": 2 }`

---

## 10. Platform Administration & Governance Endpoints (Phase 7)

All endpoints in Section 10 require authentication (`authenticate` middleware) and administrative privileges (`authorizeRoles('admin')`). Non-admin users receive `403 Forbidden`.

### 10.1 Real-Time Dashboard Metrics
- **Endpoint:** `GET /api/admin/dashboard/stats`
- **Access:** Private (`admin` role only)
- **Description:** Aggregates real-time counts across all MongoDB Atlas collections.
- **Response (200 OK):**
```json
{
  "success": true,
  "stats": {
    "users": {
      "total": 12,
      "students": 6,
      "businesses": 3,
      "universities": 2,
      "admins": 1,
      "active": 11,
      "suspended": 1,
      "verifiedStudents": 3,
      "authorizedUniversities": 1
    },
    "projects": {
      "total": 8,
      "open": 4,
      "inProgress": 2,
      "completed": 1,
      "moderationApproved": 6,
      "moderationPending": 1,
      "moderationRejected": 1,
      "moderationRemoved": 0
    },
    "applications": {
      "total": 14,
      "pending": 5,
      "accepted": 4,
      "rejected": 5
    },
    "engagements": {
      "total": 4,
      "active": 3,
      "completed": 1
    },
    "verifications": {
      "total": 5,
      "pending": 2,
      "approved": 2,
      "rejected": 1
    },
    "auditLogs": {
      "total": 18
    }
  }
}
```

### 10.2 Recent System Activity
- **Endpoint:** `GET /api/admin/dashboard/recent-activity`
- **Access:** Private (`admin` role only)
- **Description:** Returns the latest registrations, published listings, moderation queue items, suspensions, and audit logs.
- **Response (200 OK):**
```json
{
  "success": true,
  "activity": {
    "recentUsers": [ ... ],
    "recentProjects": [ ... ],
    "pendingModerationProjects": [ ... ],
    "suspendedUsers": [ ... ],
    "recentAuditLogs": [ ... ]
  }
}
```

### 10.3 User Management Querying
- **Endpoint:** `GET /api/admin/users`
- **Access:** Private (`admin` role only)
- **Query Parameters:** `search`, `role` (`student` | `business` | `university` | `admin` | `all`), `status` (`active` | `suspended` | `all`), `page`, `limit`, `sort` (`newest` | `oldest` | `name_asc` | `name_desc`)
- **Response (200 OK):**
```json
{
  "success": true,
  "count": 10,
  "totalCount": 42,
  "totalPages": 5,
  "currentPage": 1,
  "users": [ ... ]
}
```

### 10.4 User Detail & Related Stats
- **Endpoint:** `GET /api/admin/users/:id`
- **Access:** Private (`admin` role only)
- **Description:** Returns complete user profile, role-specific metrics (e.g. applications count for students, projects count for businesses, verifications handled for universities), and audit log history for that target ID.
- **Response (200 OK):** `{ "success": true, "user": { ... }, "relatedStats": { ... }, "auditLogs": [ ... ] }`

### 10.5 Suspend User Account
- **Endpoint:** `PATCH /api/admin/users/:id/suspend`
- **Access:** Private (`admin` role only)
- **Request Body:**
```json
{
  "reason": "Submitted fraudulent academic credentials and unverified enrollment proof."
}
```
- **Validation & Security:**
  - Mandatory reason required (between 5 and 1000 characters).
  - Admin cannot suspend their own account (`HTTP 400`).
  - Last active admin protection: system checks `activeAdmins <= 1` before allowing admin suspension (`HTTP 400`).
  - Sets `status: 'suspended'`, `suspensionReason: reason`, `suspendedAt: Date`, and `suspendedBy: adminId`.
  - Generates immutable `USER_SUSPENDED` AuditLog record.
- **Response (200 OK):** Returns updated user profile with `status: "suspended"`.

### 10.6 Reactivate User Account
- **Endpoint:** `PATCH /api/admin/users/:id/reactivate`
- **Access:** Private (`admin` role only)
- **Request Body:** `{ "reason": "Account reactivated after identity verification." }`
- **Behavior:**
  - Sets `status: 'active'`, clears `suspensionReason`, records `reactivatedAt` and `reactivatedBy`.
  - Generates immutable `USER_REACTIVATED` AuditLog record.
- **Response (200 OK):** Returns updated user profile with `status: "active"`.

### 10.7 Project Listings Moderation Querying
- **Endpoint:** `GET /api/admin/projects`
- **Access:** Private (`admin` role only)
- **Query Parameters:** `search`, `category`, `status`, `moderationStatus` (`Approved` | `Pending Review` | `Rejected` | `Removed` | `all`), `page`, `limit`, `sort`
- **Response (200 OK):** Returns paginated project listings with populated owner and moderator references.

### 10.8 Project Detail & Moderation Trail
- **Endpoint:** `GET /api/admin/projects/:id`
- **Access:** Private (`admin` role only)
- **Response (200 OK):** Returns project document, owner details, applicants count, active engagements, and moderation audit trail.

### 10.9 Approve Project Listing
- **Endpoint:** `PATCH /api/admin/projects/:id/approve`
- **Access:** Private (`admin` role only)
- **Request Body:** `{ "reason": "Listing meets all quality guidelines" }`
- **Behavior:** Sets `moderationStatus: 'Approved'`, records `moderatedAt` and `moderatedBy`, logs `PROJECT_APPROVED`.
- **Response (200 OK):** Returns approved project listing.

### 10.10 Reject Project Listing
- **Endpoint:** `PATCH /api/admin/projects/:id/reject`
- **Access:** Private (`admin` role only)
- **Request Body:**
```json
{
  "reason": "Listing violates guidelines: Incomplete milestone deliverables and unrealistic budget."
}
```
- **Behavior:**
  - Mandatory reason required (`HTTP 400` if missing).
  - Sets `moderationStatus: 'Rejected'` and records `moderationReason`.
  - Listing is immediately excluded from public marketplace discovery (`GET /api/projects`).
  - Logs `PROJECT_REJECTED` in AuditLog.
- **Response (200 OK):** Returns rejected project listing.

### 10.11 Remove Project Listing
- **Endpoint:** `PATCH /api/admin/projects/:id/remove`
- **Access:** Private (`admin` role only)
- **Request Body:** `{ "reason": "Terms of service violation: Policy non-compliance." }`
- **Behavior:**
  - Mandatory reason required.
  - Sets `moderationStatus: 'Removed'`. Excluded from marketplace.
  - Logs `PROJECT_REMOVED` in AuditLog.
- **Response (200 OK):** Returns removed project listing.

### 10.12 Restore Project Listing
- **Endpoint:** `PATCH /api/admin/projects/:id/restore`
- **Access:** Private (`admin` role only)
- **Request Body:** `{ "reason": "Employer revised project specifications." }`
- **Behavior:**
  - Sets `moderationStatus: 'Approved'`, clears moderationReason.
  - Listing reappears in marketplace discovery.
  - Logs `PROJECT_RESTORED` in AuditLog.
- **Response (200 OK):** Returns restored project listing.

### 10.13 University Accounts Management
- **Endpoint:** `GET /api/admin/universities`
- **Access:** Private (`admin` role only)
- **Query Parameters:** `search`, `isAuthorized` (`true` | `false` | `all`), `page`, `limit`
- **Response (200 OK):** Returns paginated university accounts with authorization timestamps and admin actor references.

### 10.14 Authorize University Verifier
- **Endpoint:** `PATCH /api/admin/universities/:id/authorize`
- **Access:** Private (`admin` role only)
- **Request Body:** `{ "reason": "Institutional credentials verified against national education registry." }`
- **Behavior:**
  - Sets `universityProfile.isAuthorized: true`, records `authorizedAt` and `authorizedBy`.
  - University verifier can now access `/api/verification/requests/pending`.
  - Logs `UNIVERSITY_AUTHORIZED` in AuditLog.
- **Response (200 OK):** Returns authorized university user.

### 10.15 Revoke University Authorization
- **Endpoint:** `PATCH /api/admin/universities/:id/revoke-authorization`
- **Access:** Private (`admin` role only)
- **Request Body:** `{ "reason": "Institutional email domain expired." }`
- **Behavior:**
  - Sets `universityProfile.isAuthorized: false`, records `revokedAt` and `revokedBy`.
  - University is barred with `HTTP 403` from verification queues.
  - Logs `UNIVERSITY_AUTHORIZATION_REVOKED` in AuditLog.
- **Response (200 OK):** Returns revoked university user.

### 10.16 Platform Audit Logs
- **Endpoint:** `GET /api/admin/audit-logs`
- **Access:** Private (`admin` role only)
- **Query Parameters:** `action`, `targetType` (`User` | `Project`), `search`, `page`, `limit`
- **Response (200 OK):**
```json
{
  "success": true,
  "count": 15,
  "totalCount": 128,
  "totalPages": 9,
  "currentPage": 1,
  "logs": [
    {
      "_id": "6aff845199201f3e7b140021",
      "action": "USER_SUSPENDED",
      "targetType": "User",
      "targetId": "6aff8028bf9173e8f5e3acff",
      "description": "Suspended user account \"Student Candidate\" (student@talentgrid.edu)",
      "reason": "Account violation: Submitted unverified credentials",
      "previousValue": { "status": "active" },
      "newValue": { "status": "suspended" },
      "actor": {
        "_id": "6aff8028bf9173e8f5e3acfd",
        "name": "Super Admin Alpha",
        "email": "admin@talentgrid.edu",
        "role": "admin"
      },
      "ipAddress": "127.0.0.1",
      "userAgent": "Mozilla/5.0 ...",
      "createdAt": "2026-11-20T04:28:00.000Z"
    }
  ]
}
```
