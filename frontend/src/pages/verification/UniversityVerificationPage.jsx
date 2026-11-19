import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Textarea from '../../components/common/Textarea';
import FormField from '../../components/common/FormField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import useToast from '../../hooks/useToast';
import {
  getAllUniversityRequests,
  approveRequest,
  rejectRequest,
} from '../../services/verification.service';
import { getUniversityProfile } from '../../services/profile.service';

export default function UniversityVerificationPage() {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('Pending');
  const [requests, setRequests] = useState([]);
  const [institutionName, setInstitutionName] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals state
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const univData = await getUniversityProfile();
      const instName = univData.user?.universityProfile?.institutionName || '';
      const authorized = !!univData.user?.universityProfile?.isAuthorized;
      setInstitutionName(instName);
      setIsAuthorized(authorized);

      if (authorized) {
        const reqData = await getAllUniversityRequests(activeTab === 'All' ? '' : activeTab);
        setRequests(reqData.requests || []);
      } else {
        setRequests([]);
      }
    } catch (err) {
      setError(err.message || 'Failed to load verification requests.');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenApprove = (req) => {
    setSelectedRequest(req);
    setShowApproveModal(true);
  };

  const handleConfirmApprove = async () => {
    if (!selectedRequest) return;
    setIsProcessing(true);
    try {
      await approveRequest(selectedRequest._id);
      showToast({
        type: 'success',
        message: `Student verification for ${selectedRequest.studentName} has been approved.`,
      });
      setShowApproveModal(false);
      setSelectedRequest(null);
      await loadData();
    } catch (err) {
      showToast({ type: 'error', message: err.message || 'Failed to approve request.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenReject = (req) => {
    setSelectedRequest(req);
    setRejectionReason('');
    setShowRejectModal(true);
  };

  const handleConfirmReject = async () => {
    if (!selectedRequest) return;
    if (!rejectionReason.trim() || rejectionReason.trim().length < 5) {
      showToast({ type: 'error', message: 'Please provide a valid rejection reason (at least 5 characters).' });
      return;
    }

    setIsProcessing(true);
    try {
      await rejectRequest(selectedRequest._id, rejectionReason.trim());
      showToast({
        type: 'success',
        message: `Verification request for ${selectedRequest.studentName} has been rejected.`,
      });
      setShowRejectModal(false);
      setSelectedRequest(null);
      await loadData();
    } catch (err) {
      showToast({ type: 'error', message: err.message || 'Failed to reject request.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleViewDetails = (req) => {
    setSelectedRequest(req);
    setShowDetailModal(true);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return <Badge variant="success">Approved</Badge>;
      case 'Pending':
        return <Badge variant="warning">Pending</Badge>;
      case 'Rejected':
        return <Badge variant="danger">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout role="university" title="Verification Management">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Student Verification Management</h1>
            <p className="text-sm text-slate-500">
              Review and process student verification submissions for{' '}
              <strong className="text-slate-700">{institutionName || 'your institution'}</strong>.
            </p>
          </div>
          <Link to="/university/profile">
            <Button variant="outline" size="sm">University Profile</Button>
          </Link>
        </div>

        {error && <ErrorMessage message={error} />}

        {!isAuthorized ? (
          <Card>
            <div className="text-center py-12 px-4 space-y-4">
              <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                ⚠️
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-base font-bold text-slate-800">Verification Authority Pending Approval</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Your university representative account for <strong>{institutionName || 'your institution'}</strong> has not yet been granted verification authorization by platform administrators.
                </p>
                <p className="text-xs text-slate-500">
                  Newly registered university accounts are set to unauthorized by default for platform security. Once an administrator provisions authority for your account via the administration console, your institutional verification queue and review controls will be automatically enabled.
                </p>
              </div>
              <div className="pt-2">
                <Link to="/university/profile">
                  <Button variant="outline" size="sm">Review Institution Profile</Button>
                </Link>
              </div>
            </div>
          </Card>
        ) : (
          <>
            {/* Tab Filters */}
            <div className="flex border-b border-slate-200 gap-2">
              {['Pending', 'Approved', 'Rejected', 'All'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
                    activeTab === tab
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                  }`}
                >
                  {tab} Requests
                </button>
              ))}
            </div>

            {isLoading ? (
              <div className="flex justify-center py-16">
                <LoadingSpinner size="lg" />
              </div>
            ) : requests.length === 0 ? (
              <Card>
                <EmptyState
                  title={`No ${activeTab} verification requests`}
                  description={`There are currently no verification requests under "${activeTab}" status for ${institutionName}.`}
                />
              </Card>
            ) : (
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Registration No.</th>
                    <th className="py-3 px-4">Programme / Dept</th>
                    <th className="py-3 px-4">Cohort</th>
                    <th className="py-3 px-4">Submitted</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requests.map((req) => (
                    <tr key={req._id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{req.studentName}</div>
                        <div className="text-xs text-slate-500">{req.studentEmail}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-medium text-slate-800">
                        {req.registrationNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-800 font-medium">{req.programme}</div>
                        <div className="text-xs text-slate-500">{req.department}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {req.admissionYear} – {req.graduationYear}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(req.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        {getStatusBadge(req.status)}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(req)}
                        >
                          View
                        </Button>
                        {req.status === 'Pending' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:bg-red-50"
                              onClick={() => handleOpenReject(req)}
                            >
                              Reject
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleOpenApprove(req)}
                            >
                              Approve
                            </Button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
          </>
        )}

        {/* View Details Modal */}
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title="Student Verification Request Details"
        >
          {selectedRequest && (
            <div className="space-y-4 text-sm text-slate-700">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-md text-xs">
                <div>
                  <span className="text-slate-500 block">Student Name</span>
                  <span className="font-semibold text-slate-800 text-sm">{selectedRequest.studentName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Student Email</span>
                  <span className="font-semibold text-slate-800">{selectedRequest.studentEmail}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Registration Number</span>
                  <span className="font-mono font-semibold text-slate-800">{selectedRequest.registrationNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Status</span>
                  <span>{getStatusBadge(selectedRequest.status)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Degree / Programme</span>
                  <span className="font-semibold text-slate-800">{selectedRequest.programme}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Department</span>
                  <span className="font-semibold text-slate-800">{selectedRequest.department}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Admission Year</span>
                  <span className="text-slate-800">{selectedRequest.admissionYear}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Expected Graduation</span>
                  <span className="text-slate-800">{selectedRequest.graduationYear}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-500 block">Submission Date</span>
                  <span className="text-slate-800">{new Date(selectedRequest.createdAt).toLocaleString()}</span>
                </div>
                {selectedRequest.reviewedByName && (
                  <div className="col-span-2 pt-2 border-t border-slate-200">
                    <span className="text-slate-500 block">Reviewed By</span>
                    <span className="text-slate-800 font-medium">
                      {selectedRequest.reviewedByName} on {new Date(selectedRequest.reviewedAt).toLocaleString()}
                    </span>
                  </div>
                )}
                {selectedRequest.rejectionReason && (
                  <div className="col-span-2 p-2 bg-red-100 rounded text-red-800">
                    <span className="font-bold block">Rejection Reason:</span>
                    <span>{selectedRequest.rejectionReason}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => setShowDetailModal(false)}>
                  Close
                </Button>
                {selectedRequest.status === 'Pending' && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => {
                        setShowDetailModal(false);
                        handleOpenReject(selectedRequest);
                      }}
                    >
                      Reject
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setShowDetailModal(false);
                        handleOpenApprove(selectedRequest);
                      }}
                    >
                      Approve
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </Modal>

        {/* Approve Confirmation Modal */}
        <Modal
          isOpen={showApproveModal}
          onClose={() => setShowApproveModal(false)}
          title="Approve Student Verification"
        >
          {selectedRequest && (
            <div className="space-y-4 text-sm text-slate-700">
              <p>
                Are you sure you want to approve university verification for{' '}
                <strong className="text-slate-900">{selectedRequest.studentName}</strong> (
                <span className="font-mono">{selectedRequest.registrationNumber}</span>)?
              </p>
              <p className="text-xs text-slate-500">
                This action will grant the student an official &quot;Verified Student&quot; academic badge on their public profile and project proposals.
              </p>
              <div className="flex justify-end gap-2 pt-3">
                <Button variant="outline" size="sm" onClick={() => setShowApproveModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" onClick={handleConfirmApprove} isLoading={isProcessing}>
                  Confirm Approval
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Reject Modal with Mandatory Reason */}
        <Modal
          isOpen={showRejectModal}
          onClose={() => setShowRejectModal(false)}
          title="Reject Verification Request"
        >
          {selectedRequest && (
            <div className="space-y-4 text-sm text-slate-700">
              <p>
                Provide a reason for rejecting{' '}
                <strong className="text-slate-900">{selectedRequest.studentName}</strong>&apos;s request.
                The reason will be communicated to the student so they can correct their submission.
              </p>
              <FormField label="Rejection Reason" required helper="Minimum 5 characters. Explain what credential could not be verified.">
                <Textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Registration number does not match current enrollment records for B.Tech CSE cohort."
                  required
                />
              </FormField>
              <div className="flex justify-end gap-2 pt-3">
                <Button variant="outline" size="sm" onClick={() => setShowRejectModal(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="bg-red-600 hover:bg-red-700 text-white"
                  onClick={handleConfirmReject}
                  isLoading={isProcessing}
                >
                  Confirm Rejection
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
