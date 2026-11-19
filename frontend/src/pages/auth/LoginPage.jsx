import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import FormField from '../../components/common/FormField';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import useToast from '../../hooks/useToast';

export default function LoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast({ type: 'error', message: 'Please fix validation errors to continue.' });
      return;
    }

    setIsSubmitting(true);
    // Simulate UI submission
    setTimeout(() => {
      setIsSubmitting(false);
      showToast({
        type: 'info',
        message: 'Frontend UI Demo: Backend authentication will be connected in Phase 2.',
      });
      // Navigate to student dashboard as default demo view
      navigate('/student/dashboard');
    }, 700);
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    showToast({
      type: 'info',
      message: 'Password reset workflow will be activated in Phase 2.',
    });
  };

  return (
    <div className="min-h-screen bg-surface-subtle flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="accent" size="sm">Phase 1 UI Design</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">
              Sign In to TalentGrid
            </h1>
            <p className="text-xs sm:text-sm text-secondary-light">
              Enter your credentials to access your project dashboard.
            </p>
          </div>

          <Card padding="lg">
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
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="name@example.com"
                  error={errors.email}
                  leftIcon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  }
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
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter your password"
                    error={errors.password}
                    leftIcon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    }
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
                <label className="flex items-center gap-2 cursor-pointer select-none text-secondary">
                  <input
                    type="checkbox"
                    checked={formData.rememberMe}
                    onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                    className="rounded border-line text-accent focus:ring-accent"
                  />
                  <span>Remember me</span>
                </label>

                <a
                  href="#forgot"
                  onClick={handleForgotPassword}
                  className="font-medium text-accent hover:underline"
                >
                  Forgot password?
                </a>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="w-full mt-2"
              >
                Sign In
              </Button>
            </form>

            {/* Quick Demo Access Bar */}
            <div className="mt-6 pt-5 border-t border-line">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 text-center">
                Quick Role Demo Navigation:
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Link to="/student/dashboard">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    👨‍🎓 Student
                  </Button>
                </Link>
                <Link to="/business/dashboard">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    🏢 Business
                  </Button>
                </Link>
                <Link to="/university/dashboard">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    🏛️ University
                  </Button>
                </Link>
                <Link to="/admin/dashboard">
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    🛡️ Admin
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          <p className="text-center text-xs text-secondary-light">
            Don&apos;t have an account yet?{' '}
            <Link to="/register/student" className="font-semibold text-accent hover:underline">
              Create student account
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
