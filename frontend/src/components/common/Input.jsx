export default function Input({
  type = 'text',
  id,
  name,
  value,
  onChange,
  placeholder,
  disabled = false,
  required = false,
  error = '',
  leftIcon = null,
  rightIcon = null,
  className = '',
  ...props
}) {
  return (
    <div className="relative w-full">
      {leftIcon && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          {leftIcon}
        </div>
      )}
      <input
        type={type}
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-md border bg-white text-slate-800 text-sm transition-colors
          placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600
          disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed
          ${leftIcon ? 'pl-9' : 'pl-3.5'}
          ${rightIcon ? 'pr-9' : 'pr-3.5'}
          py-2
          ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : 'border-slate-300'}
          ${className}
        `}
        {...props}
      />
      {rightIcon && (
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400">
          {rightIcon}
        </div>
      )}
    </div>
  );
}
