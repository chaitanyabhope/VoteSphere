import React from 'react';
import { cn } from '../../utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  interactive = false,
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'min-w-0 rounded-xl bg-white dark:bg-[#151F32] border border-slate-200/90 dark:border-[#24324B]',
        interactive &&
          'transition-colors duration-150 hover:border-[#3157D5]/45 dark:hover:border-[#7657E8]/55',
        paddingClasses[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
