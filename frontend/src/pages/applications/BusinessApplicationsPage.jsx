import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  getBusinessApplications,
  shortlistApplication,
  acceptApplication,
  rejectApplication,
} from '../../services/application.service';
import { getMyProjects } from '../../services/project.service';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Textarea from '../../components/common/Textarea';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import { formatCurrency } from '../../utils';

export default function BusinessApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('All');
  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    shortlisted: 0,
    accepted: 0,
    rejected: 0,
  });
  const [currentTab, setCurrentTab] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Decision Modals State
  const [targetApp, setTargetApp] = useState(null);
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [processingAction, setProcessingAction] = useState(false);

  // Load business projects list for the dropdown
  useEffect(() => {
    const fetchProjectsList = async () => {
      try {
        const res = await getMyProjects({ limit: 50 });
        if (res.success && res.data) {
          setProjects(res.data);
        }
      } catch {
        // Non-blocking
      }
    };
    fetchProjectsList();
  }, []);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const params = {};
      if (currentTab !== 'All') params.status = currentTab;
      if (selectedProjectId !== 'All') params.projectId = selectedProjectId;

      const res = await getBusinessApplications(params);
      if (res.success) {
        setApplications(res.data || []);
        if (res.counts) setCounts(res.counts);
      }
    } catch (err) {
      setError(err.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [currentTab, selectedProjectId]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Quick Action: Shortlist
  const handleShortlist = async (app) => {
    try {
      setProcessingAction(true);
      await shortlistApplication(app._id);
      setSuccessMsg(`Candidate ${app.student?.name} shortlisted successfully.`);
      await fetchApplications();
    } catch (err) {
      setError(err.message || 'Failed to shortlist candidate');
    } finally {
      setProcessingAction(false);
    }
  };

  // Open Accept Modal
  const handleOpenAccept = (app) => {
    setTargetApp(app);
    setAcceptModalOpen(true);
  };

  const handleConfirmAccept = async () => {
    if (!targetApp) return;
    try {
      setProcessingAction(true);
      await acceptApplication(targetApp._id);
      setSuccessMsg(`Application from ${targetApp.student?.name} accepted!`);
      setAcceptModalOpen(false);
      setTargetApp(null);
      await fetchApplications();
    } catch (err) {
      setError(err.message || 'Failed to accept candidate application');
      setAcceptModalOpen(false);
    } finally {
      setProcessingAction(false);
    }
  };

  // Open Reject Modal
  const handleOpenReject = (app) => {
    setTargetApp(app);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!targetApp) return;
    try {
      setProcessingAction(true);
      await rejectApplication(targetApp._id, { reason: rejectReason });
      setSuccessMsg(`Application from ${targetApp.student?.name} rejected.`);
      setRejectModalOpen(false);
      setTargetApp(null);
      await fetchApplications();
    } catch (err) {
      setError(err.message || 'Failed to reject application');
      setRejectModalOpen(false);
    } finally {
      setProcessingAction(false);
    }
  };

  const statusVariant = {
    Pending: 'warning',
    Shortlisted: 'primary',
    Accepted: 'success',
    Rejected: 'danger',
    Withdrawn: 'secondary',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Received Project Proposals</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review candidate qualifications, shortlist competitive proposals, and manage hiring decisions.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/business/projects">
            <Button variant="outline">Manage Projects</Button>
          </Link>
          <Link to="/business/projects/create">
            <Button variant="primary">+ Post New Project</Button>
          </Link>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800 flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg('')} className="text-green-600 hover:text-green-900 font-bold ml-4">✕</button>
        </div>
      )}

      {error && <ErrorMessage message={error} onDismiss={() => setError('')} className="mb-6" />}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <Card padding="md" className="border-slate-200">
          <p className="text-xs text-slate-500 font-medium">Total Proposals Received</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{counts.total}</p>
        </Card>
        <Card padding="md" className="border-amber-200 bg-amber-50/40">
          <p className="text-xs text-amber-700 font-medium">Pending Review</p>
          <p className="text-2xl font-bold text-amber-900 mt-1">{counts.pending}</p>
        </Card>
        <Card padding="md" className="border-blue-200 bg-blue-50/40">
          <p className="text-xs text-blue-700 font-medium">Shortlisted</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">{counts.shortlisted}</p>
        </Card>
        <Card padding="md" className="border-green-200 bg-green-50/40">
          <p className="text-xs text-green-700 font-medium">Accepted Candidates</p>
          <p className="text-2xl font-bold text-green-900 mt-1">{counts.accepted}</p>
        </Card>
      </div>

      {/* Filter Bar: Project Dropdown & Status Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3 mb-6">
        {/* Status Filter Tabs */}
        <div className="flex overflow-x-auto gap-2">
          {['All', 'Pending', 'Shortlisted', 'Accepted', 'Rejected'].map((tab) => (
            <button
              key={tab}
              onClick={() => setCurrentTab(tab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                currentTab === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
              {tab === 'All' && counts.total > 0 && ` (${counts.total})`}
              {tab === 'Pending' && counts.pending > 0 && ` (${counts.pending})`}
              {tab === 'Shortlisted' && counts.shortlisted > 0 && ` (${counts.shortlisted})`}
              {tab === 'Accepted' && counts.accepted > 0 && ` (${counts.accepted})`}
            </button>
          ))}
        </div>

        {/* Project Selector */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 whitespace-nowrap">Filter by Project:</span>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded-md text-xs bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="All">All Projects ({projects.length})</option>
            {projects.map((proj) => (
              <option key={proj._id} value={proj._id}>
                {proj.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" message="Loading candidate proposals..." />
        </div>
      ) : applications.length === 0 ? (
        <Card padding="lg" className="text-center py-12">
          <EmptyState
            title={`No ${currentTab !== 'All' ? currentTab.toLowerCase() : ''} applications`}
            description={
              currentTab === 'All'
                ? 'No student proposals have been submitted to your projects yet.'
                : `No proposals match the current filter "${currentTab}".`
            }
            action={
              currentTab !== 'All' ? (
                <Button variant="outline" onClick={() => setCurrentTab('All')}>
                  Show All Proposals
                </Button>
              ) : null
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const student = app.student || {};
            const profile = student.studentProfile || {};
            const project = app.project || {};
            const isPending = app.status === 'Pending';
            const isShortlisted = app.status === 'Shortlisted';
            const canAct = isPending || isShortlisted;

            return (
              <Card key={app._id} padding="md" className="border-slate-200 hover:border-slate-300 transition-shadow">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Left Column: Candidate & Proposal Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="font-bold text-slate-900 text-sm">{student.name || 'Candidate'}</span>
                      {profile.isVerified ? (
                        <Badge variant="success" size="sm" dot>Verified Student</Badge>
                      ) : (
                        <Badge variant="secondary" size="sm">Independent</Badge>
                      )}
                      <Badge variant={statusVariant[app.status] || 'secondary'} size="sm">
                        {app.status}
                      </Badge>
                      <span className="text-[11px] text-slate-400">
                        Submitted {new Date(app.submittedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500">
                      Applied for:{' '}
                      <Link to={`/projects/${project._id}`} className="font-semibold text-blue-600 hover:underline">
                        {project.title || 'Project'}
                      </Link>
                    </p>

                    {profile.university && (
                      <p className="text-xs text-slate-400 mt-0.5">
                        {profile.university} {profile.programme ? `• ${profile.programme}` : ''}
                      </p>
                    )}

                    {/* Proposal Snippet */}
                    <div className="mt-3 p-3 bg-slate-50 rounded border border-slate-100 text-xs text-slate-700">
                      <p className="text-slate-400 text-[11px] mb-1 font-medium">Cover Letter Snippet:</p>
                      <p className="line-clamp-2 leading-relaxed italic">
                        &quot;{app.coverLetter}&quot;
                      </p>
                    </div>

                    {/* Metadata & Skills */}
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-600">
                      <div>
                        <span className="text-slate-400">Proposed Bid: </span>
                        <span className="font-mono font-bold text-blue-600">
                          {formatCurrency(app.proposedBudget)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Est. Time: </span>
                        <span className="font-medium text-slate-800">{app.estimatedDuration}</span>
                      </div>
                      {profile.skills && profile.skills.length > 0 && (
                        <div className="flex items-center gap-1">
                          <span className="text-slate-400">Skills: </span>
                          <div className="flex flex-wrap gap-1">
                            {profile.skills.slice(0, 3).map((sk, idx) => (
                              <span key={idx} className="px-1.5 py-0.2 bg-slate-200 text-slate-700 text-[10px] rounded">
                                {sk}
                              </span>
                            ))}
                            {profile.skills.length > 3 && (
                              <span className="text-[10px] text-slate-400">+{profile.skills.length - 3}</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex flex-row md:flex-col items-end gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 min-w-[130px]">
                    <Link to={`/applications/${app._id}`} className="w-full">
                      <Button variant="outline" size="sm" className="w-full text-xs">
                        Review Details
                      </Button>
                    </Link>

                    {canAct && (
                      <div className="flex md:flex-col gap-1.5 w-full">
                        {isPending && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full text-xs text-blue-700 border-blue-200 hover:bg-blue-50"
                            onClick={() => handleShortlist(app)}
                            disabled={processingAction}
                          >
                            ★ Shortlist
                          </Button>
                        )}
                        <Button
                          variant="primary"
                          size="sm"
                          className="w-full text-xs bg-green-600 hover:bg-green-700"
                          onClick={() => handleOpenAccept(app)}
                          disabled={processingAction}
                        >
                          ✓ Accept
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full text-xs text-red-600 hover:bg-red-50 border-red-200"
                          onClick={() => handleOpenReject(app)}
                          disabled={processingAction}
                        >
                          ✕ Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Accept Modal */}
      <Modal
        isOpen={acceptModalOpen}
        onClose={() => setAcceptModalOpen(false)}
        title="Accept Candidate"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Accept <strong className="text-slate-900">{targetApp?.student?.name}</strong> for{' '}
            <strong className="text-slate-900">{targetApp?.project?.title}</strong>?
          </p>
          <div className="p-3 bg-green-50 border border-green-200 rounded-md text-xs text-green-800">
            This will mark the application as <strong>Accepted</strong> and reserve 1 opening for this project.
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setAcceptModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleConfirmAccept} loading={processingAction}>
              Confirm Acceptance
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Application"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Provide feedback for candidate <strong className="text-slate-900">{targetApp?.student?.name}</strong>:
          </p>
          <Textarea
            rows={3}
            placeholder="e.g. Technical scope or budget did not align with current project requirements."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmReject} loading={processingAction}>
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
