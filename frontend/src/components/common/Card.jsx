export default function Card({
  children,
  className = '',
  hoverable = false,
  padding = 'md',
  ...props
}) {
  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={`bg-surface rounded-xl border border-line shadow-card transition-all duration-200
        ${hoverable ? 'hover:shadow-dropdown hover:border-slate-300 transition-all cursor-pointer' : ''}
        ${paddings[padding] || paddings.md}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

Card.Header = function CardHeader({ children, className = '' }) {
  return (
    <div className={`pb-4 border-b border-line flex items-center justify-between ${className}`}>
      {children}
    </div>
  );
};

Card.Body = function CardBody({ children, className = '' }) {
  return <div className={`py-4 ${className}`}>{children}</div>;
};

Card.Footer = function CardFooter({ children, className = '' }) {
  return (
    <div className={`pt-4 border-t border-line flex items-center justify-between ${className}`}>
      {children}
    </div>
  );
};
