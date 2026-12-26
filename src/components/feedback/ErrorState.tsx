import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '../common/Button';

interface ErrorStateProps {
  title?: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to load content',
  description,
  retryLabel = 'Try again',
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center text-center rounded-xl border border-[#DC4545]/25 dark:border-[#DC4545]/35 bg-[#DC4545]/5 dark:bg-[#DC4545]/10 px-6 py-10"
    >
      <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#DC4545]/12 text-[#DC4545] dark:text-[#FCA5A5]">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-[#14213D] dark:text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {description}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-5">
          {retryLabel}
        </Button>
      )}
    </div>
  );
};
