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

export default function UniversityRegisterPage() {
  const navigate = useNavigate();
  const { registerUniversity } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    institutionName: '',
    department: '',
    facultyName: '',
    institutionalEmail: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.institutionName.trim()) {
      newErrors.institutionName = 'University or college name is required';
    }

    if (!formData.department.trim()) {
      newErrors.department = 'Academic department is required';
    }

    if (!formData.facultyName.trim()) {
      newErrors.facultyName = 'Verifier faculty or officer name is required';
    }

    if (!formData.institutionalEmail.trim()) {
      newErrors.institutionalEmail = 'Official institutional email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.institutionalEmail)) {
      newErrors.institutionalEmail = 'Please enter a valid institutional email';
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
      await registerUniversity({
        institutionName: formData.institutionName,
        department: formData.department,
        facultyName: formData.facultyName,
        institutionalEmail: formData.institutionalEmail,
        password: formData.password,
      });

      showToast({
        type: 'success',
        message: 'University verifier account created successfully! Please sign in with your credentials.',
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
            <Badge variant="success" size="sm">University Portal</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Register University Verifier
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Authenticate student enrollment and empower students with verified credentials.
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
                label="Institution Name"
                htmlFor="institutionName"
                required
                error={errors.institutionName}
              >
                <Input
                  id="institutionName"
                  name="institutionName"
                  value={formData.institutionName}
                  onChange={(e) => {
                    setFormData({ ...formData, institutionName: e.target.value });
                    if (errors.institutionName) setErrors({ ...errors, institutionName: '' });
                  }}
                  placeholder="e.g. Lovely Professional University"
                  error={errors.institutionName}
                  disabled={isSubmitting}
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label="Academic Department"
                  htmlFor="department"
                  required
                  error={errors.department}
                >
                  <Input
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={(e) => {
                      setFormData({ ...formData, department: e.target.value });
                      if (errors.department) setErrors({ ...errors, department: '' });
                    }}
                    placeholder="e.g. School of Computer Applications"
                    error={errors.department}
                    disabled={isSubmitting}
                  />
                </FormField>

                <FormField
                  label="Faculty / Verifier Name"
                  htmlFor="facultyName"
                  required
                  error={errors.facultyName}
                >
                  <Input
                    id="facultyName"
                    name="facultyName"
                    value={formData.facultyName}
                    onChange={(e) => {
                      setFormData({ ...formData, facultyName: e.target.value });
                      if (errors.facultyName) setErrors({ ...errors, facultyName: '' });
                    }}
                    placeholder="e.g. Dr. Bilal Ahmed"
                    error={errors.facultyName}
                    disabled={isSubmitting}
                  />
                </FormField>
              </div>

              <FormField
                label="Official University Email"
                htmlFor="institutionalEmail"
                required
                error={errors.institutionalEmail}
                hint="Requires an institutional domain email address (.edu / .ac.in / .in)"
              >
                <Input
                  id="institutionalEmail"
                  type="email"
                  name="institutionalEmail"
                  value={formData.institutionalEmail}
                  onChange={(e) => {
                    setFormData({ ...formData, institutionalEmail: e.target.value });
                    if (errors.institutionalEmail) setErrors({ ...errors, institutionalEmail: '' });
                  }}
                  placeholder="faculty@lpu.co.in"
                  error={errors.institutionalEmail}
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
                  variant="primary"
                  size="md"
                  isLoading={isSubmitting}
                  className="w-2/3 bg-green-600 hover:bg-green-700"
                >
                  Register Verifier
                </Button>
              </div>
            </form>
          </Card>

          <p className="text-center text-xs text-slate-500">
            Already verified?{' '}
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
