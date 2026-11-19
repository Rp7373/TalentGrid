export default function Badge({
  children,
  variant = 'secondary',
  size = 'md',
  dot = false,
  className = '',
}) {
  const baseStyles = 'inline-flex items-center font-medium rounded-full select-none';

  const variants = {
    primary: 'bg-primary/10 text-primary border border-primary/20',
    secondary: 'bg-slate-100 text-slate-700 border border-slate-200',
    accent: 'bg-accent-subtle text-accent border border-accent/20',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200',
    outline: 'bg-transparent text-slate-600 border border-line',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
  };

  const dotColors = {
    primary: 'bg-primary',
    secondary: 'bg-slate-500',
    accent: 'bg-accent',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    outline: 'bg-slate-400',
  };

  return (
    <span className={`${baseStyles} ${variants[variant] || variants.secondary} ${sizes[size] || sizes.md} ${className}`}>
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant] || 'bg-slate-400'}`} />
      )}
      {children}
    </span>
  );
}
