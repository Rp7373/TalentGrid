import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { getProjectById } from '../../services/project.service';
import { submitApplication, getMyApplications } from '../../services/application.service';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import FormField from '../../components/common/FormField';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { formatBudgetRange } from '../../utils';

export default function ApplyProjectPage() {
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [existingApplication, setExistingApplication] = useState(null);

  const [formData, setFormData] = useState({
    proposedBudget: '',
    estimatedDuration: '1 - 2 Weeks',
    coverLetter: '',
    relevantLinks: '',
  });

  const [fieldErrors, setFieldErrors] = useState({});

  const loadProjectAndCheckStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      if (!projectId) {
        throw new Error('Project ID is missing from the request URL.');
      }

      const projectRes = await getProjectById(projectId);
      const projectData = projectRes?.project || projectRes?.data;
      if (!projectData) {
        throw new Error(projectRes?.message || 'Project listing not found.');
      }
      setProject(projectData);

      // Pre-fill suggested budget with project minBudget
      if (projectData.minBudget) {
        setFormData((prev) => ({
          ...prev,
          proposedBudget: prev.proposedBudget || String(projectData.minBudget),
          estimatedDuration: prev.estimatedDuration || projectData.duration || '1 - 2 Weeks',
        }));
      }

      // Check if student already submitted an active application
      if (isAuthenticated && user?.role === 'student') {
        try {
          const myApps = await getMyApplications();
          const activeApp = myApps?.data?.find(
            (app) =>
              (app.project?._id === projectId || app.project?.id === projectId) &&
              ['Pending', 'Shortlisted', 'Accepted'].includes(app.status)
          );
          if (activeApp) {
            setExistingApplication(activeApp);
          }
        } catch {
          // Non-blocking check
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load project details');
    } finally {
      setLoading(false);
    }
  }, [projectId, isAuthenticated, user]);

  useEffect(() => {
    loadProjectAndCheckStatus();
  }, [loadProjectAndCheckStatus]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};

    if (!formData.proposedBudget || Number(formData.proposedBudget) < 0) {
      errors.proposedBudget = 'Please enter a valid positive proposed budget in INR';
    }

    if (!formData.estimatedDuration || formData.estimatedDuration.trim().length < 2) {
      errors.estimatedDuration = 'Please specify estimated duration';
    }

    if (!formData.coverLetter || formData.coverLetter.trim().length < 20) {
      errors.coverLetter = 'Cover letter must be at least 20 characters explaining your approach';
    } else if (formData.coverLetter.length > 3000) {
      errors.coverLetter = 'Cover letter cannot exceed 3000 characters';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/projects/${projectId}/apply` } });
      return;
    }

    if (user?.role !== 'student') {
      setError('Only registered students or freelance candidates can submit project applications.');
      return;
    }

    if (!validate()) return;

    try {
      setSubmitting(true);
      await submitApplication({
        projectId,
        proposedBudget: Number(formData.proposedBudget),
        estimatedDuration: formData.estimatedDuration.trim(),
        coverLetter: formData.coverLetter.trim(),
        relevantLinks: formData.relevantLinks.trim(),
      });

      // Redirect to student applications dashboard
      navigate('/student/applications', {
        state: { message: `Application submitted successfully for "${project.title}"!` },
      });
    } catch (err) {
      setError(err.message || 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner size="lg" message="Loading project details..." />
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <ErrorMessage
          title="Unable to Load Project"
          message={error}
        />
        <div className="mt-4 flex items-center gap-3">
          <Link to="/projects">
            <Button variant="outline">Back to Marketplace</Button>
          </Link>
          <Link to="/student/dashboard">
            <Button variant="ghost">Return to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isClosed = project?.status && project.status !== 'Open';
  const isExpired = project?.applicationDeadline ? new Date(project.applicationDeadline) < new Date() : false;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/projects" className="hover:text-blue-600">Marketplace</Link>
        <span>/</span>
        <Link to={`/projects/${project._id}`} className="hover:text-blue-600 truncate max-w-xs">{project.title}</Link>
        <span>/</span>
        <span className="text-slate-800 font-medium">Submit Application</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Project Context Summary */}
        <div className="lg:col-span-1 space-y-6">
          <Card padding="lg" className="border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="primary">{project.category}</Badge>
              <Badge variant="secondary">{project.workMode}</Badge>
            </div>

            <h2 className="text-lg font-bold text-slate-900 leading-snug">{project.title}</h2>
            <p className="text-sm text-slate-500 mt-1 font-medium">{project.companyName}</p>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-500">Budget Range:</span>
                <span className="font-semibold text-slate-900 font-mono">
                  {formatBudgetRange(project.minBudget, project.maxBudget)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Compensation:</span>
                <span className="font-semibold text-slate-900">{project.budgetType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Target Duration:</span>
                <span className="font-semibold text-slate-900">{project.duration}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Available Openings:</span>
                <span className="font-semibold text-slate-900">{project.openings} seat(s)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Deadline:</span>
                <span className="font-semibold text-slate-900">
                  {new Date(project.applicationDeadline).toLocaleDateString()}
                </span>
              </div>
            </div>

            {project.skills && project.skills.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700 mb-2">Required Skills:</p>
                <div className="flex flex-wrap gap-1.5">
                  {project.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[11px] font-medium rounded border border-blue-100"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Right Side: Proposal Submission Form */}
        <div className="lg:col-span-2 space-y-6">
          {error && <ErrorMessage message={error} onDismiss={() => setError('')} />}

          {existingApplication ? (
            <Card padding="lg" className="border-amber-200 bg-amber-50">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-100 text-amber-700 rounded-lg font-bold">ℹ</div>
                <div>
                  <h3 className="text-base font-bold text-amber-900">Active Application Already Submitted</h3>
                  <p className="text-sm text-amber-800 mt-1">
                    You have already submitted an active proposal for this project. Its current status is{' '}
                    <span className="font-semibold underline">{existingApplication.status}</span>.
                  </p>
                  <div className="mt-4 flex gap-3">
                    <Link to="/student/applications">
                      <Button variant="primary" size="sm">Go to My Applications</Button>
                    </Link>
                    <Link to={`/projects/${project._id}`}>
                      <Button variant="outline" size="sm">View Project</Button>
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ) : isClosed || isExpired ? (
            <Card padding="lg" className="border-red-200 bg-red-50">
              <h3 className="text-base font-bold text-red-900">Applications Closed</h3>
              <p className="text-sm text-red-700 mt-1">
                {isExpired
                  ? 'The application deadline for this project has passed.'
                  : `This project is currently marked as ${project.status} and is not accepting proposals.`}
              </p>
              <div className="mt-4">
                <Link to="/projects">
                  <Button variant="outline" size="sm">Explore Open Projects</Button>
                </Link>
              </div>
            </Card>
          ) : (
            <Card padding="lg">
              <div className="mb-6">
                <h1 className="text-xl font-bold text-slate-900">Submit Project Proposal</h1>
                <p className="text-sm text-slate-500 mt-1">
                  Present your technical approach, estimated budget, and timeline to the hiring organization.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label="Your Proposed Budget (INR ₹)"
                    required
                    error={fieldErrors.proposedBudget}
                    hint={`Employer budget range: ${formatBudgetRange(project.minBudget, project.maxBudget)}`}
                  >
                    <Input
                      name="proposedBudget"
                      type="number"
                      placeholder="e.g. 25000"
                      min="0"
                      value={formData.proposedBudget}
                      onChange={handleChange}
                    />
                  </FormField>

                  <FormField
                    label="Estimated Completion Duration"
                    required
                    error={fieldErrors.estimatedDuration}
                    hint="How long will you take to deliver the project?"
                  >
                    <Input
                      name="estimatedDuration"
                      placeholder="e.g. 3 Weeks, 1 Month"
                      value={formData.estimatedDuration}
                      onChange={handleChange}
                    />
                  </FormField>
                </div>

                <FormField
                  label="Proposal & Cover Letter"
                  required
                  error={fieldErrors.coverLetter}
                  hint={`${formData.coverLetter.length}/3000 characters (minimum 20 characters)`}
                >
                  <Textarea
                    name="coverLetter"
                    rows={8}
                    placeholder="Describe how your skills, academic background, and technical experience qualify you for this project. Outline your planned approach and key deliverables..."
                    value={formData.coverLetter}
                    onChange={handleChange}
                  />
                </FormField>

                <FormField
                  label="Relevant Portfolio or GitHub Links (Optional)"
                  error={fieldErrors.relevantLinks}
                  hint="Links to previous relevant projects, repositories, or documentation."
                >
                  <Input
                    name="relevantLinks"
                    placeholder="https://github.com/... or https://portfolio.com/..."
                    value={formData.relevantLinks}
                    onChange={handleChange}
                  />
                </FormField>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <Link to={`/projects/${project._id}`}>
                    <Button type="button" variant="outline">Cancel</Button>
                  </Link>

                  <Button type="submit" variant="primary" isLoading={submitting}>
                    {submitting ? 'Submitting Proposal...' : 'Submit Application'}
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
