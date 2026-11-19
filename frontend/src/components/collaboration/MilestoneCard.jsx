import Badge from '../common/Badge';
import Button from '../common/Button';

export default function MilestoneCard({
  milestone,
  userRole,
  deliverables = [],
  onEdit,
  onSubmitDeliverable,
  onApprove,
}) {
  const isBusiness = userRole === 'business';
  const isStudent = userRole === 'student';

  const statusVariant = {
    'Not Started': 'secondary',
    'In Progress': 'primary',
    Submitted: 'warning',
    Approved: 'success',
    'Revision Requested': 'danger',
  }[milestone.status] || 'secondary';

  // Find if this milestone has any deliverables
  const milestoneDeliverables = deliverables.filter(
    (d) => (d.milestone?._id || d.milestone) === milestone._id
  );
  const latestDeliverable = milestoneDeliverables[milestoneDeliverables.length - 1];

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 hover:border-slate-300 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-full bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200 shrink-0">
            {milestone.sequenceNumber || '#'}
          </span>
          <div>
            <h3 className="text-base font-bold text-slate-800">
              {milestone.title}
            </h3>
            <span className="text-xs text-slate-500">
              Due by: {milestone.dueDate ? new Date(milestone.dueDate).toLocaleDateString() : 'No date set'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={statusVariant} size="sm">
            {milestone.status}
          </Badge>
          {isBusiness && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(milestone)}
              className="text-xs font-medium text-slate-500 hover:text-blue-600 p-1 rounded hover:bg-slate-50"
              title="Edit Milestone"
            >
              Edit
            </button>
          )}
        </div>
      </div>

      {milestone.description && (
        <p className="text-xs text-slate-600 mt-3 leading-relaxed">
          {milestone.description}
        </p>
      )}

      {/* Deliverable summary badge / info */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-500">
          {milestoneDeliverables.length > 0 ? (
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
              Deliverable: <strong className="font-semibold">{latestDeliverable.title}</strong>
              <span className="text-[11px] text-slate-400">(v{latestDeliverable.version || 1})</span>
            </span>
          ) : (
            <span className="text-slate-400 italic">No deliverable submitted yet</span>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {isStudent && milestone.status !== 'Approved' && onSubmitDeliverable && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onSubmitDeliverable(milestone, latestDeliverable)}
            >
              {latestDeliverable ? 'Submit Revision' : 'Submit Deliverable'}
            </Button>
          )}

          {isBusiness && latestDeliverable && milestone.status !== 'Approved' && onApprove && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onApprove(milestone, latestDeliverable)}
            >
              Review Deliverable
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
