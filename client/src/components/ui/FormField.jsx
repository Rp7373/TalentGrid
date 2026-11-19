export default function FormField({
  label,
  htmlFor,
  required = false,
  error = '',
  hint = '',
  children,
  className = '',
}) {
  return (
    <div className={`space-y-1.5 w-full ${className}`}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-xs font-semibold text-secondary"
        >
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="text-[11px] text-slate-500">{hint}</p>
      )}
      {error && (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} className="text-[11px] text-red-600 font-medium">
          {error}
        </p>
      )}
    </div>
  );
}
