import React from 'react';
import { cn } from '../../utils/cn';

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string = string> {
  options: Array<TabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#151F32] border border-slate-200/80 dark:border-[#24324B] overflow-x-auto max-w-full',
        className
      )}
    >
      {options.map((tab) => {
        const isActive = tab.id === value;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer',
              isActive
                ? 'bg-white dark:bg-[#24324B] text-[#14213D] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#14213D] dark:hover:text-slate-200'
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'tabular-nums text-xs',
                  isActive ? 'text-[#3157D5] dark:text-[#93ADFF]' : 'text-slate-500 dark:text-slate-500'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
