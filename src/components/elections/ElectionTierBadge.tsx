import React from 'react';
import { ShieldCheck, Users } from 'lucide-react';
import type { ElectionDoc } from '../../types/firebase';
import { isHotElection, isMainElection } from '../../utils/liveElection';
import { cn } from '../../utils/cn';

interface ElectionTierBadgeProps {
  election: Pick<ElectionDoc, 'electionTier' | 'isFeatured' | 'isImportant' | 'importanceTag'>;
  size?: 'sm' | 'md';
  className?: string;
}

export const ElectionTierBadge: React.FC<ElectionTierBadgeProps> = ({
  election,
  size = 'sm',
  className,
}) => {
  const isMain = isMainElection(election);
  const isHot = isHotElection(election);

  if (isMain && isHot) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-md font-semibold tracking-tight whitespace-nowrap border border-orange-400/50 bg-gradient-to-r from-orange-500/15 via-amber-500/15 to-red-500/15 text-orange-700 dark:border-orange-400/40 dark:from-orange-500/25 dark:via-amber-500/20 dark:to-red-500/25 dark:text-orange-200',
          size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
          className
        )}
      >
        <span aria-hidden="true" className="leading-none">🔥</span>
        <span>Hot · Main Election</span>
      </span>
    );
  }

  if (isMain) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-md font-semibold tracking-tight whitespace-nowrap border border-amber-400/50 bg-amber-500/12 text-amber-800 dark:border-amber-400/40 dark:bg-amber-500/20 dark:text-amber-200',
          size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
          className
        )}
      >
        <ShieldCheck className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
        <span>Official Main Election</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md font-medium whitespace-nowrap border border-slate-200 bg-slate-100/80 text-slate-600 dark:border-[#25304B] dark:bg-[#1A243B] dark:text-slate-300',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        className
      )}
    >
      <Users className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
      <span>Community</span>
    </span>
  );
};
