import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import AboutPage from '../pages/AboutPage';
import LoginPage from '../pages/auth/LoginPage';
import StudentRegisterPage from '../pages/auth/StudentRegisterPage';
import BusinessRegisterPage from '../pages/auth/BusinessRegisterPage';
import UniversityRegisterPage from '../pages/auth/UniversityRegisterPage';
import StudentDashboard from '../pages/dashboards/StudentDashboard';
import BusinessDashboard from '../pages/dashboards/BusinessDashboard';
import UniversityDashboard from '../pages/dashboards/UniversityDashboard';
import AdminDashboard from '../pages/dashboards/AdminDashboard';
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

      {/* Fallback Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
