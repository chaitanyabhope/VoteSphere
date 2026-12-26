import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface DropdownOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

interface DropdownProps {
  label: string;
  options: DropdownOption[];
  align?: 'left' | 'right';
  triggerClassName?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  label,
  options,
  align = 'right',
  triggerClassName,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-[#24324B] bg-white dark:bg-[#151F32] text-sm font-medium text-[#14213D] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1B2840] transition-colors cursor-pointer whitespace-nowrap',
          triggerClassName
        )}
      >
        <span>{label}</span>
        <ChevronDown
          className={cn('h-4 w-4 text-slate-500 transition-transform duration-150', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            'absolute z-40 mt-1.5 min-w-48 rounded-lg border border-slate-200 dark:border-[#24324B] bg-white dark:bg-[#151F32] shadow-lg py-1',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                opt.onSelect();
              }}
              className={cn(
                'w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-sm transition-colors cursor-pointer',
                opt.danger
                  ? 'text-[#DC4545] hover:bg-[#DC4545]/8 dark:hover:bg-[#DC4545]/15'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1B2840]'
              )}
            >
              {opt.icon && <span className="shrink-0" aria-hidden="true">{opt.icon}</span>}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
