import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import FormField from '../../components/common/FormField';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';

const ROLE_OPTIONS = [
  { value: 'student', label: 'Student / Professional' },
  { value: 'business', label: 'Business / Organization' },
  { value: 'university', label: 'University / Institution' },
];

export default function RegisterPage({ initialRole }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { registerStudent, registerBusiness, registerUniversity } = useAuth();
  const { showToast } = useToast();

  const resolveRole = useCallback(() => {
    if (initialRole && ['student', 'business', 'university'].includes(initialRole)) {
      return initialRole;
    }
    if (location.pathname.includes('/student')) return 'student';
    if (location.pathname.includes('/business')) return 'business';
    if (location.pathname.includes('/university')) return 'university';
    const queryRole = searchParams.get('role');
    if (['student', 'business', 'university'].includes(queryRole)) {
      return queryRole;
    }
    return 'student';
  }, [initialRole, location.pathname, searchParams]);

  const [selectedRole, setSelectedRole] = useState(resolveRole);

  useEffect(() => {
    const roleFromRoute = resolveRole();
    setSelectedRole((prev) => {
      if (roleFromRoute && roleFromRoute !== prev) {
        setErrors({});
        setSubmitError('');
        return roleFromRoute;
      }
      return prev;
    });
  }, [resolveRole]);

  // Common authentication credentials (preserved across role toggling)
  const [credentials, setCredentials] = useState({
    password: '',
    confirmPassword: '',
  });

  // Isolated role-specific profile fields (no bleed-through across roles)
  const [studentData, setStudentData] = useState({
    fullName: '',
    email: '',
    university: '',
    registrationNumber: '',
  });

  const [businessData, setBusinessData] = useState({
    companyName: '',
    contactPerson: '',
    workEmail: '',
    industry: '',
    website: '',
  });

  const [universityData, setUniversityData] = useState({
    institutionName: '',
    department: '',
    facultyName: '',
    institutionalEmail: '',
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRoleChange = (e) => {
    const newRole = e.target.value;
    setSelectedRole(newRole);
    setErrors({});
    setSubmitError('');
  };

  const validate = () => {
    const newErrors = {};

    // Common password validation
    if (!credentials.password) {
      newErrors.password = 'Password is required';
    } else if (credentials.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }

    if (!credentials.confirmPassword) {
      newErrors.confirmPassword = 'Confirm your password';
    } else if (credentials.password !== credentials.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Role-specific validation
    if (selectedRole === 'student') {
      if (!studentData.fullName.trim()) {
        newErrors.fullName = 'Full name is required';
      } else if (studentData.fullName.trim().length < 2) {
        newErrors.fullName = 'Full name must be at least 2 characters';
      }

      if (!studentData.email.trim()) {
        newErrors.email = 'Email address is required';
      } else if (!/\S+@\S+\.\S+/.test(studentData.email)) {
        newErrors.email = 'Please provide a valid email address';
      }
    } else if (selectedRole === 'business') {
      if (!businessData.companyName.trim()) {
        newErrors.companyName = 'Company or organization name is required';
      } else if (businessData.companyName.trim().length < 2) {
        newErrors.companyName = 'Company name must be at least 2 characters';
      }

      if (!businessData.contactPerson.trim()) {
        newErrors.contactPerson = 'Contact person name is required';
      }

      if (!businessData.workEmail.trim()) {
        newErrors.workEmail = 'Business work email is required';
      } else if (!/\S+@\S+\.\S+/.test(businessData.workEmail)) {
        newErrors.workEmail = 'Please provide a valid work email address';
      }
    } else if (selectedRole === 'university') {
      if (!universityData.institutionName.trim()) {
        newErrors.institutionName = 'University or institution name is required';
      }

      if (!universityData.department.trim()) {
        newErrors.department = 'Academic department is required';
      }

      if (!universityData.facultyName.trim()) {
        newErrors.facultyName = 'Contact person or faculty name is required';
      }

      if (!universityData.institutionalEmail.trim()) {
        newErrors.institutionalEmail = 'Official institutional email is required';
      } else if (!/\S+@\S+\.\S+/.test(universityData.institutionalEmail)) {
        newErrors.institutionalEmail = 'Please provide a valid institutional email address';
      }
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
      if (selectedRole === 'student') {
        await registerStudent({
          fullName: studentData.fullName.trim(),
          email: studentData.email.trim(),
          university: studentData.university.trim(),
          registrationNumber: studentData.registrationNumber.trim(),
          password: credentials.password,
        });
      } else if (selectedRole === 'business') {
        await registerBusiness({
          companyName: businessData.companyName.trim(),
          contactPerson: businessData.contactPerson.trim(),
          workEmail: businessData.workEmail.trim(),
          industry: businessData.industry.trim(),
          website: businessData.website.trim(),
          password: credentials.password,
        });
      } else if (selectedRole === 'university') {
        await registerUniversity({
          institutionName: universityData.institutionName.trim(),
          department: universityData.department.trim(),
          facultyName: universityData.facultyName.trim(),
          institutionalEmail: universityData.institutionalEmail.trim(),
          password: credentials.password,
        });
      }

      showToast({
        type: 'success',
        message: 'Account created successfully! Please sign in with your credentials.',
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

  const getRoleBadge = () => {
    switch (selectedRole) {
      case 'business':
        return <Badge variant="secondary" size="sm">Business / Organization</Badge>;
      case 'university':
        return <Badge variant="success" size="sm">University Verifier</Badge>;
      case 'student':
      default:
        return <Badge variant="primary" size="sm">Student / Professional</Badge>;
    }
  };

  const getSubmitButtonLabel = () => {
    switch (selectedRole) {
      case 'business':
        return 'Register Business';
      case 'university':
        return 'Register University Verifier';
      case 'student':
      default:
        return 'Register Student Account';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-lg space-y-6">
          <div className="text-center space-y-2">
            {getRoleBadge()}
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Create Your TalentGrid Account
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Select your role to collaborate on verified industry projects and academic opportunities.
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
              {/* Role Selection Dropdown */}
              <FormField
                label="Register as"
                htmlFor="registerAsRole"
                required
              >
                <Select
                  id="registerAsRole"
                  name="role"
                  value={selectedRole}
                  onChange={handleRoleChange}
                  disabled={isSubmitting}
                  placeholder={null}
                  options={ROLE_OPTIONS}
                />
              </FormField>

              {/* Dynamic Role Fields: Student / Professional */}
              {selectedRole === 'student' && (
                <>
                  <FormField
                    label="Full Name"
                    htmlFor="fullName"
                    required
                    error={errors.fullName}
                  >
                    <Input
                      id="fullName"
                      name="fullName"
                      value={studentData.fullName}
                      onChange={(e) => {
                        setStudentData({ ...studentData, fullName: e.target.value });
                        if (errors.fullName) setErrors({ ...errors, fullName: '' });
                      }}
                      placeholder="e.g. Ananya Patel"
                      error={errors.fullName}
                      disabled={isSubmitting}
                    />
                  </FormField>

                  <FormField
                    label="Email Address"
                    htmlFor="email"
                    required
                    error={errors.email}
                    hint="Your active university or personal email"
                  >
                    <Input
                      id="email"
                      type="email"
                      name="email"
                      value={studentData.email}
                      onChange={(e) => {
                        setStudentData({ ...studentData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: '' });
                      }}
                      placeholder="student@lpu.in"
                      error={errors.email}
                      disabled={isSubmitting}
                    />
                  </FormField>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      label="University / Institution"
                      htmlFor="university"
                    >
                      <Input
                        id="university"
                        name="university"
                        value={studentData.university}
                        onChange={(e) => setStudentData({ ...studentData, university: e.target.value })}
                        placeholder="e.g. Lovely Professional University"
                        disabled={isSubmitting}
                      />
                    </FormField>

                    <FormField
                      label="Registration / Roll Number"
                      htmlFor="registrationNumber"
                    >
                      <Input
                        id="registrationNumber"
                        name="registrationNumber"
                        value={studentData.registrationNumber}
                        onChange={(e) => setStudentData({ ...studentData, registrationNumber: e.target.value })}
                        placeholder="e.g. 12501923"
                        disabled={isSubmitting}
                      />
                    </FormField>
                  </div>
                </>
              )}

              {/* Dynamic Role Fields: Business / Organization */}
              {selectedRole === 'business' && (
                <>
                  <FormField
                    label="Business / Organization Name"
                    htmlFor="companyName"
                    required
                    error={errors.companyName}
                  >
                    <Input
                      id="companyName"
                      name="companyName"
                      value={businessData.companyName}
                      onChange={(e) => {
                        setBusinessData({ ...businessData, companyName: e.target.value });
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
                        value={businessData.contactPerson}
                        onChange={(e) => {
                          setBusinessData({ ...businessData, contactPerson: e.target.value });
                          if (errors.contactPerson) setErrors({ ...errors, contactPerson: '' });
                        }}
                        placeholder="e.g. Vikram Sharma"
                        error={errors.contactPerson}
                        disabled={isSubmitting}
                      />
                    </FormField>

                    <FormField
                      label="Email Address"
                      htmlFor="workEmail"
                      required
                      error={errors.workEmail}
                    >
                      <Input
                        id="workEmail"
                        type="email"
                        name="workEmail"
                        value={businessData.workEmail}
                        onChange={(e) => {
                          setBusinessData({ ...businessData, workEmail: e.target.value });
                          if (errors.workEmail) setErrors({ ...errors, workEmail: '' });
                        }}
                        placeholder="vikram@innovatetech.in"
                        error={errors.workEmail}
                        disabled={isSubmitting}
                      />
                    </FormField>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      label="Industry"
                      htmlFor="industry"
                    >
                      <Input
                        id="industry"
                        name="industry"
                        value={businessData.industry}
                        onChange={(e) => setBusinessData({ ...businessData, industry: e.target.value })}
                        placeholder="e.g. Information Technology"
                        disabled={isSubmitting}
                      />
                    </FormField>

                    <FormField
                      label="Company Website (Optional)"
                      htmlFor="website"
                    >
                      <Input
                        id="website"
                        type="url"
                        name="website"
                        value={businessData.website}
                        onChange={(e) => setBusinessData({ ...businessData, website: e.target.value })}
                        placeholder="https://innovatetech.in"
                        disabled={isSubmitting}
                      />
                    </FormField>
                  </div>
                </>
              )}

              {/* Dynamic Role Fields: University / Institution */}
              {selectedRole === 'university' && (
                <>
                  <FormField
                    label="University / Institution Name"
                    htmlFor="institutionName"
                    required
                    error={errors.institutionName}
                  >
                    <Input
                      id="institutionName"
                      name="institutionName"
                      value={universityData.institutionName}
                      onChange={(e) => {
                        setUniversityData({ ...universityData, institutionName: e.target.value });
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
                        value={universityData.department}
                        onChange={(e) => {
                          setUniversityData({ ...universityData, department: e.target.value });
                          if (errors.department) setErrors({ ...errors, department: '' });
                        }}
                        placeholder="e.g. School of Computer Applications"
                        error={errors.department}
                        disabled={isSubmitting}
                      />
                    </FormField>

                    <FormField
                      label="Contact Person Name"
                      htmlFor="facultyName"
                      required
                      error={errors.facultyName}
                    >
                      <Input
                        id="facultyName"
                        name="facultyName"
                        value={universityData.facultyName}
                        onChange={(e) => {
                          setUniversityData({ ...universityData, facultyName: e.target.value });
                          if (errors.facultyName) setErrors({ ...errors, facultyName: '' });
                        }}
                        placeholder="e.g. Dr. Bilal Ahmed"
                        error={errors.facultyName}
                        disabled={isSubmitting}
                      />
                    </FormField>
                  </div>

                  <FormField
                    label="Official Email Address"
                    htmlFor="institutionalEmail"
                    required
                    error={errors.institutionalEmail}
                    hint="Requires an institutional domain email address (.edu / .ac.in / .in)"
                  >
                    <Input
                      id="institutionalEmail"
                      type="email"
                      name="institutionalEmail"
                      value={universityData.institutionalEmail}
                      onChange={(e) => {
                        setUniversityData({ ...universityData, institutionalEmail: e.target.value });
                        if (errors.institutionalEmail) setErrors({ ...errors, institutionalEmail: '' });
                      }}
                      placeholder="faculty@lpu.co.in"
                      error={errors.institutionalEmail}
                      disabled={isSubmitting}
                    />
                  </FormField>
                </>
              )}

              {/* Password and Password Confirmation */}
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
                    value={credentials.password}
                    onChange={(e) => {
                      setCredentials({ ...credentials, password: e.target.value });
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
                    value={credentials.confirmPassword}
                    onChange={(e) => {
                      setCredentials({ ...credentials, confirmPassword: e.target.value });
                      if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                    }}
                    placeholder="Re-enter password"
                    error={errors.confirmPassword}
                    disabled={isSubmitting}
                  />
                </FormField>
              </div>

              {/* Form Action Buttons */}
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
                  className="w-2/3"
                >
                  {getSubmitButtonLabel()}
                </Button>
              </div>
            </form>
          </Card>

          <p className="text-center text-xs text-slate-500">
            Already have an account?{' '}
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
