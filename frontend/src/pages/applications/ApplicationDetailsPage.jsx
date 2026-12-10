import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import {
  getApplicationById,
  withdrawApplication,
  shortlistApplication,
  acceptApplication,
  rejectApplication,
  updateReviewNotes,
} from '../../services/application.service';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Textarea from '../../components/common/Textarea';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { formatCurrency } from '../../utils';

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Business notes state
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  // Modals state
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [processingAction, setProcessingAction] = useState(false);

  const fetchApplication = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getApplicationById(id);
      if (res.success && res.data) {
        setApplication(res.data);
        if (res.data.reviewNotes) {
          setNotes(res.data.reviewNotes);
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load application details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  const isApplicant = application?.student?._id === user?._id || user?.role === 'student';
  const isBusinessOwner = application?.business?._id === user?._id || user?.role === 'business';

  // Handle Save Review Notes
  const handleSaveNotes = async () => {
    try {
      setSavingNotes(true);
      await updateReviewNotes(application._id, notes);
      setActionSuccess('Review notes saved successfully.');
    } catch (err) {
      setError(err.message || 'Failed to save review notes');
    } finally {
      setSavingNotes(false);
    }
  };

  // Handle Shortlist
  const handleShortlist = async () => {
    try {
      setProcessingAction(true);
      await shortlistApplication(application._id, notes);
      setActionSuccess('Candidate has been shortlisted.');
      await fetchApplication();
    } catch (err) {
      setError(err.message || 'Failed to shortlist candidate');
    } finally {
      setProcessingAction(false);
    }
  };

  // Handle Accept
  const handleConfirmAccept = async () => {
    try {
      setProcessingAction(true);
      await acceptApplication(application._id, notes);
      setActionSuccess('Candidate application accepted successfully!');
      setAcceptModalOpen(false);
      await fetchApplication();
    } catch (err) {
      setError(err.message || 'Failed to accept candidate');
      setAcceptModalOpen(false);
    } finally {
      setProcessingAction(false);
    }
  };

  // Handle Reject
  const handleConfirmReject = async () => {
    try {
      setProcessingAction(true);
      await rejectApplication(application._id, { reason: rejectReason, reviewNotes: notes });
      setActionSuccess('Application has been rejected.');
      setRejectModalOpen(false);
      await fetchApplication();
    } catch (err) {
      setError(err.message || 'Failed to reject application');
      setRejectModalOpen(false);
    } finally {
      setProcessingAction(false);
    }
  };

  // Handle Withdraw
  const handleConfirmWithdraw = async () => {
    try {
      setProcessingAction(true);
      await withdrawApplication(application._id);
      setActionSuccess('Your application has been withdrawn.');
      setWithdrawModalOpen(false);
      await fetchApplication();
    } catch (err) {
      setError(err.message || 'Failed to withdraw application');
      setWithdrawModalOpen(false);
    } finally {
      setProcessingAction(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <LoadingSpinner size="lg" message="Loading application details..." />
      </div>
    );
  }

  if (error && !application) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <ErrorMessage message={error} />
        <div className="mt-4">
          <Button variant="outline" onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </div>
    );
  }

  const project = application.project || {};
  const student = application.student || {};
  const studentProfile = student.studentProfile || {};

  const statusVariant = {
    Pending: 'warning',
    Shortlisted: 'primary',
    Accepted: 'success',
    Rejected: 'danger',
    Withdrawn: 'secondary',
  };

  const isPending = application.status === 'Pending';
  const isShortlisted = application.status === 'Shortlisted';
  const canDecide = isBusinessOwner && (isPending || isShortlisted);
  const canWithdraw = isApplicant && (isPending || isShortlisted);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <button onClick={() => navigate(-1)} className="hover:text-blue-600 flex items-center gap-1">
            ← Back
          </button>
          <span>/</span>
          <span className="text-slate-800 font-medium">Application #{application._id.slice(-6)}</span>
        </div>

        <Badge variant={statusVariant[application.status] || 'secondary'} size="lg">
          Status: {application.status}
        </Badge>
      </div>

      {actionSuccess && (
        <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800 flex items-center justify-between">
          <span>{actionSuccess}</span>
          <button onClick={() => setActionSuccess('')} className="text-green-600 hover:text-green-900 font-bold ml-4">✕</button>
        </div>
      )}

      {error && <ErrorMessage message={error} onDismiss={() => setError('')} className="mb-6" />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Proposal Details (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Proposal Card */}
          <Card padding="lg">
            <div className="border-b border-slate-100 pb-4 mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Submitted Proposal</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Submitted on {new Date(application.submittedAt).toLocaleDateString()} at{' '}
                  {new Date(application.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">Proposed Compensation</p>
                <p className="text-lg font-mono font-bold text-blue-600">
                  {formatCurrency(application.proposedBudget)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6 bg-slate-50 p-3 rounded-lg text-xs">
              <div>
                <span className="text-slate-400">Estimated Duration: </span>
                <span className="font-semibold text-slate-800">{application.estimatedDuration}</span>
              </div>
              <div>
                <span className="text-slate-400">Target Project: </span>
                <Link to={`/projects/${project._id}`} className="font-semibold text-blue-600 hover:underline truncate inline-block max-w-[200px]">
                  {project.title}
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-800">Cover Letter & Approach:</h3>
              <div className="p-4 rounded-lg bg-slate-50/70 border border-slate-200 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                {application.coverLetter}
              </div>
            </div>

            {application.relevantLinks && (
              <div className="mt-6 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-700 mb-1.5">Supporting Links / Portfolio:</h3>
                <a
                  href={application.relevantLinks}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline break-all inline-flex items-center gap-1"
                >
                  🔗 {application.relevantLinks}
                </a>
              </div>
            )}

            {/* Rejection notice if present */}
            {application.status === 'Rejected' && application.decisionReason && (
              <div className="mt-6 p-4 rounded-lg bg-red-50 border border-red-200">
                <p className="text-xs font-bold text-red-900 mb-1">Feedback from Organization:</p>
                <p className="text-sm text-red-800">{application.decisionReason}</p>
              </div>
            )}
          </Card>

          {/* Business Private Notes (Only visible to business) */}
          {isBusinessOwner && (
            <Card padding="md" className="border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-slate-900">Internal Business Notes</h3>
                <span className="text-[11px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded">Private (Hidden from student)</span>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                Jot down interview impressions, candidate evaluation notes, or reference checks.
              </p>
              <Textarea
                rows={3}
                placeholder="Write private notes about this candidate..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <div className="mt-3 flex justify-end">
                <Button variant="outline" size="sm" onClick={handleSaveNotes} loading={savingNotes}>
                  Save Notes
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Right Column: Context & Actions (1 col) */}
        <div className="space-y-6">
          {/* Action Card for Business */}
          {isBusinessOwner && (
            <Card padding="md" className="border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Hiring Decision</h3>

              {canDecide ? (
                <div className="space-y-2.5">
                  {isPending && (
                    <Button
                      variant="outline"
                      className="w-full text-xs font-semibold"
                      onClick={handleShortlist}
                      disabled={processingAction}
                    >
                      ★ Shortlist Candidate
                    </Button>
                  )}

                  <Button
                    variant="primary"
                    className="w-full text-xs font-semibold bg-green-600 hover:bg-green-700"
                    onClick={() => setAcceptModalOpen(true)}
                    disabled={processingAction}
                  >
                    ✓ Accept Application
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full text-xs text-red-600 hover:bg-red-50 border-red-200"
                    onClick={() => setRejectModalOpen(true)}
                    disabled={processingAction}
                  >
                    ✕ Reject Application
                  </Button>
                </div>
              ) : (
                <div className="p-3 bg-slate-50 rounded text-xs text-slate-600">
                  This application is in a terminal status: <strong>{application.status}</strong>.
                </div>
              )}
            </Card>
          )}

          {/* Action Card for Student */}
          {isApplicant && canWithdraw && (
            <Card padding="md" className="border-slate-200">
              <h3 className="text-sm font-bold text-slate-900 mb-2">Application Actions</h3>
              <p className="text-xs text-slate-500 mb-4">
                You can withdraw your proposal at any time prior to an employer acceptance.
              </p>
              <Button
                variant="outline"
                className="w-full text-xs text-red-600 hover:bg-red-50 border-red-200"
                onClick={() => setWithdrawModalOpen(true)}
                disabled={processingAction}
              >
                Withdraw Proposal
              </Button>
            </Card>
          )}

          {/* Applicant Profile (Visible to Business) */}
          {isBusinessOwner && (
            <Card padding="md" className="border-slate-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900">Candidate Profile</h3>
                {studentProfile.isVerified ? (
                  <Badge variant="success" size="sm" dot>Verified Student</Badge>
                ) : (
                  <Badge variant="secondary" size="sm">Independent</Badge>
                )}
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{student.name}</p>
                  <p className="text-slate-500">{student.email}</p>
                </div>

                {studentProfile.university && (
                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-slate-400">Institution: </span>
                    <span className="font-medium text-slate-800">{studentProfile.university}</span>
                  </div>
                )}

                {studentProfile.programme && (
                  <div>
                    <span className="text-slate-400">Programme: </span>
                    <span className="font-medium text-slate-800">{studentProfile.programme}</span>
                  </div>
                )}

                {studentProfile.graduationYear && (
                  <div>
                    <span className="text-slate-400">Graduation Year: </span>
                    <span className="font-medium text-slate-800">{studentProfile.graduationYear}</span>
                  </div>
                )}

                {studentProfile.skills && studentProfile.skills.length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-slate-500 mb-1.5 font-medium">Candidate Skills:</p>
                    <div className="flex flex-wrap gap-1">
                      {studentProfile.skills.map((skill, idx) => (
                        <span key={idx} className="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] rounded font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Project Summary Card */}
          <Card padding="md" className="border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-2">Project Overview</h3>
            <div className="space-y-2 text-xs text-slate-600">
              <p className="font-semibold text-slate-800 truncate">{project.title}</p>
              <div>
                <span className="text-slate-400">Category: </span>
                <span className="font-medium text-slate-700">{project.category}</span>
              </div>
              <div>
                <span className="text-slate-400">Work Mode: </span>
                <span className="font-medium text-slate-700">{project.workMode}</span>
              </div>
              <div>
                <span className="text-slate-400">Available Openings: </span>
                <span className="font-semibold text-slate-800">{project.openings} seat(s)</span>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <Link to={`/projects/${project._id}`} className="text-blue-600 hover:underline font-medium text-xs">
                  View Full Project Listing →
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Accept Confirmation Modal */}
      <Modal
        isOpen={acceptModalOpen}
        onClose={() => setAcceptModalOpen(false)}
        title="Accept Candidate Application"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to accept <strong className="text-slate-900">{student.name}</strong> for this project?
          </p>
          <div className="p-3 bg-green-50 border border-green-200 rounded-md text-xs text-green-800">
            This will mark the proposal as <strong>Accepted</strong> and reserve 1 opening for this project.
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

      {/* Reject Confirmation Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Application"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Provide optional feedback to the candidate explaining why this proposal was not selected:
          </p>
          <Textarea
            rows={3}
            placeholder="e.g. Seeking candidate with specific experience in PostgreSQL; budget exceeded allocated scope."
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

      {/* Withdraw Modal */}
      <Modal
        isOpen={withdrawModalOpen}
        onClose={() => setWithdrawModalOpen(false)}
        title="Withdraw Proposal"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to withdraw this application? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setWithdrawModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmWithdraw} loading={processingAction}>
              Confirm Withdrawal
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
