import React from 'react';
import { cn } from '../../utils/cn';

interface SkeletonProps {
  className?: string;
}

export const SkeletonBlock: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse rounded-md bg-slate-200/80 dark:bg-[#1E2C45]',
        className
      )}
    />
  );
};

export const ElectionCardSkeleton: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl bg-white dark:bg-[#151F32] border border-slate-200/90 dark:border-[#24324B] p-6 space-y-4"
    >
      <div className="flex items-center justify-between gap-4">
        <SkeletonBlock className="h-4 w-28" />
        <SkeletonBlock className="h-4 w-16" />
      </div>
      <div className="space-y-2">
        <SkeletonBlock className="h-6 w-4/5" />
        <SkeletonBlock className="h-4 w-1/2" />
      </div>
      <div className="space-y-2">
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-5/6" />
      </div>
      <div className="pt-4 border-t border-slate-100 dark:border-[#24324B] flex items-center justify-between">
        <SkeletonBlock className="h-4 w-32" />
        <SkeletonBlock className="h-9 w-28" />
      </div>
    </div>
  );
};

export const PageSkeletonLoader: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8" role="status" aria-label="Loading page content">
      <div className="space-y-3 max-w-xl">
        <SkeletonBlock className="h-9 w-3/4" />
        <SkeletonBlock className="h-5 w-full" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ElectionCardSkeleton />
        <ElectionCardSkeleton />
        <ElectionCardSkeleton />
      </div>
    </div>
  );
};
