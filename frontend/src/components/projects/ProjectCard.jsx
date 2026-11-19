import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';

export default function ProjectCard({
  project,
  onApply,
  onViewDetails,
  showApplyButton = true,
  className = '',
}) {
  const {
    title = 'Full Stack Web App',
    client = 'Company Name',
    budget = '₹20,000',
    duration = '3 weeks',
    skills = ['React', 'Node.js'],
    description = '',
    applicants = 0,
    status = 'open',
  } = project || {};

  return (
    <Card padding="md" className={`flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-start justify-between gap-2">
          <Badge variant="primary" size="sm">
            {duration}
          </Badge>
          <span className="text-sm font-bold text-blue-600">
            {budget}
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold text-slate-800 hover:text-blue-600 transition-colors">
          {title}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">{client}</p>

        {description && (
          <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-2">
            {description}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium text-slate-700 border border-slate-200"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between">
        <span className="text-xs text-slate-500">
          {applicants} {applicants === 1 ? 'applicant' : 'applicants'}
        </span>

        <div className="flex items-center gap-2">
          {onViewDetails && (
            <Button variant="ghost" size="sm" onClick={() => onViewDetails(project)}>
              Details
            </Button>
          )}
          {showApplyButton && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onApply?.(project)}
              disabled={status === 'closed'}
            >
              {status === 'closed' ? 'Closed' : 'Apply'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
