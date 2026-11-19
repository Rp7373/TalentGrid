import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import FormField from '../../components/common/FormField';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';

const roleDashboardMap = {
  student: '/student/dashboard',
  business: '/business/dashboard',
  university: '/university/dashboard',
  admin: '/admin/dashboard',
};

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) {
      showToast({ type: 'error', message: 'Please correct the validation errors.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login({
        email: formData.email,
        password: formData.password,
      });

      showToast({
        type: 'success',
        message: `Welcome back, ${user.name}!`,
      });

      // Redirect to the originally requested route, or the user's role-specific dashboard
      const requestedFrom = location.state?.from?.pathname;
      const targetDestination = requestedFrom || roleDashboardMap[user.role] || '/';
      navigate(targetDestination, { replace: true });
    } catch (err) {
      const message = err.message || 'Invalid email address or password.';
      setSubmitError(message);
      showToast({ type: 'error', message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    showToast({
      type: 'info',
      message: 'Password recovery workflow will be connected in Phase 6 notification service.',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="primary" size="sm">Phase 2 Authentication</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Sign In to TalentGrid
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Enter your verified credentials to access your workspace dashboard.
            </p>
          </div>

          <Card padding="lg">
            {submitError && (
              <div className="mb-4">
                <ErrorMessage
                  title="Authentication Failed"
                  message={submitError}
                />
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <FormField
                label="Email Address"
                htmlFor="email"
                required
                error={errors.email}
              >
                <Input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: '' });
                  }}
                  placeholder="student@example.edu"
                  error={errors.email}
                  disabled={isSubmitting}
                />
              </FormField>

              <FormField
                label="Password"
                htmlFor="password"
                required
                error={errors.password}
              >
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                      if (errors.password) setErrors({ ...errors, password: '' });
                    }}
                    placeholder="Enter your password"
                    error={errors.password}
                    disabled={isSubmitting}
                    rightIcon={
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-slate-400 hover:text-slate-600 focus:outline-none"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    }
                  />
                </div>
              </FormField>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600">
                  <input
                    type="checkbox"
                    checked={formData.rememberMe}
                    onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>Remember me</span>
                </label>

                <a
                  href="#forgot"
                  onClick={handleForgotPassword}
                  className="font-medium text-blue-600 hover:underline"
                >
                  Forgot password?
                </a>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isSubmitting}
                  className="w-full"
                >
                  Sign In
                </Button>
              </div>
            </form>

            {/* Registration Links */}
            <div className="mt-6 pt-5 border-t border-slate-200 text-center space-y-2">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Register New Role:
              </span>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                <Link to="/register/student">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    Student
                  </Button>
                </Link>
                <Link to="/register/business">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    Business
                  </Button>
                </Link>
                <Link to="/register/university">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    University
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          <p className="text-center text-xs text-slate-500">
            Don&apos;t have an account yet?{' '}
            <Link to="/register/student" className="font-semibold text-blue-600 hover:underline">
              Create student account
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
