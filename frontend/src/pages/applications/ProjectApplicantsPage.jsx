import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  getProjectApplicants,
  shortlistApplication,
  acceptApplication,
  rejectApplication,
} from '../../services/application.service';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Textarea from '../../components/common/Textarea';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import { formatCurrency } from '../../utils';

export default function ProjectApplicantsPage() {
  const { projectId } = useParams();
  const [projectInfo, setProjectInfo] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [currentTab, setCurrentTab] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modals state
  const [targetApp, setTargetApp] = useState(null);
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [processingAction, setProcessingAction] = useState(false);

  const fetchApplicants = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = currentTab !== 'All' ? { status: currentTab } : {};
      const res = await getProjectApplicants(projectId, params);

      if (res.success) {
        setProjectInfo(res.project);
        setApplicants(res.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load project applicants');
    } finally {
      setLoading(false);
    }
  }, [projectId, currentTab]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  // Quick Action: Shortlist
  const handleShortlist = async (app) => {
    try {
      setProcessingAction(true);
      await shortlistApplication(app._id);
      setSuccessMsg(`Candidate ${app.student?.name} shortlisted successfully.`);
      await fetchApplicants();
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
      setSuccessMsg(`Candidate ${targetApp.student?.name} accepted for project!`);
      setAcceptModalOpen(false);
      setTargetApp(null);
      await fetchApplicants();
    } catch (err) {
      setError(err.message || 'Failed to accept candidate');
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
      await fetchApplicants();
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
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/business/projects" className="hover:text-blue-600">My Projects</Link>
        <span>/</span>
        <span className="text-slate-800 font-medium truncate max-w-sm">
          {projectInfo?.title || 'Project'}
        </span>
        <span>/</span>
        <span className="text-slate-800 font-semibold">Applicants</span>
      </div>

      {/* Project Banner & Capacity Card */}
      {projectInfo && (
        <Card padding="md" className="border-slate-200 mb-6 bg-slate-50/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant={projectInfo.status === 'Open' ? 'success' : 'secondary'} size="sm">
                  {projectInfo.status}
                </Badge>
                <span className="text-xs text-slate-400 font-mono">ID: {projectInfo._id}</span>
              </div>
              <h1 className="text-xl font-bold text-slate-900">{projectInfo.title}</h1>
            </div>

            {/* Capacity Meter */}
            <div className="flex items-center gap-4 bg-white p-3 rounded-lg border border-slate-200 shadow-sm text-xs">
              <div className="text-center">
                <p className="text-slate-400">Total Openings</p>
                <p className="text-base font-bold text-slate-800">{projectInfo.openings}</p>
              </div>
              <div className="h-8 w-px bg-slate-200" />
              <div className="text-center">
                <p className="text-slate-400">Accepted</p>
                <p className="text-base font-bold text-green-600">{projectInfo.acceptedCount}</p>
              </div>
              <div className="h-8 w-px bg-slate-200" />
              <div className="text-center">
                <p className="text-slate-400">Remaining</p>
                <p className={`text-base font-bold ${projectInfo.openingsRemaining === 0 ? 'text-amber-600' : 'text-blue-600'}`}>
                  {projectInfo.openingsRemaining}
                </p>
              </div>
            </div>
          </div>

          {projectInfo.openingsRemaining === 0 && (
            <div className="mt-3 p-2.5 rounded bg-amber-50 border border-amber-200 text-xs text-amber-800">
              ⚠️ <strong>All openings filled:</strong> This project has reached its maximum allocated capacity of{' '}
              {projectInfo.openings} accepted candidate(s). Additional proposals cannot be accepted unless an opening becomes available.
            </div>
          )}
        </Card>
      )}

      {/* Notifications */}
      {successMsg && (
        <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800 flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg('')} className="text-green-600 hover:text-green-900 font-bold ml-4">✕</button>
        </div>
      )}

      {error && <ErrorMessage message={error} onDismiss={() => setError('')} className="mb-6" />}

      {/* Status Filter Tabs */}
      <div className="flex border-b border-slate-200 mb-6 overflow-x-auto">
        {['All', 'Pending', 'Shortlisted', 'Accepted', 'Rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => setCurrentTab(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              currentTab === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Applicants List */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" message="Loading candidate applications..." />
        </div>
      ) : applicants.length === 0 ? (
        <Card padding="lg" className="text-center py-12">
          <EmptyState
            title={`No ${currentTab !== 'All' ? currentTab.toLowerCase() : ''} applicants`}
            description={
              currentTab === 'All'
                ? 'No students have applied to this project listing yet.'
                : `No proposals match the current filter "${currentTab}".`
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {applicants.map((app) => {
            const student = app.student || {};
            const profile = student.studentProfile || {};
            const isPending = app.status === 'Pending';
            const isShortlisted = app.status === 'Shortlisted';
            const canAct = isPending || isShortlisted;

            return (
              <Card key={app._id} padding="md" className="border-slate-200 hover:border-slate-300 transition-shadow">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Left Column: Student Academic & Proposal Profile */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="font-bold text-slate-900 text-base">{student.name}</span>
                      {profile.isVerified ? (
                        <Badge variant="success" size="sm" dot>Verified Student</Badge>
                      ) : (
                        <Badge variant="secondary" size="sm">Independent</Badge>
                      )}
                      <Badge variant={statusVariant[app.status] || 'secondary'} size="sm">
                        {app.status}
                      </Badge>
                      <span className="text-xs text-slate-400">
                        Submitted {new Date(app.submittedAt).toLocaleDateString()}
                      </span>
                    </div>

                    {profile.university && (
                      <p className="text-xs text-slate-500 font-medium">
                        {profile.university} {profile.department ? `• ${profile.department}` : ''}
                      </p>
                    )}

                    {profile.programme && (
                      <p className="text-xs text-slate-400 mt-0.5">
                        Degree: {profile.programme} (Class of {profile.graduationYear || 'N/A'})
                      </p>
                    )}

                    {/* Proposal Snippet */}
                    <div className="mt-3 p-3 bg-slate-50 rounded border border-slate-100 text-xs text-slate-700">
                      <p className="text-slate-400 text-[11px] mb-1 font-medium">Proposal Cover Letter:</p>
                      <p className="line-clamp-3 leading-relaxed">
                        {app.coverLetter}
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
                        <span className="text-slate-400">Duration: </span>
                        <span className="font-medium text-slate-800">{app.estimatedDuration}</span>
                      </div>
                      {profile.skills && profile.skills.length > 0 && (
                        <div className="flex items-center gap-1">
                          <span className="text-slate-400">Skills: </span>
                          <div className="flex flex-wrap gap-1">
                            {profile.skills.map((sk, idx) => (
                              <span key={idx} className="px-1.5 py-0.2 bg-slate-100 text-slate-700 text-[10px] rounded font-medium">
                                {sk}
                              </span>
                            ))}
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
                          disabled={processingAction || projectInfo?.openingsRemaining === 0}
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
        title="Accept Candidate Application"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Accept <strong className="text-slate-900">{targetApp?.student?.name}</strong> for this project?
          </p>
          <div className="p-3 bg-green-50 border border-green-200 rounded-md text-xs text-green-800">
            This will mark the application as <strong>Accepted</strong> and reserve 1 opening.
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
            Provide optional feedback for candidate <strong className="text-slate-900">{targetApp?.student?.name}</strong>:
          </p>
          <Textarea
            rows={3}
            placeholder="e.g. Budget or experience level did not match project requirements."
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
