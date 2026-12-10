import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { formatCurrency } from '../../utils';

export default function ApplicationCard({
  application,
  onShortlist,
  onSelect,
  onReject,
  className = '',
}) {
  const {
    name = 'Applicant Name',
    verified = false,
    institution = 'University',
    project = 'Project Title',
    proposed = 20000,
    appliedAt = 'Recently',
    rating = '5.0 ★',
    status = 'pending',
  } = application || {};

  const statusBadges = {
    pending: <Badge variant="warning" size="sm">Pending</Badge>,
    shortlisted: <Badge variant="primary" size="sm">Shortlisted</Badge>,
    accepted: <Badge variant="success" size="sm">Accepted</Badge>,
    rejected: <Badge variant="danger" size="sm">Rejected</Badge>,
  };

  return (
    <Card padding="md" className={`flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-start justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800">{name}</h4>
            <p className="text-xs text-slate-500">{institution}</p>
          </div>
          <div className="flex items-center gap-1.5">
            {verified ? (
              <Badge variant="success" size="sm" dot>Verified</Badge>
            ) : (
              <Badge variant="secondary" size="sm">Independent</Badge>
            )}
            {status !== 'pending' && statusBadges[status]}
          </div>
        </div>

        <div className="mt-3 p-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs space-y-1">
          <p className="text-[11px] text-slate-500">Project Proposal:</p>
          <p className="font-semibold text-slate-800 truncate">{project}</p>
          <div className="flex justify-between items-center pt-1">
            <span className="text-slate-500">
              Bid: <strong className="text-blue-600 font-mono">{typeof proposed === 'number' ? formatCurrency(proposed) : proposed}</strong>
            </span>
            <span className="text-amber-600 font-semibold">{rating}</span>
          </div>
          <p className="text-[10px] text-slate-400 pt-0.5">Submitted {appliedAt}</p>
        </div>
      </div>

      {(onShortlist || onSelect || onReject) && (
        <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
          {onReject && (
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 hover:bg-red-50 text-xs flex-1"
              onClick={() => onReject(application)}
            >
              Reject
            </Button>
          )}
          {onShortlist && (
            <Button
              variant="outline"
              size="sm"
              className="text-xs flex-1"
              onClick={() => onShortlist(application)}
            >
              Shortlist
            </Button>
          )}
          {onSelect && (
            <Button
              variant="primary"
              size="sm"
              className="text-xs flex-1"
              onClick={() => onSelect(application)}
            >
              Select
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
