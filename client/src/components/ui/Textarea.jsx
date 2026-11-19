export default function Textarea({
  id,
  name,
  value,
  onChange,
  rows = 4,
  placeholder,
  disabled = false,
  required = false,
  error = '',
  className = '',
  ...props
}) {
  return (
    <textarea
      id={id}
      name={name}
      rows={rows}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
      className={`w-full rounded-lg border bg-surface text-secondary text-sm transition-colors duration-150
        placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-offset-1 p-3
        disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed
        ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : 'border-line focus:border-accent focus:ring-accent/20'}
        ${className}
      `}
      {...props}
    />
  );
}
