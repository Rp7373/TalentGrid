import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import AboutPage from '../pages/AboutPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import StudentRegisterPage from '../pages/auth/StudentRegisterPage';
import BusinessRegisterPage from '../pages/auth/BusinessRegisterPage';
import UniversityRegisterPage from '../pages/auth/UniversityRegisterPage';
import StudentDashboard from '../pages/dashboards/StudentDashboard';
import BusinessDashboard from '../pages/dashboards/BusinessDashboard';
import UniversityDashboard from '../pages/dashboards/UniversityDashboard';
import AdminDashboard from '../pages/dashboards/AdminDashboard';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminProjectsPage from '../pages/admin/AdminProjectsPage';
import AdminUniversitiesPage from '../pages/admin/AdminUniversitiesPage';
import AdminAuditLogsPage from '../pages/admin/AdminAuditLogsPage';
import StudentProfilePage from '../pages/profiles/StudentProfilePage';
import EditStudentProfilePage from '../pages/profiles/EditStudentProfilePage';
import BusinessProfilePage from '../pages/profiles/BusinessProfilePage';
import EditBusinessProfilePage from '../pages/profiles/EditBusinessProfilePage';
import UniversityProfilePage from '../pages/profiles/UniversityProfilePage';
import EditUniversityProfilePage from '../pages/profiles/EditUniversityProfilePage';
import StudentVerificationPage from '../pages/verification/StudentVerificationPage';
import UniversityVerificationPage from '../pages/verification/UniversityVerificationPage';
import MarketplacePage from '../pages/projects/MarketplacePage';
import ProjectDetailsPage from '../pages/projects/ProjectDetailsPage';
import MyProjectsPage from '../pages/projects/MyProjectsPage';
import CreateProjectPage from '../pages/projects/CreateProjectPage';
import EditProjectPage from '../pages/projects/EditProjectPage';
import ApplyProjectPage from '../pages/applications/ApplyProjectPage';
import MyApplicationsPage from '../pages/applications/MyApplicationsPage';
import ApplicationDetailsPage from '../pages/applications/ApplicationDetailsPage';
import BusinessApplicationsPage from '../pages/applications/BusinessApplicationsPage';
import ProjectApplicantsPage from '../pages/applications/ProjectApplicantsPage';
import MyEngagementsPage from '../pages/collaboration/MyEngagementsPage';
import WorkspacePage from '../pages/collaboration/WorkspacePage';
import NotificationsPage from '../pages/collaboration/NotificationsPage';
import ProtectedRoute from '../components/common/ProtectedRoute';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public / Marketplace Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/projects" element={<MarketplacePage />} />
      <Route path="/projects/:id" element={<ProjectDetailsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/register/student" element={<StudentRegisterPage />} />
      <Route path="/register/business" element={<BusinessRegisterPage />} />
      <Route path="/register/university" element={<UniversityRegisterPage />} />

      {/* Role-Protected Dashboard Routes (Phase 2 Authenticated & Authorized) */}
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile/edit"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <EditStudentProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/verification"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentVerificationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/applications"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <MyApplicationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects/:id/apply"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <ApplyProjectPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/applications/:id"
        element={
          <ProtectedRoute allowedRoles={['student', 'business', 'admin']}>
            <ApplicationDetailsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/business/dashboard"
        element={
          <ProtectedRoute allowedRoles={['business']}>
            <BusinessDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/profile"
        element={
          <ProtectedRoute allowedRoles={['business']}>
            <BusinessProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/profile/edit"
        element={
          <ProtectedRoute allowedRoles={['business']}>
            <EditBusinessProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/projects"
        element={
          <ProtectedRoute allowedRoles={['business']}>
            <MyProjectsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/projects/create"
        element={
          <ProtectedRoute allowedRoles={['business']}>
            <CreateProjectPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/projects/:id/edit"
        element={
          <ProtectedRoute allowedRoles={['business']}>
            <EditProjectPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/applications"
        element={
          <ProtectedRoute allowedRoles={['business']}>
            <BusinessApplicationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/projects/:projectId/applicants"
        element={
          <ProtectedRoute allowedRoles={['business']}>
            <ProjectApplicantsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/university/dashboard"
        element={
          <ProtectedRoute allowedRoles={['university']}>
            <UniversityDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/university/profile"
        element={
          <ProtectedRoute allowedRoles={['university']}>
            <UniversityProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/university/profile/edit"
        element={
          <ProtectedRoute allowedRoles={['university']}>
            <EditUniversityProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/university/verifications"
        element={
          <ProtectedRoute allowedRoles={['university']}>
            <UniversityVerificationPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/projects"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminProjectsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/universities"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUniversitiesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/audit-logs"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminAuditLogsPage />
          </ProtectedRoute>
        }
      />

      {/* Collaboration and Notification Routes (Phase 6) */}
      <Route
        path="/engagements"
        element={
          <ProtectedRoute allowedRoles={['student', 'business', 'admin']}>
            <MyEngagementsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/workspace/:engagementId"
        element={
          <ProtectedRoute allowedRoles={['student', 'business', 'admin']}>
            <WorkspacePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute allowedRoles={['student', 'business', 'university', 'admin']}>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
