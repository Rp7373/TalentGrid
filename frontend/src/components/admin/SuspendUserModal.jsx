import { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Textarea from '../common/Textarea';

export default function SuspendUserModal({
  isOpen,
  onClose,
  user,
  onConfirm,
  loading = false,
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!user) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please provide a mandatory reason for account suspension.');
      return;
    }
    setError('');
    onConfirm(user._id, reason.trim());
  };

  const handleClose = () => {
    setReason('');
    setError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Suspend User Account"
      description={`You are about to suspend ${user.name} (${user.email}).`}
      maxWidth="max-w-md"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleSubmit}
            disabled={loading || !reason.trim()}
          >
            {loading ? 'Suspending...' : 'Confirm Suspension'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-xs text-amber-800">
          <span className="font-semibold block mb-0.5">⚠️ Impact of Account Suspension:</span>
          The user will immediately be blocked from logging in or making authenticated requests (HTTP 403). Their existing applications, listings, and project history will be preserved.
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Mandatory Suspension Reason <span className="text-red-500">*</span>
          </label>
          <Textarea
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Terms of Service violation: Unverified academic credentials or fraudulent activities..."
            required
          />
          {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
        </div>
      </form>
    </Modal>
  );
}
