import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

export default function BusinessRegisterPage() {
  const navigate = useNavigate();
  const { registerBusiness } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    workEmail: '',
    website: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company or organization name is required';
    }

    if (!formData.contactPerson.trim()) {
      newErrors.contactPerson = 'Contact representative name is required';
    }

    if (!formData.workEmail.trim()) {
      newErrors.workEmail = 'Business work email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.workEmail)) {
      newErrors.workEmail = 'Please enter a valid work email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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
      await registerBusiness({
        companyName: formData.companyName,
        contactPerson: formData.contactPerson,
        workEmail: formData.workEmail,
        website: formData.website,
        password: formData.password,
      });

      showToast({
        type: 'success',
        message: 'Business account created successfully! Please sign in with your credentials.',
      });

      navigate('/login');
    } catch (err) {
      const message = err.message || 'Registration failed. Please try again.';
      setSubmitError(message);
      showToast({ type: 'error', message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-lg space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="secondary" size="sm">Business Registration</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Register Your Business
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Discover university talent, publish project briefs, and hire proven capabilities.
            </p>
          </div>

          <Card padding="lg">
            {submitError && (
              <div className="mb-4">
                <ErrorMessage
                  title="Registration Error"
                  message={submitError}
                />
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <FormField
                label="Company / Organization Name"
                htmlFor="companyName"
                required
                error={errors.companyName}
              >
                <Input
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={(e) => {
                    setFormData({ ...formData, companyName: e.target.value });
                    if (errors.companyName) setErrors({ ...errors, companyName: '' });
                  }}
                  placeholder="e.g. InnovateTech Solutions Pvt. Ltd."
                  error={errors.companyName}
                  disabled={isSubmitting}
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Contact Person Name"
                  htmlFor="contactPerson"
                  required
                  error={errors.contactPerson}
                >
                  <Input
                    id="contactPerson"
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => {
                      setFormData({ ...formData, contactPerson: e.target.value });
                      if (errors.contactPerson) setErrors({ ...errors, contactPerson: '' });
                    }}
                    placeholder="e.g. Vikram Sharma"
                    error={errors.contactPerson}
                    disabled={isSubmitting}
                  />
                </FormField>

                <FormField
                  label="Business Work Email"
                  htmlFor="workEmail"
                  required
                  error={errors.workEmail}
                >
                  <Input
                    id="workEmail"
                    type="email"
                    name="workEmail"
                    value={formData.workEmail}
                    onChange={(e) => {
                      setFormData({ ...formData, workEmail: e.target.value });
                      if (errors.workEmail) setErrors({ ...errors, workEmail: '' });
                    }}
                    placeholder="vikram@innovatetech.in"
                    error={errors.workEmail}
                    disabled={isSubmitting}
                  />
                </FormField>
              </div>

              <FormField
                label="Company Website (Optional)"
                htmlFor="website"
              >
                <Input
                  id="website"
                  type="url"
                  name="website"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://innovatetech.in"
                  disabled={isSubmitting}
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Password"
                  htmlFor="password"
                  required
                  error={errors.password}
                >
                  <Input
                    id="password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                      if (errors.password) setErrors({ ...errors, password: '' });
                    }}
                    placeholder="Min 6 characters"
                    error={errors.password}
                    disabled={isSubmitting}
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
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={(e) => {
                      setFormData({ ...formData, confirmPassword: e.target.value });
                      if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                    }}
                    placeholder="Re-enter password"
                    error={errors.confirmPassword}
                    disabled={isSubmitting}
                  />
                </FormField>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => navigate('/')}
                  className="w-1/3"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="secondary"
                  size="md"
                  isLoading={isSubmitting}
                  className="w-2/3"
                >
                  Register Business
                </Button>
              </div>
            </form>
          </Card>

          <p className="text-center text-xs text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-blue-600 hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
