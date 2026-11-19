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

## 2. Technology Stack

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

## 3. Project Structure

```
TalentGrid/
│
├── frontend/                   # Frontend React SPA (Vite)
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── assets/             # Images, static resources
│   │   ├── components/         # Organized component hierarchy
│   │   │   ├── common/         # 17 reusable UI primitives (Button, Card, Modal, etc.)
│   │   │   ├── layout/         # Navbar, Footer, DashboardSidebar
│   │   │   ├── projects/       # Project marketplace components
│   │   │   ├── applications/   # Application & proposal components
│   │   │   └── dashboard/      # Role-specific dashboard widgets
│   │   ├── constants/          # Application constants & enums
│   │   ├── context/            # React context providers (ToastContext)
│   │   ├── hooks/              # Custom reusable React hooks (useToast)
│   │   ├── layouts/            # Page layouts & wrappers (DashboardLayout)
│   │   ├── pages/              # View pages & route targets
│   │   ├── routes/             # Client-side router configuration (AppRoutes)
│   │   ├── services/           # Native Fetch API interaction layer
│   │   ├── utils/              # Helper & formatting utilities
│   │   ├── App.jsx             # Main application component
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
│   │   │   └── health.controller.js
│   │   ├── middleware/         # Express middlewares
│   │   │   ├── errorHandler.js # Centralized error handler
│   │   │   └── notFoundHandler.js # 404 route handler
│   │   ├── models/             # Mongoose schemas & data models
│   │   ├── routes/             # REST route endpoints
│   │   │   └── health.routes.js # GET /api/health
│   │   ├── services/           # Domain business logic layer
│   │   ├── utils/              # Backend helper utilities & responders
│   │   ├── validators/         # Input validation schemas
│   │   ├── app.js              # Express app configuration & middleware pipeline
│   │   └── server.js           # Server bootstrap & HTTP listener
│   ├── .env.example            # Backend environment template
│   └── package.json            # Backend dependencies and scripts
│
├── docs/                       # Project documentation
│   ├── ACADEMIC_REQUIREMENTS.md# University requirements traceability matrix
│   └── DEVELOPMENT_LOG.md      # Chronological development log
│
├── .gitignore                  # Git exclusions for dependencies and sensitive env files
└── README.md                   # Project documentation
```

---

## 4. Installation Instructions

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

## 5. Environment Configuration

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
JWT_SECRET=your_super_secret_jwt_key_here
CLIENT_URL=http://localhost:5173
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

## 6. Running the Application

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

## 7. Database Setup Instructions

1. **Using MongoDB Atlas (Recommended):**
   - Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
   - Go to **Database Access** and create a database user with read/write privileges.
   - Go to **Network Access** and add your IP address (or `0.0.0.0/0` for development access).
   - Click **Connect** → **Drivers** (Node.js) and copy the connection string.
   - Replace `<username>` and `<password>` with your credentials and set the database name to `talentgrid`.
   - Paste the resulting URI into `backend/.env` as `MONGODB_URI`.

2. **Using Local MongoDB:**
   - Install MongoDB Community Server on your system.
   - Ensure the MongoDB service is active.
   - Set `MONGODB_URI=mongodb://127.0.0.1:27017/talentgrid` in `backend/.env`.

> **Non-blocking Connection:** If MongoDB is unavailable or unreachable upon startup, the server logs a clear diagnostic message and continues running so that health checks and non-database routes remain accessible.

---

## 8. Academic Context
- **Academic Course:** CAP646 (Project Report – CA3)
- **Programme:** Master of Computer Applications (MCA)
- **Department:** School of Computer Applications, Lovely Professional University
- **Student:** Ritesh Pandey (Registration No: 12526727)
- **Project Supervisor:** Dr. Bilal Ahmed (28633), Assistant Professor
