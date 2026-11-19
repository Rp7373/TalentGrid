import { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';

export default function ReviewDeliverableModal({
  isOpen,
  onClose,
  onSubmit,
  deliverable = null,
  loading = false,
}) {
  const [decision, setDecision] = useState('Approved');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  if (!deliverable) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (decision === 'Revision Requested' && !feedback.trim()) {
      setError('Feedback is required when requesting revisions to guide the student.');
      return;
    }

    onSubmit({
      status: decision,
      feedback: feedback.trim(),
    }, deliverable._id);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Review Milestone Deliverable"
      description="Inspect submitted work, assess acceptance criteria, and approve or request revisions."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-200">
            {error}
          </div>
        )}

        <div className="p-3 bg-slate-50 rounded-md border border-slate-200 text-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800">{deliverable.title}</span>
            <span className="text-slate-500 font-mono text-[11px]">Version {deliverable.version || 1}</span>
          </div>
          <div className="text-slate-600 truncate">
            <strong>Link:</strong>{' '}
            <a
              href={deliverable.submissionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline font-mono"
            >
              {deliverable.submissionUrl}
            </a>
          </div>
          {deliverable.description && (
            <div className="text-slate-500 text-[11px] pt-1 border-t border-slate-200">
              <strong>Notes:</strong> {deliverable.description}
            </div>
          )}
        </div>

        {/* Decision Radio/Select */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
            Verification Decision *
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label
              className={`p-3 rounded-lg border cursor-pointer transition-colors flex flex-col gap-1 ${
                decision === 'Approved'
                  ? 'border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="reviewDecision"
                  value="Approved"
                  checked={decision === 'Approved'}
                  onChange={() => setDecision('Approved')}
                  className="text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs font-bold text-slate-800">Approve</span>
              </div>
              <span className="text-[11px] text-slate-500 pl-5">
                Work satisfies criteria. Approves the linked milestone.
              </span>
            </label>

            <label
              className={`p-3 rounded-lg border cursor-pointer transition-colors flex flex-col gap-1 ${
                decision === 'Revision Requested'
                  ? 'border-red-500 bg-red-50/60 ring-2 ring-red-500/20'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="reviewDecision"
                  value="Revision Requested"
                  checked={decision === 'Revision Requested'}
                  onChange={() => setDecision('Revision Requested')}
                  className="text-red-600 focus:ring-red-500"
                />
                <span className="text-xs font-bold text-slate-800">Request Revision</span>
              </div>
              <span className="text-[11px] text-slate-500 pl-5">
                Requires modifications before approval can be granted.
              </span>
            </label>
          </div>
        </div>

        {/* Feedback text */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
            Feedback & Verification Comments {decision === 'Revision Requested' ? '*' : '(Optional)'}
          </label>
          <textarea
            rows="3"
            required={decision === 'Revision Requested'}
            placeholder={
              decision === 'Revision Requested'
                ? 'Clearly describe what needs to be changed, fixed, or updated...'
                : 'Praise, observations, or sign-off remarks...'
            }
            value={feedback}
            onChange={(e) => {
              setFeedback(e.target.value);
              setError('');
            }}
            className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant={decision === 'Approved' ? 'primary' : 'danger'}
            size="sm"
            loading={loading}
          >
            Confirm Decision
          </Button>
        </div>
      </form>
    </Modal>
  );
}
