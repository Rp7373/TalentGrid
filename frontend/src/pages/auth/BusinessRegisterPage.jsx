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

export default function BusinessRegisterPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    contactPersonName: '',
    organizationName: '',
    businessEmail: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.contactPersonName.trim()) {
      newErrors.contactPersonName = 'Contact person name is required';
    }

    if (!formData.organizationName.trim()) {
      newErrors.organizationName = 'Organization / Company name is required';
    }

    if (!formData.businessEmail.trim()) {
      newErrors.businessEmail = 'Business email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.businessEmail)) {
      newErrors.businessEmail = 'Please enter a valid email address';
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
        message: 'Business profile validated! Database persistence is scheduled for Phase 2.',
      });
      navigate('/business/dashboard');
    }, 800);
  };

  return (
    <div className="min-h-screen bg-surface-subtle flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="accent" size="sm">Client & Business Sign Up</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">
              Register Organization
            </h1>
            <p className="text-xs sm:text-sm text-secondary-light">
              Publish project opportunities and collaborate with verified talent.
            </p>
          </div>

          {/* Role Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-slate-200/60 p-1 rounded-xl text-xs font-medium text-center">
            <Link
              to="/register/student"
              className="py-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface/50 transition-colors"
            >
              Student
            </Link>
            <span className="py-1.5 rounded-lg bg-surface text-primary font-bold shadow-soft">
              Business
            </span>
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
                label="Contact Person Name"
                htmlFor="contactPersonName"
                required
                error={errors.contactPersonName}
              >
                <Input
                  id="contactPersonName"
                  name="contactPersonName"
                  value={formData.contactPersonName}
                  onChange={(e) => setFormData({ ...formData, contactPersonName: e.target.value })}
                  placeholder="e.g. Vikram Sharma"
                  error={errors.contactPersonName}
                />
              </FormField>

              <FormField
                label="Organization / Company Name"
                htmlFor="organizationName"
                required
                error={errors.organizationName}
              >
                <Input
                  id="organizationName"
                  name="organizationName"
                  value={formData.organizationName}
                  onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                  placeholder="e.g. InnovateTech Pvt. Ltd."
                  error={errors.organizationName}
                />
              </FormField>

              <FormField
                label="Business Email"
                htmlFor="businessEmail"
                required
                error={errors.businessEmail}
              >
                <Input
                  id="businessEmail"
                  type="email"
                  name="businessEmail"
                  value={formData.businessEmail}
                  onChange={(e) => setFormData({ ...formData, businessEmail: e.target.value })}
                  placeholder="contact@innovatetech.com"
                  error={errors.businessEmail}
                />
              </FormField>

              <FormField
                label="Password"
                htmlFor="password"
                required
                error={errors.password}
                hint="Minimum 8 characters"
              >
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Create a secure password"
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
                  placeholder="Re-enter password"
                  error={errors.confirmPassword}
                />
              </FormField>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="w-full mt-2"
              >
                Register Business Account
              </Button>
            </form>
          </Card>

          <p className="text-center text-xs text-secondary-light">
            Already registered?{' '}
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
