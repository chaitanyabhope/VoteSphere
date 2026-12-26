import React from 'react';
import { Card } from '../common/Card';
import { cn } from '../../utils/cn';

export interface StatCardProps {
  label: string;
  value: string | number;
  helperText?: string;
  icon?: React.ReactNode;
  isDemo?: boolean;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  helperText,
  icon,
  isDemo = false,
  className,
}) => {
  return (
    <Card padding="md" className={cn('flex flex-col justify-between gap-4', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
          <p className="text-3xl font-bold tracking-tight text-[#14213D] dark:text-white tabular-nums font-[var(--font-display)]">
            {value}
          </p>
        </div>
        {icon && (
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2F8] dark:bg-[#1B2840] text-[#3157D5] dark:text-[#819CFF] shrink-0">
            {icon}
          </div>
        )}
      </div>

      {(helperText || isDemo) && (
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-[#24324B]">
          <span className="truncate">{helperText ?? 'Preview metric'}</span>
          {isDemo && <span className="font-semibold tracking-wide shrink-0 text-slate-600 dark:text-slate-300">DEMO DATA</span>}
        </div>
      )}
    </Card>
  );
};
