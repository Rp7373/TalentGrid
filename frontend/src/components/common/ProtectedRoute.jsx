import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import LoadingSpinner from './LoadingSpinner';

const roleDashboardMap = {
  student: '/student/dashboard',
  business: '/business/dashboard',
  university: '/university/dashboard',
  admin: '/admin/dashboard',
};

/**
 * Route protection and role authorization component.
 * 1. Checks if session is loading -> displays accessible loading spinner.
 * 2. Checks if user is authenticated -> redirects to /login if unauthenticated.
 * 3. Checks if user has an allowed role -> redirects to user's authorized role dashboard if unauthorized.
 */
export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <LoadingSpinner size="lg" color="text-blue-600" label="Verifying session credentials..." />
        <p className="mt-3 text-xs text-slate-500 font-medium">Verifying authentication status...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If role-based authorization is enforced and current user lacks permission
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const targetDashboard = roleDashboardMap[user.role] || '/';
    return <Navigate to={targetDashboard} replace />;
  }

  return children;
}
