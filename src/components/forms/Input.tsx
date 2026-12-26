import React, { useId } from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftAddon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, leftAddon, className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-[#0F172A] dark:text-slate-200"
          >
            {label}
            {props.required && <span className="text-[#DC4545] ml-0.5" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {leftAddon && (
            <span className="pointer-events-none absolute left-3.5 text-slate-500 dark:text-slate-400">
              {leftAddon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : hint ? hintId : undefined}
            className={cn(
              'w-full h-11 rounded-lg border bg-white dark:bg-[#0F1526] px-3.5 text-[15px] text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors',
              error
                ? 'border-[#DC4545] focus-visible:outline-[#DC4545]'
                : 'border-slate-300 dark:border-[#25304B] hover:border-slate-400 dark:hover:border-[#394A70]',
              leftAddon ? 'pl-10' : undefined,
              'disabled:opacity-60 disabled:cursor-not-allowed',
              className
            )}
            {...props}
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

Input.displayName = 'Input';
