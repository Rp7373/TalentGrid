export default function Card({
  children,
  className = '',
  hoverable = false,
  padding = 'md',
  ...props
}) {
  const paddings = {
    none: 'p-0',
    sm: 'p-3 sm:p-4',
    md: 'p-4 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  return (
    <div
      className={`bg-white rounded-lg border border-slate-200 shadow-sm
        ${hoverable ? 'hover:border-blue-300 hover:shadow transition-all cursor-pointer' : ''}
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
    <div className={`pb-3 border-b border-slate-200 flex items-center justify-between ${className}`}>
      {children}
    </div>
  );
};

Card.Body = function CardBody({ children, className = '' }) {
  return <div className={`py-3 ${className}`}>{children}</div>;
};

Card.Footer = function CardFooter({ children, className = '' }) {
  return (
    <div className={`pt-3 border-t border-slate-200 flex items-center justify-between ${className}`}>
      {children}
    </div>
  );
};
