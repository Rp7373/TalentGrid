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

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register/student" element={<StudentRegisterPage />} />
      <Route path="/register/business" element={<BusinessRegisterPage />} />
      <Route path="/register/university" element={<UniversityRegisterPage />} />

      {/* Role-Specific Dashboard Routes (Phase 1 UI Prototypes) */}
      <Route path="/student/dashboard" element={<StudentDashboard />} />
      <Route path="/business/dashboard" element={<BusinessDashboard />} />
      <Route path="/university/dashboard" element={<UniversityDashboard />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />

      {/* Fallback Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
