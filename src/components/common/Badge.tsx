import React from 'react';
import { cn } from '../../utils/cn';

export type BadgeVariant = 'neutral' | 'primary' | 'violet' | 'success' | 'warning' | 'error' | 'demo';

export interface BadgeProps {
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral:
    'text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#2B3B57] bg-slate-50 dark:bg-[#1B2840]',
  primary:
    'text-[#2545B8] dark:text-[#93ADFF] border-[#3157D5]/25 dark:border-[#3157D5]/40 bg-[#3157D5]/8 dark:bg-[#3157D5]/18',
  violet:
    'text-[#5B3CC4] dark:text-[#C4B5FD] border-[#7657E8]/25 dark:border-[#7657E8]/40 bg-[#7657E8]/8 dark:bg-[#7657E8]/18',
  success:
    'text-[#117A4F] dark:text-[#6EE7B7] border-[#16A36A]/25 dark:border-[#16A36A]/40 bg-[#16A36A]/8 dark:bg-[#16A36A]/15',
  warning:
    'text-[#9A5B0C] dark:text-[#FCD34D] border-[#E8A23A]/35 dark:border-[#E8A23A]/40 bg-[#E8A23A]/10 dark:bg-[#E8A23A]/15',
  error:
    'text-[#B42323] dark:text-[#FCA5A5] border-[#DC4545]/25 dark:border-[#DC4545]/40 bg-[#DC4545]/8 dark:bg-[#DC4545]/15',
  demo:
    'text-[#14213D] dark:text-slate-200 border-slate-300 dark:border-[#3B4E70] bg-transparent',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  icon,
  children,
  className,
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0',
        variantClasses[variant],
        className
      )}
    >
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
