import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';

export default function DeliverableModal({
  isOpen,
  onClose,
  onSubmit,
  milestones = [],
  targetMilestone = null,
  existingDeliverable = null, // if submitting a revision
  engagementId,
  loading = false,
}) {
  const [title, setTitle] = useState('');
  const [milestoneId, setMilestoneId] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const isRevision = Boolean(existingDeliverable);

  useEffect(() => {
    if (existingDeliverable) {
      setTitle(existingDeliverable.title || '');
      setMilestoneId(existingDeliverable.milestone?._id || existingDeliverable.milestone || '');
      setSubmissionUrl('');
      setDescription('');
    } else if (targetMilestone) {
      setTitle(`Deliverable for ${targetMilestone.title}`);
      setMilestoneId(targetMilestone._id);
      setSubmissionUrl('');
      setDescription('');
    } else {
      setTitle('');
      setMilestoneId(milestones[0]?._id || '');
      setSubmissionUrl('');
      setDescription('');
    }
    setError('');
  }, [existingDeliverable, targetMilestone, milestones, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!submissionUrl.trim()) {
      setError('A submission URL (e.g. GitHub repo, Figma link, Google Drive document) is required.');
      return;
    }

    if (!isRevision && !title.trim()) {
      setError('Deliverable title is required.');
      return;
    }

    if (!isRevision && !milestoneId) {
      setError('Please select an associated milestone.');
      return;
    }

    if (isRevision) {
      onSubmit({
        submissionUrl: submissionUrl.trim(),
        description: description.trim(),
      }, existingDeliverable._id);
    } else {
      onSubmit({
        title: title.trim(),
        milestone: milestoneId,
        engagement: engagementId,
        submissionUrl: submissionUrl.trim(),
        description: description.trim(),
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isRevision ? `Submit Revision for v${(existingDeliverable?.version || 1) + 1}` : 'Submit Milestone Deliverable'}
      description={
        isRevision
          ? 'Provide the updated repository, prototype, or documentation link addressing client feedback.'
          : 'Submit your completed milestone assets for client verification and approval.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-200">
            {error}
          </div>
        )}

        {!isRevision ? (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Deliverable Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Frontend React Architecture & Components"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Associated Milestone *
              </label>
              <select
                required
                value={milestoneId}
                onChange={(e) => setMilestoneId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select a milestone</option>
                {milestones.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.sequenceNumber ? `#${m.sequenceNumber} - ` : ''}{m.title} ({m.status})
                  </option>
                ))}
              </select>
            </div>
          </>
        ) : (
          <div className="p-3 bg-slate-50 rounded-md border border-slate-200 text-xs text-slate-700">
            <span className="font-semibold block mb-0.5">Original Deliverable: {existingDeliverable.title}</span>
            <span className="text-slate-500">Current Version: v{existingDeliverable.version || 1}</span>
            {existingDeliverable.feedback && (
              <div className="mt-2 text-amber-800 bg-amber-50 p-2 rounded border border-amber-200">
                <strong>Client Feedback to address:</strong> {existingDeliverable.feedback}
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
            Deliverable URL *
          </label>
          <input
            type="url"
            required
            placeholder="https://github.com/org/repo or https://www.figma.com/..."
            value={submissionUrl}
            onChange={(e) => setSubmissionUrl(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
            Submission Notes & Summary
          </label>
          <textarea
            rows="3"
            placeholder="Summarize the completed deliverables, setup notes, or addressed revisions..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-md border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" loading={loading}>
            {isRevision ? 'Submit Revision' : 'Submit Deliverable'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
