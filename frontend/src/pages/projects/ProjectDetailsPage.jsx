import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import {
  getProjectById,
  publishProject,
  unpublishProject,
  closeProject,
  cancelProject,
} from '../../services/project.service';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Modals state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const loadProject = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await getProjectById(id);
      setProject(res.project);
    } catch (err) {
      setError(err.message || 'Failed to load project details.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      loadProject();
    }
  }, [id, loadProject]);

  const isOwner =
    user &&
    project &&
    project.owner &&
    (user._id === project.owner._id || user._id === project.owner);

  const handleApplyClick = () => {
    if (!user) {
      showToast({
        type: 'info',
        message: 'Please sign in with a Student account to apply for project opportunities.',
      });
      return;
    }
    if (user.role !== 'student') {
      showToast({
        type: 'warning',
        message: 'Only registered students and early-career talent can submit proposals.',
      });
      return;
    }
    setShowApplyModal(true);
  };

  const handlePublish = async () => {
    try {
      setIsActionLoading(true);
      await publishProject(id);
      showToast({ type: 'success', message: 'Project published to the marketplace!' });
      await loadProject();
    } catch (err) {
      showToast({ type: 'error', message: err.message || 'Failed to publish project.' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleUnpublish = async () => {
    try {
      setIsActionLoading(true);
      await unpublishProject(id);
      showToast({ type: 'info', message: 'Project moved to drafts.' });
      await loadProject();
    } catch (err) {
      showToast({ type: 'error', message: err.message || 'Failed to unpublish project.' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleConfirmClose = async () => {
    try {
      setIsActionLoading(true);
      await closeProject(id);
      showToast({ type: 'success', message: 'Project closed successfully.' });
      setShowCloseModal(false);
      await loadProject();
    } catch (err) {
      showToast({ type: 'error', message: err.message || 'Failed to close project.' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    try {
      setIsActionLoading(true);
      await cancelProject(id, cancelReason);
      showToast({ type: 'warning', message: 'Project has been cancelled.' });
      setShowCancelModal(false);
      await loadProject();
    } catch (err) {
      showToast({ type: 'error', message: err.message || 'Failed to cancel project.' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Open':
        return <Badge variant="success">Open for Proposals</Badge>;
      case 'Draft':
        return <Badge variant="secondary">Draft Listing</Badge>;
      case 'In Progress':
        return <Badge variant="primary">In Progress</Badge>;
      case 'Closed':
        return <Badge variant="warning">Closed</Badge>;
      case 'Completed':
        return <Badge variant="success">Completed</Badge>;
      case 'Cancelled':
        return <Badge variant="danger">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formattedBudget = () => {
    if (!project) return '';
    if (project.minBudget === project.maxBudget) {
      return `₹${project.minBudget.toLocaleString('en-IN')}`;
    }
    return `₹${project.minBudget.toLocaleString('en-IN')} – ₹${project.maxBudget.toLocaleString('en-IN')}`;
  };

  const content = (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <Link to="/projects" className="text-blue-600 hover:underline font-medium">
            ← Back to Marketplace
          </Link>
          {isOwner && (
            <>
              <span>•</span>
              <Link to="/business/projects" className="text-slate-600 hover:underline">
                My Projects
              </Link>
            </>
          )}
        </div>

        {project && getStatusBadge(project.status)}
      </div>

      {error && <ErrorMessage message={error} />}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : !project ? (
        <Card>
          <div className="text-center py-12">
            <h3 className="text-base font-bold text-slate-800">Project Not Found</h3>
            <p className="text-xs text-slate-500 mt-1">
              The requested project listing could not be found or may have been deleted.
            </p>
            <div className="mt-4">
              <Link to="/projects">
                <Button variant="primary" size="sm">Browse Marketplace</Button>
              </Link>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Header Card */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-semibold">
                    {project.category}
                  </span>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs font-medium text-slate-600">{project.workMode}</span>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs text-slate-500">{project.location}</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {project.title}
                </h1>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <span>Published by</span>
                  <strong className="text-slate-800">
                    {project.companyName || project.owner?.businessProfile?.companyName || 'Verified Employer'}
                  </strong>
                  {project.owner?.businessProfile?.isVerified && (
                    <Badge variant="success" size="sm">Verified Employer</Badge>
                  )}
                  {project.publishedAt && (
                    <span className="text-xs text-slate-400">
                      • {new Date(project.publishedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 min-w-[200px]">
                {isOwner ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/business/projects/${project._id}/edit`}>
                      <Button variant="primary" size="sm">
                        ✏️ Edit Project
                      </Button>
                    </Link>

                    {project.status === 'Draft' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePublish}
                        isLoading={isActionLoading}
                        className="text-green-700 border-green-300 hover:bg-green-50"
                      >
                        Publish
                      </Button>
                    )}

                    {project.status === 'Open' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleUnpublish}
                          isLoading={isActionLoading}
                        >
                          Unpublish
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowCloseModal(true)}
                          className="text-amber-700 border-amber-300 hover:bg-amber-50"
                        >
                          Close
                        </Button>
                      </>
                    )}

                    {project.status !== 'Cancelled' && project.status !== 'Completed' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowCancelModal(true)}
                        className="text-red-600 border-red-300 hover:bg-red-50"
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleApplyClick}
                    disabled={project.status !== 'Open'}
                    className="w-full sm:w-auto font-bold"
                  >
                    {project.status === 'Open' ? 'Apply for Project' : project.status}
                  </Button>
                )}
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
              <div className="p-3 bg-slate-50 rounded-md">
                <span className="text-slate-500 block text-[11px] font-semibold uppercase">Budget</span>
                <span className="text-sm font-bold text-blue-600">{formattedBudget()}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{project.budgetType}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-md">
                <span className="text-slate-500 block text-[11px] font-semibold uppercase">Duration</span>
                <span className="text-sm font-bold text-slate-800">{project.duration}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{project.workMode}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-md">
                <span className="text-slate-500 block text-[11px] font-semibold uppercase">Deadline</span>
                <span className="text-sm font-bold text-slate-800">
                  {new Date(project.applicationDeadline).toLocaleDateString()}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Application Window</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-md">
                <span className="text-slate-500 block text-[11px] font-semibold uppercase">Openings</span>
                <span className="text-sm font-bold text-slate-800">{project.openings} Openings</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{project.experienceLevel}</span>
              </div>
            </div>
          </div>

          {/* Details Body */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column (2/3): Description & Deliverables */}
            <div className="lg:col-span-2 space-y-6">
              {/* Short Summary Card */}
              <Card title="Project Summary">
                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                  {project.summary}
                </p>
              </Card>

              {/* Detailed Scope */}
              <Card title="Detailed Project Description">
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {project.description}
                </div>
              </Card>

              {/* Expected Deliverables */}
              {project.deliverables && project.deliverables.length > 0 && (
                <Card title="Key Deliverables">
                  <ul className="space-y-2 text-sm text-slate-700">
                    {project.deliverables.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold mt-0.5">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Additional Requirements */}
              {project.requirements && (
                <Card title="Additional Requirements & Expectations">
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {project.requirements}
                  </p>
                </Card>
              )}
            </div>

            {/* Right Column (1/3): Skills, Organization & Timeline */}
            <div className="space-y-6">
              {/* Required Skills */}
              <Card title="Required Skills">
                <div className="flex flex-wrap gap-2">
                  {project.skills && project.skills.length > 0 ? (
                    project.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No specific skills listed</span>
                  )}
                </div>
              </Card>

              {/* Timeline Overview */}
              <Card title="Project Timeline">
                <div className="space-y-3 text-xs text-slate-700">
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Application Deadline</span>
                    <strong className="text-slate-800">
                      {new Date(project.applicationDeadline).toLocaleDateString()}
                    </strong>
                  </div>
                  {project.startDate && (
                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-500">Target Start Date</span>
                      <strong className="text-slate-800">
                        {new Date(project.startDate).toLocaleDateString()}
                      </strong>
                    </div>
                  )}
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <span className="text-slate-500">Project Duration</span>
                    <strong className="text-slate-800">{project.duration}</strong>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500">Work Mode</span>
                    <strong className="text-slate-800">{project.workMode}</strong>
                  </div>
                </div>
              </Card>

              {/* Employer Info Card */}
              <Card title="About Employer">
                <div className="space-y-2 text-xs text-slate-600">
                  <h4 className="font-bold text-slate-900 text-sm">
                    {project.companyName || project.owner?.businessProfile?.companyName || 'Verified Employer'}
                  </h4>
                  {project.owner?.businessProfile?.industry && (
                    <p>Industry: {project.owner.businessProfile.industry}</p>
                  )}
                  {project.owner?.businessProfile?.location && (
                    <p>Headquarters: {project.owner.businessProfile.location}</p>
                  )}
                  {project.owner?.businessProfile?.website && (
                    <p>
                      Website:{' '}
                      <a
                        href={project.owner.businessProfile.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        {project.owner.businessProfile.website}
                      </a>
                    </p>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </>
      )}

      {/* Apply Placeholder Modal (Phase 5 Gateway) */}
      <Modal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        title="Submit Project Application"
      >
        <div className="space-y-4 text-sm text-slate-700">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
            <span className="text-xs text-blue-800 font-semibold uppercase block">
              Target Opportunity
            </span>
            <h4 className="text-base font-bold text-slate-900 mt-0.5">
              {project?.title}
            </h4>
            <p className="text-xs text-slate-600 mt-1">
              Budget: <strong>{formattedBudget()}</strong> • Deadline:{' '}
              <strong>{project && new Date(project.applicationDeadline).toLocaleDateString()}</strong>
            </p>
          </div>

          <div className="space-y-2">
            <h5 className="font-semibold text-slate-800">Proposal Submission Gateway</h5>
            <p className="text-xs text-slate-600 leading-relaxed">
              Full application proposal submission, custom budget bids, milestone schedules, and client candidate review are scheduled for implementation in <strong>Phase 5: Application Management</strong>.
            </p>
            <p className="text-xs text-slate-500">
              In the meantime, ensure your student profile has all relevant skills and academic verification completed to boost your profile ranking!
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Link to="/student/profile">
              <Button variant="outline" size="sm" onClick={() => setShowApplyModal(false)}>
                Review Profile
              </Button>
            </Link>
            <Button variant="primary" size="sm" onClick={() => setShowApplyModal(false)}>
              Got it
            </Button>
          </div>
        </div>
      </Modal>

      {/* Close Project Confirmation Modal */}
      <Modal
        isOpen={showCloseModal}
        onClose={() => setShowCloseModal(false)}
        title="Confirm Project Close"
      >
        <div className="space-y-4 text-sm text-slate-700">
          <p>
            Are you sure you want to close <strong>{project?.title}</strong>?
          </p>
          <p className="text-xs text-slate-500">
            Closing this project removes it from public discovery. No further proposals will be accepted.
          </p>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setShowCloseModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmClose}
              isLoading={isActionLoading}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              Confirm Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Cancel Project Confirmation Modal */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Confirm Project Cancellation"
      >
        <div className="space-y-4 text-sm text-slate-700">
          <p>
            Are you sure you want to cancel <strong>{project?.title}</strong>?
          </p>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 block">
              Cancellation Reason (Optional):
            </label>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Scope revised or budget realigned."
              className="w-full text-xs rounded border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setShowCancelModal(false)}>
              Back
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirmCancel}
              isLoading={isActionLoading}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Confirm Cancellation
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );

  if (user) {
    return (
      <DashboardLayout role={user.role} title={project?.title || 'Project Details'}>
        {content}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {content}
      </main>
      <Footer />
    </div>
  );
}
