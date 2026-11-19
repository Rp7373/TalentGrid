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
- **Description:** Authenticates user credentials, generates signed JWT, and sets HttpOnly cookie.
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
- **Header Set:** `Set-Cookie: token=<jwt>; Path=/; HttpOnly; SameSite=Lax`

### 2.5 Current Authenticated User (Session Verification)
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

### 2.6 User Logout
- **Endpoint:** `POST /api/auth/logout`
- **Access:** Public / Protected
- **Description:** Clears the HttpOnly JWT session cookie.
- **Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```
- **Header Set:** `Set-Cookie: token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly`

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
