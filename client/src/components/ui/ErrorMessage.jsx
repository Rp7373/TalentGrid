export default function ErrorMessage({
  title = 'An error occurred',
  message,
  onRetry = null,
  className = '',
}) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 text-red-500 mt-0.5">
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="flex-1">
          {title && <h5 className="text-sm font-semibold text-red-900">{title}</h5>}
          <div className="text-xs text-red-700 mt-0.5">{message}</div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="flex-shrink-0 text-xs font-semibold text-red-700 hover:text-red-900 underline"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
