import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { cn } from '../../utils/cn';

interface CountdownTimerProps {
  startAt: string;
  endAt: string;
  compact?: boolean;
  className?: string;
}

function formatRemaining(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m left`;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  startAt,
  endAt,
  compact = false,
  className,
}) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const startMs = Date.parse(startAt);
  const endMs = Date.parse(endAt);

  if (Number.isNaN(endMs)) return null;

  let label = '';
  let urgent = false;
  let ended = false;

  if (!Number.isNaN(startMs) && now < startMs) {
    label = `Opens in ${formatRemaining(startMs - now)}`;
  } else if (now <= endMs) {
    const diff = endMs - now;
    urgent = diff < 24 * 60 * 60 * 1000;
    label = compact ? formatRemaining(diff) : `Ends in ${formatRemaining(diff)}`;
  } else {
    ended = true;
    label = 'Voting closed';
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium tabular-nums whitespace-nowrap',
        ended
          ? 'text-slate-500 dark:text-slate-400'
          : urgent
          ? 'text-orange-600 dark:text-orange-300'
          : 'text-slate-600 dark:text-slate-300',
        className
      )}
    >
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
