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
      className={`w-full rounded-md border bg-white text-slate-800 text-sm transition-colors
        placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 p-2.5
        disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed
        ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : 'border-slate-300'}
        ${className}
      `}
      {...props}
    />
  );
}
