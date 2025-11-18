import { useState, useRef, useEffect } from 'react';

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
};

const VARIANT_CLASSES = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
  subtle: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-300',
};

function ActionDropdown({
  label = 'Actions',
  actions = [],
  size = 'md',
  variant = 'primary',
  align = 'right',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const filteredActions = actions.filter(Boolean);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  if (filteredActions.length === 0) {
    return null;
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex items-center gap-2 rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]}`}
      >
        {label}
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div
          className={`absolute mt-2 min-w-[160px] rounded-lg border border-gray-200 bg-white shadow-lg z-30 ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          <ul className="py-1">
            {filteredActions.map((action, index) => (
              <li key={`${action.label}-${index}`}>
                <button
                  type="button"
                  onClick={() => {
                    action.onClick?.();
                    setOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-4 py-2 text-sm text-left transition-colors ${
                    action.danger
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {action.icon && (
                    <span className="inline-flex items-center justify-center">{action.icon}</span>
                  )}
                  {action.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default ActionDropdown;

