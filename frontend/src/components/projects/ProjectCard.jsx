import { Link } from 'react-router-dom';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { formatCurrency, formatBudgetRange } from '../../utils';

export default function ProjectCard({
  project,
  onApply,
  onViewDetails,
  showApplyButton = true,
  className = '',
}) {
  const {
    _id,
    id,
    title = 'Full Stack Web App',
    category,
    duration = '1-3 Months',
    skills = [],
    summary = '',
    description = '',
    workMode = 'Remote',
    location = 'Remote',
    status = 'Open',
    applicationDeadline,
  } = project || {};

  const projectId = _id || id;
  const client =
    project?.companyName ||
    project?.owner?.businessProfile?.companyName ||
    project?.owner?.name ||
    project?.client ||
    'Verified Employer';

  const applicants = project?.applicantsCount ?? project?.applicants ?? 0;

  const formatBudget = () => {
    if (project?.minBudget !== undefined || project?.maxBudget !== undefined) {
      return formatBudgetRange(project?.minBudget, project?.maxBudget);
    }
    return project?.budget
      ? (typeof project.budget === 'number' ? formatCurrency(project.budget) : project.budget)
      : '₹15,000';
  };

  const formattedDeadline = applicationDeadline
    ? new Date(applicationDeadline).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <Card padding="md" className={`flex flex-col justify-between hover:shadow-md transition-shadow ${className}`}>
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant="primary" size="sm">
              {duration}
            </Badge>
            <Badge variant="outline" size="sm">
              {workMode}
            </Badge>
            {category && (
              <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                {category}
              </span>
            )}
          </div>
          <span className="text-sm font-bold text-blue-600 whitespace-nowrap">
            {formatBudget()}
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold text-slate-800 hover:text-blue-600 transition-colors line-clamp-1">
          {projectId ? (
            <Link to={`/projects/${projectId}`}>{title}</Link>
          ) : (
            title
          )}
        </h3>

        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
          <span className="font-medium text-slate-700">{client}</span>
          <span>•</span>
          <span>{location}</span>
        </div>

        {(summary || description) && (
          <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-2">
            {summary || description}
          </p>
        )}

        {skills && skills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded bg-blue-50 text-[11px] font-medium text-blue-700 border border-blue-100"
              >
                {skill}
              </span>
            ))}
            {skills.length > 4 && (
              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] text-slate-500">
                +{skills.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between">
        <div className="flex flex-col text-[11px] text-slate-500">
          <span>{applicants} {applicants === 1 ? 'applicant' : 'applicants'}</span>
          {formattedDeadline && (
            <span className="text-[10px] text-slate-400">Apply by {formattedDeadline}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {projectId ? (
            <Link to={`/projects/${projectId}`}>
              <Button variant="ghost" size="sm">
                Details
              </Button>
            </Link>
          ) : onViewDetails ? (
            <Button variant="ghost" size="sm" onClick={() => onViewDetails(project)}>
              Details
            </Button>
          ) : null}

          {showApplyButton && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onApply?.(project)}
              disabled={status.toLowerCase() === 'closed' || status.toLowerCase() === 'cancelled'}
            >
              {status.toLowerCase() === 'closed'
                ? 'Closed'
                : status.toLowerCase() === 'cancelled'
                ? 'Cancelled'
                : 'Apply'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
