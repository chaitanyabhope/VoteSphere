import React from 'react';
import { Info } from 'lucide-react';
import { cn } from '../../utils/cn';

interface DemoBannerProps {
  title?: string;
  description: string;
  className?: string;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({
  title = 'Development Preview — Demo Data',
  description,
  className,
}) => {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-3 rounded-xl border border-slate-200 dark:border-[#2B3B57] bg-[#EEF2F8]/80 dark:bg-[#151F32] px-4 py-3.5 text-sm',
        className
      )}
    >
      <Info
        className="h-4 w-4 text-[#3157D5] dark:text-[#819CFF] shrink-0 mt-0.5"
        aria-hidden="true"
      />
      <div className="space-y-0.5 min-w-0">
        <p className="font-semibold text-[#14213D] dark:text-slate-100">{title}</p>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{description}</p>
      </div>
    </div>
  );
};
