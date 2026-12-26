import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  label = 'Loading...',
  size = 'md',
  className,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-2.5 text-slate-600 dark:text-slate-300', className)}
    >
      <Loader2 className={cn('animate-spin text-[#3157D5] dark:text-[#819CFF]', sizes[size])} aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
};
