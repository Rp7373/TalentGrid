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

export default function StudentRegisterPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast({ type: 'error', message: 'Please correct validation errors.' });
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      showToast({
        type: 'success',
        message: 'Frontend registration validated! Data persistence is scheduled for Phase 2.',
      });
      navigate('/student/dashboard');
    }, 800);
  };

  return (
    <div className="min-h-screen bg-surface-subtle flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="accent" size="sm">Student & Freelancer Sign Up</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">
              Create Talent Account
            </h1>
            <p className="text-xs sm:text-sm text-secondary-light">
              Join TalentGrid to discover real-world projects and showcase your portfolio.
            </p>
          </div>

          {/* Role Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-slate-200/60 p-1 rounded-xl text-xs font-medium text-center">
            <span className="py-1.5 rounded-lg bg-surface text-primary font-bold shadow-soft">
              Student
            </span>
            <Link
              to="/register/business"
              className="py-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface/50 transition-colors"
            >
              Business
            </Link>
            <Link
              to="/register/university"
              className="py-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface/50 transition-colors"
            >
              University
            </Link>
          </div>

          <Card padding="lg">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <FormField
                label="Full Name"
                htmlFor="fullName"
                required
                error={errors.fullName}
              >
                <Input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. Ananya Patel"
                  error={errors.fullName}
                />
              </FormField>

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
                  placeholder="ananya@university.edu"
                  error={errors.email}
                />
              </FormField>

              <FormField
                label="Password"
                htmlFor="password"
                required
                error={errors.password}
                hint="Minimum 8 characters with numbers or symbols"
              >
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Create a strong password"
                  error={errors.password}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  }
                />
              </FormField>

              <FormField
                label="Confirm Password"
                htmlFor="confirmPassword"
                required
                error={errors.confirmPassword}
              >
                <Input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Re-enter your password"
                  error={errors.confirmPassword}
                />
              </FormField>

              <div className="text-[11px] text-slate-500 pt-1">
                By registering, you agree to TalentGrid&apos;s Terms of Service and Privacy Policy.
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="w-full mt-2"
              >
                Create Student Account
              </Button>
            </form>
          </Card>

          <p className="text-center text-xs text-secondary-light">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-accent hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
