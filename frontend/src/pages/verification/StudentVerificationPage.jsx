import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import FormField from '../../components/common/FormField';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import useToast from '../../hooks/useToast';
import { getStudentProfile } from '../../services/profile.service';
import {
  submitVerificationRequest,
  getMyVerificationRequests,
  getAuthorizedUniversities,
} from '../../services/verification.service';

export default function StudentVerificationPage() {
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [authorizedUniversities, setAuthorizedUniversities] = useState([]);
  const [selectedUniversityId, setSelectedUniversityId] = useState('');
  const [error, setError] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [formData, setFormData] = useState({
    institutionName: '',
    registrationNumber: '',
    programme: '',
    department: '',
    admissionYear: '',
    graduationYear: '',
  });

  async function loadData() {
    try {
      setIsLoading(true);
      setError(null);
      const [profileData, requestsData, univsData] = await Promise.all([
        getStudentProfile(),
        getMyVerificationRequests(),
        getAuthorizedUniversities().catch(() => ({ universities: [] })),
      ]);

      const user = profileData.user;
      const sp = user.studentProfile || {};
      const univList = univsData.universities || [];

      setProfile(user);
      setRequests(requestsData.requests || []);
      setAuthorizedUniversities(univList);

      const existingUniv = sp.university || '';
      // Find matching university in list if any
      const matchingUniv = univList.find(
        (u) => u.institutionName?.toLowerCase() === existingUniv.toLowerCase()
      );

      if (matchingUniv) {
        setSelectedUniversityId(matchingUniv._id);
      }

      setFormData({
        institutionName: existingUniv,
        registrationNumber: sp.registrationNumber || '',
        programme: sp.programme || '',
        department: sp.department || '',
        admissionYear: sp.admissionYear || '',
        graduationYear: sp.graduationYear || '',
      });
    } catch (err) {
      setError(err.message || 'Failed to load verification status.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleUniversitySelect = (e) => {
    const univId = e.target.value;
    setSelectedUniversityId(univId);
    const chosen = authorizedUniversities.find((u) => u._id === univId);
    if (chosen) {
      setFormData((prev) => ({
        ...prev,
        institutionName: chosen.institutionName,
      }));
    }
  };

  const handleOpenConfirm = (e) => {
    e.preventDefault();
    if (
      (!selectedUniversityId && !formData.institutionName.trim()) ||
      !formData.registrationNumber.trim() ||
      !formData.programme.trim() ||
      !formData.department.trim() ||
      !formData.admissionYear ||
      !formData.graduationYear
    ) {
      showToast({ type: 'error', message: 'Please fill in all required academic fields.' });
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = async () => {
    setShowConfirmModal(false);
    setIsSubmitting(true);
    try {
      await submitVerificationRequest({
        universityId: selectedUniversityId || undefined,
        institutionName: formData.institutionName.trim(),
        registrationNumber: formData.registrationNumber.trim(),
        programme: formData.programme.trim(),
        department: formData.department.trim(),
        admissionYear: Number(formData.admissionYear),
        graduationYear: Number(formData.graduationYear),
      });

      showToast({
        type: 'success',
        message: 'Verification request submitted successfully to your university.',
      });

      await loadData();
    } catch (err) {
      showToast({ type: 'error', message: err.message || 'Failed to submit verification request.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentStatus = profile?.studentProfile?.verificationStatus || 'Not Submitted';
  const isVerified = profile?.studentProfile?.isVerified || currentStatus === 'Approved';
  const hasPending = currentStatus === 'Pending' || requests.some((r) => r.status === 'Pending');

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return <Badge variant="success">Approved</Badge>;
      case 'Pending':
        return <Badge variant="warning">Pending Review</Badge>;
      case 'Rejected':
        return <Badge variant="danger">Rejected</Badge>;
      default:
        return <Badge variant="secondary">Not Submitted</Badge>;
    }
  };

  return (
    <DashboardLayout role="student" title="University Verification">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Student University Verification</h1>
            <p className="text-sm text-slate-500">
              Obtain an official academic verification badge from your institution to increase client trust.
            </p>
          </div>
          <Link to="/student/profile">
            <Button variant="outline" size="sm">Back to Profile</Button>
          </Link>
        </div>

        {error && <ErrorMessage message={error} />}

        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            {/* Status Overview Card */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${
                      isVerified
                        ? 'bg-green-100 text-green-700'
                        : hasPending
                        ? 'bg-amber-100 text-amber-700'
                        : currentStatus === 'Rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isVerified ? '✓' : hasPending ? '⏳' : currentStatus === 'Rejected' ? '✕' : 'ℹ'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                        Current Status:
                      </span>
                      {getStatusBadge(currentStatus)}
                    </div>
                    <p className="text-sm text-slate-700 mt-1 font-medium">
                      {isVerified
                        ? 'Your enrollment status has been officially verified by your university verifier.'
                        : hasPending
                        ? 'Your verification request is currently awaiting review by your institution.'
                        : currentStatus === 'Rejected'
                        ? 'Your previous verification request was rejected. You may submit a corrected request below.'
                        : 'You have not yet submitted a verification request for your university.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rejection Banner */}
              {currentStatus === 'Rejected' && profile?.studentProfile?.verificationRejectionReason && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
                  <span className="text-xs font-bold text-red-800 uppercase tracking-wider block mb-1">
                    Rejection Feedback from University Verifier:
                  </span>
                  <p className="text-sm text-red-700">
                    &quot;{profile.studentProfile.verificationRejectionReason}&quot;
                  </p>
                </div>
              )}
            </div>

            {/* Submission Form (Shown if not verified and not pending) */}
            {!isVerified && !hasPending && (
              <Card title="Submit University Verification Request">
                <form onSubmit={handleOpenConfirm} className="space-y-4">
                  <p className="text-xs text-slate-500">
                    Please provide accurate academic enrollment details. Authorized verification officers from your institution will cross-reference this information with university records.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      label="Target Authorized University"
                      required
                      helpText={
                        authorizedUniversities.length === 0
                          ? 'No authorized universities registered yet.'
                          : 'Select your institution from officially authorized university partners.'
                      }
                    >
                      {authorizedUniversities.length > 0 ? (
                        <Select
                          id="universitySelect"
                          name="universitySelect"
                          value={selectedUniversityId}
                          onChange={handleUniversitySelect}
                          placeholder="-- Select Authorized University --"
                          options={authorizedUniversities.map((u) => ({
                            value: u._id,
                            label: `${u.institutionName}${u.location ? ` (${u.location})` : ''}`,
                          }))}
                          required
                        />
                      ) : (
                        <Input
                          value={formData.institutionName}
                          onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                          placeholder="e.g. Lovely Professional University"
                          required
                        />
                      )}
                    </FormField>
                    <FormField label="Enrollment / Registration Number" required>
                      <Input
                        value={formData.registrationNumber}
                        onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                        placeholder="e.g. 12519920"
                        required
                      />
                    </FormField>
                    <FormField label="Degree / Programme" required>
                      <Input
                        value={formData.programme}
                        onChange={(e) => setFormData({ ...formData, programme: e.target.value })}
                        placeholder="e.g. B.Tech Computer Science & Engineering"
                        required
                      />
                    </FormField>
                    <FormField label="Department / School" required>
                      <Input
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        placeholder="e.g. School of Computer Science"
                        required
                      />
                    </FormField>
                    <FormField label="Admission Year" required>
                      <Input
                        type="number"
                        min="1990"
                        max="2099"
                        value={formData.admissionYear}
                        onChange={(e) => setFormData({ ...formData, admissionYear: e.target.value })}
                        placeholder="e.g. 2022"
                        required
                      />
                    </FormField>
                    <FormField label="Expected Graduation Year" required>
                      <Input
                        type="number"
                        min="1990"
                        max="2099"
                        value={formData.graduationYear}
                        onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                        placeholder="e.g. 2026"
                        required
                      />
                    </FormField>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Button type="submit" variant="primary" isLoading={isSubmitting}>
                      Submit Verification Request
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {/* Request History Table */}
            <Card title="Verification Request History">
              {requests.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase font-semibold">
                      <tr>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Institution</th>
                        <th className="py-3 px-4">Registration No.</th>
                        <th className="py-3 px-4">Programme</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Reviewed By</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {requests.map((req) => (
                        <tr key={req._id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                            {new Date(req.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-800">{req.institutionName}</td>
                          <td className="py-3 px-4 font-mono text-xs">{req.registrationNumber}</td>
                          <td className="py-3 px-4 text-xs text-slate-600">{req.programme}</td>
                          <td className="py-3 px-4">{getStatusBadge(req.status)}</td>
                          <td className="py-3 px-4 text-xs text-slate-500">
                            {req.reviewedByName || (req.status === 'Pending' ? 'Pending Review' : '—')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-400 italic">No past verification requests submitted yet.</p>
              )}
            </Card>
          </>
        )}

        {/* Confirmation Modal */}
        <Modal
          isOpen={showConfirmModal}
          onClose={() => setShowConfirmModal(false)}
          title="Confirm Verification Request Submission"
        >
          <div className="space-y-4 text-sm text-slate-700">
            <p>
              Are you sure you want to submit your verification request with the following details?
            </p>
            <div className="bg-slate-50 p-3 rounded-md text-xs space-y-1">
              <div><strong>Institution:</strong> {formData.institutionName}</div>
              <div><strong>Registration No:</strong> {formData.registrationNumber}</div>
              <div><strong>Programme:</strong> {formData.programme} ({formData.department})</div>
              <div><strong>Years:</strong> {formData.admissionYear} – {formData.graduationYear}</div>
            </div>
            <p className="text-xs text-slate-500">
              Once submitted, you cannot edit this request while it is pending review.
            </p>
            <div className="flex justify-end gap-2 pt-3">
              <Button variant="outline" size="sm" onClick={() => setShowConfirmModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleConfirmSubmit} isLoading={isSubmitting}>
                Confirm & Submit
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
