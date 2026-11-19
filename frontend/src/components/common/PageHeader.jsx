export default function PageHeader({
  title,
  subtitle,
  actions = null,
  breadcrumb = null,
  className = '',
}) {
  return (
    <div className={`pb-6 border-b border-line mb-8 ${className}`}>
      {breadcrumb && <div className="mb-2">{breadcrumb}</div>}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-secondary-light">
              {subtitle}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-3 flex-shrink-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
