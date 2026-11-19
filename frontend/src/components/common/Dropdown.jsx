import { useState, useRef, useEffect } from 'react';

export default function Dropdown({
  trigger,
  children,
  align = 'right',
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const alignments = {
    left: 'left-0',
    right: 'right-0',
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <div onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
        {trigger}
      </div>

      {isOpen && (
        <div
          className={`absolute ${alignments[align] || alignments.right} mt-2 w-56 rounded-xl bg-surface shadow-dropdown border border-line z-40 py-1.5 focus:outline-none animate-in fade-in zoom-in-95 duration-100 ${className}`}
          role="menu"
        >
          <div onClick={() => setIsOpen(false)}>{children}</div>
        </div>
      )}
    </div>
  );
}

Dropdown.Item = function DropdownItem({ children, onClick, icon, danger = false }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-left transition-colors
        ${danger ? 'text-red-600 hover:bg-red-50' : 'text-secondary hover:bg-surface-subtle hover:text-primary'}
      `}
    >
      {icon && <span className="flex-shrink-0 text-slate-400">{icon}</span>}
      <span className="truncate">{children}</span>
    </button>
  );
};

Dropdown.Divider = function DropdownDivider() {
  return <div className="my-1 border-t border-line" />;
};
