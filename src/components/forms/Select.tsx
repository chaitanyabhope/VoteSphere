import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, hint, error, options, className, id, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;
    const hintId = `${selectId}-hint`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
          >
            {label}
            {props.required && <span className="text-[#DC4545] ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            className={cn(
              'w-full h-11 appearance-none rounded-lg border bg-white dark:bg-[#0F1526] pl-3.5 pr-10 text-[15px] text-[#0F172A] dark:text-slate-100 transition-colors cursor-pointer',
              error
                ? 'border-[#DC4545] focus-visible:outline-[#DC4545]'
                : 'border-slate-300 dark:border-[#25304B] hover:border-slate-400 dark:hover:border-[#394A70]',
              'disabled:opacity-60 disabled:cursor-not-allowed',
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-slate-400"
            aria-hidden="true"
          />
        </div>

        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-[#DC4545] dark:text-[#F87171]">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-slate-500 dark:text-slate-400">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);

Select.displayName = 'Select';
