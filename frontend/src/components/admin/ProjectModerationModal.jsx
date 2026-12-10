import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Textarea from '../common/Textarea';
import Badge from '../common/Badge';
import { formatBudgetRange } from '../../utils';

export default function ProjectModerationModal({
  isOpen,
  onClose,
  project,
  onApprove,
  onReject,
  onRemove,
  onRestore,
  loading = false,
}) {
  const [actionType, setActionType] = useState('approve'); // 'approve' | 'reject' | 'remove' | 'restore'
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (project) {
      if (project.moderationStatus === 'Rejected' || project.moderationStatus === 'Removed') {
        setActionType('restore');
      } else {
        setActionType('approve');
      }
      setReason('');
      setError('');
    }
  }, [project]);

  if (!project) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((actionType === 'reject' || actionType === 'remove') && !reason.trim()) {
      setError(`A mandatory reason is required to ${actionType} this project listing.`);
      return;
    }

    setError('');
    if (actionType === 'approve') onApprove(project._id, reason.trim());
    else if (actionType === 'reject') onReject(project._id, reason.trim());
    else if (actionType === 'remove') onRemove(project._id, reason.trim());
    else if (actionType === 'restore') onRestore(project._id, reason.trim());
  };

  const getModerationBadgeVariant = (status) => {
    switch (status) {
      case 'Approved':
        return 'success';
      case 'Pending Review':
        return 'warning';
      case 'Rejected':
        return 'danger';
      case 'Removed':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Project Listing Moderation"
      description={`Review and moderate listing quality for "${project.title}".`}
      maxWidth="max-w-xl"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant={
              actionType === 'reject' || actionType === 'remove'
                ? 'danger'
                : actionType === 'approve'
                ? 'primary'
                : 'success'
            }
            size="sm"
            onClick={handleSubmit}
            disabled={loading || ((actionType === 'reject' || actionType === 'remove') && !reason.trim())}
          >
            {loading
              ? 'Processing...'
              : actionType === 'approve'
              ? 'Approve Listing'
              : actionType === 'reject'
              ? 'Reject Listing'
              : actionType === 'remove'
              ? 'Remove Listing'
              : 'Restore to Approved'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Project Meta Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-800 text-sm truncate mr-2">
              {project.title}
            </span>
            <Badge variant={getModerationBadgeVariant(project.moderationStatus)} size="sm">
              {project.moderationStatus || 'Approved'}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-2 text-slate-600">
            <div>
              <span className="text-slate-400 block">Employer / Organization:</span>
              <span className="font-medium text-slate-700">
                {project.companyName || project.owner?.name || 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Category & Mode:</span>
              <span className="font-medium text-slate-700">
                {project.category} ({project.workMode})
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Budget:</span>
              <span className="font-medium text-slate-700">
                {formatBudgetRange(project.minBudget, project.maxBudget)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Publication Status:</span>
              <span className="font-medium text-slate-700">{project.status}</span>
            </div>
          </div>
          {project.moderationReason && (
            <div className="mt-2 pt-2 border-t border-slate-200">
              <span className="text-slate-500 font-semibold block">Previous Moderation Note:</span>
              <span className="text-red-700 italic">{project.moderationReason}</span>
            </div>
          )}
        </div>

        {/* Action Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
            Moderation Decision
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => {
                setActionType('approve');
                setError('');
              }}
              className={`p-2 rounded-md border text-xs font-medium transition-colors ${
                actionType === 'approve'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              ✅ Approve
            </button>
            <button
              type="button"
              onClick={() => {
                setActionType('reject');
                setError('');
              }}
              className={`p-2 rounded-md border text-xs font-medium transition-colors ${
                actionType === 'reject'
                  ? 'border-red-600 bg-red-50 text-red-700'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              ❌ Reject
            </button>
            <button
              type="button"
              onClick={() => {
                setActionType('remove');
                setError('');
              }}
              className={`p-2 rounded-md border text-xs font-medium transition-colors ${
                actionType === 'remove'
                  ? 'border-red-600 bg-red-50 text-red-700'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              🚫 Remove
            </button>
            <button
              type="button"
              onClick={() => {
                setActionType('restore');
                setError('');
              }}
              className={`p-2 rounded-md border text-xs font-medium transition-colors ${
                actionType === 'restore'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              🔄 Restore
            </button>
          </div>
        </div>

        {/* Reason / Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            {actionType === 'reject' || actionType === 'remove' ? (
              <>
                Moderation Reason <span className="text-red-500">* (Mandatory)</span>
              </>
            ) : (
              'Audit Note / Reason (Optional)'
            )}
          </label>
          <Textarea
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder={
              actionType === 'reject'
                ? 'Specify why this listing was rejected (e.g. misleading budget, incomplete milestones)...'
                : actionType === 'remove'
                ? 'Specify policy or terms of service violation...'
                : 'Optional audit note...'
            }
            required={actionType === 'reject' || actionType === 'remove'}
          />
          {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
        </div>
      </form>
    </Modal>
  );
}
