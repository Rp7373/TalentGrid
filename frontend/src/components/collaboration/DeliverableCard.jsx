import { useState } from 'react';
import Badge from '../common/Badge';
import Button from '../common/Button';

export default function DeliverableCard({
  deliverable,
  userRole,
  onReview,
  onRevisionSubmit,
}) {
  const [showHistory, setShowHistory] = useState(false);

  const isBusiness = userRole === 'business';
  const isStudent = userRole === 'student';

  const statusVariant = {
    Submitted: 'warning',
    Approved: 'success',
    'Revision Requested': 'danger',
  }[deliverable.status] || 'secondary';

  const hasRevisions = deliverable.revisions && deliverable.revisions.length > 0;

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 hover:border-slate-300 transition-colors space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">
              {deliverable.title}
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
              v{deliverable.version || 1}
            </span>
            <Badge variant={statusVariant} size="sm">
              {deliverable.status}
            </Badge>
          </div>
          <div className="text-xs text-slate-500">
            Linked Milestone: <strong className="font-semibold text-slate-700">{deliverable.milestone?.title || 'Engagement Milestone'}</strong>
            {deliverable.submittedBy && (
              <span> • Submitted by {deliverable.submittedBy.name || 'Student'}</span>
            )}
            <span> • {new Date(deliverable.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {isBusiness && deliverable.status !== 'Approved' && onReview && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onReview(deliverable)}
            >
              Review Deliverable
            </Button>
          )}

          {isStudent && deliverable.status === 'Revision Requested' && onRevisionSubmit && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onRevisionSubmit(deliverable)}
            >
              Submit Revision
            </Button>
          )}
        </div>
      </div>

      {/* Description / Submission notes */}
      {deliverable.description && (
        <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded border border-slate-100 leading-relaxed">
          <span className="font-semibold text-slate-700 block mb-1">Submission Summary:</span>
          {deliverable.description}
        </div>
      )}

      {/* Submission Link */}
      <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 border border-slate-200 text-xs">
        <div className="flex items-center gap-2 truncate">
          <span className="text-slate-400 font-mono">🔗</span>
          <span className="font-semibold text-slate-700">Deliverable URL:</span>
          <a
            href={deliverable.submissionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline truncate max-w-md font-mono"
          >
            {deliverable.submissionUrl}
          </a>
        </div>
        <a
          href={deliverable.submissionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 ml-2 px-2.5 py-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200"
        >
          Open Link ↗
        </a>
      </div>

      {/* Review Feedback if present */}
      {deliverable.feedback && (
        <div className="p-3 rounded-md bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
          <div className="font-bold flex items-center gap-1.5 mb-1 text-amber-800">
            <span>💬 Review Feedback:</span>
          </div>
          <p className="leading-relaxed">{deliverable.feedback}</p>
        </div>
      )}

      {/* Revision History Toggle & Details */}
      {hasRevisions && (
        <div className="pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            className="text-xs font-semibold text-slate-600 hover:text-blue-600 flex items-center gap-1.5"
          >
            <span>{showHistory ? '▼' : '►'}</span>
            <span>Version History ({deliverable.revisions.length} previous revision{deliverable.revisions.length > 1 ? 's' : ''})</span>
          </button>

          {showHistory && (
            <div className="mt-3 space-y-2.5 pl-2 border-l-2 border-slate-200">
              {deliverable.revisions.map((rev, idx) => (
                <div key={idx} className="bg-slate-50 p-2.5 rounded border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">Version {rev.version}</span>
                    <Badge
                      variant={rev.status === 'Approved' ? 'success' : rev.status === 'Revision Requested' ? 'danger' : 'warning'}
                      size="sm"
                    >
                      {rev.status}
                    </Badge>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Submitted: {new Date(rev.submittedAt).toLocaleString()}
                  </div>
                  <div className="truncate">
                    <a
                      href={rev.submissionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-mono text-[11px]"
                    >
                      {rev.submissionUrl}
                    </a>
                  </div>
                  {rev.feedback && (
                    <div className="text-[11px] text-amber-800 bg-amber-50 p-1.5 rounded mt-1">
                      <strong>Feedback:</strong> {rev.feedback}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
