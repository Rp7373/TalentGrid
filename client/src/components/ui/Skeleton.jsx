export default function Skeleton({
  variant = 'text', // 'text' | 'circular' | 'rectangular'
  width,
  height,
  className = '',
}) {
  const variants = {
    text: 'h-4 w-full rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-xl',
  };

  const style = {};
  if (width) style.width = width;
  if (height) style.height = height;

  return (
    <div
      style={style}
      className={`animate-pulse bg-slate-200/80 ${variants[variant] || variants.text} ${className}`}
    />
  );
}
