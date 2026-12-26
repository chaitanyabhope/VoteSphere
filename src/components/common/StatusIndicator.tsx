import React from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  FileEdit,
  Radio,
  XCircle,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export type IndicatorStatus =
  | 'Active'
  | 'Live'
  | 'Open'
  | 'Upcoming'
  | 'Scheduled'
  | 'Closed'
  | 'Completed'
  | 'Draft'
  | 'Cancelled'
  | 'Planned';

interface StatusIndicatorProps {
  status: IndicatorStatus;
  className?: string;
}

const config: Record<
  IndicatorStatus,
  { color: string; icon: React.FC<{ className?: string }> }
> = {
  Active: { color: 'text-[#059669] dark:text-[#34D399]', icon: Radio },
  Live: { color: 'text-[#059669] dark:text-[#34D399]', icon: Radio },
  Open: { color: 'text-[#059669] dark:text-[#34D399]', icon: Radio },
  Upcoming: { color: 'text-[#0891B2] dark:text-[#22D3EE]', icon: Clock },
  Scheduled: { color: 'text-[#6D28D9] dark:text-[#A78BFA]', icon: CalendarClock },
  Closed: { color: 'text-slate-600 dark:text-slate-400', icon: CheckCircle2 },
  Completed: { color: 'text-slate-600 dark:text-slate-400', icon: CheckCircle2 },
  Draft: { color: 'text-[#B45309] dark:text-[#FBBF24]', icon: FileEdit },
  Cancelled: { color: 'text-[#DC2626] dark:text-[#F87171]', icon: XCircle },
  Planned: { color: 'text-[#4338CA] dark:text-[#A5B4FC]', icon: CalendarClock },
};

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, className }) => {
  const entry = config[status];
  const Icon = entry.icon;
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0', entry.color, className)}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};
