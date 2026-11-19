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
