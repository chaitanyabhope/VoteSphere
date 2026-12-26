import type { Election, ElectionLifecycleState, ElectionStatus } from '../types';

export interface ElectionStatusMeta {
  status: ElectionStatus;
  label: string;
  description: string;
  colorClass: string;
  iconName: 'FileEdit' | 'CalendarClock' | 'Clock' | 'Radio' | 'CheckCircle2' | 'XCircle';
}

const UPCOMING_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Pure utility that derives the user-facing ElectionStatus from an election's
 * lifecycle state and start/end ISO timestamps. Avoids hardcoded status strings.
 */
export function calculateElectionStatus(
  election: Pick<Election, 'status' | 'startAt' | 'endAt'>,
  now: Date = new Date()
): ElectionStatus {
  const lifecycle: ElectionLifecycleState = election.status;

  if (lifecycle === 'cancelled') return 'Cancelled';
  if (lifecycle === 'draft') return 'Draft';
  if (lifecycle === 'completed') return 'Completed';

  const startMs = Date.parse(election.startAt);
  const endMs = Date.parse(election.endAt);
  const nowMs = now.getTime();

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return lifecycle === 'active' ? 'Live' : 'Scheduled';
  }

  if (nowMs >= endMs) {
    return 'Completed';
  }

  if (nowMs >= startMs && nowMs < endMs) {
    return 'Live';
  }

  // Before start time
  const msUntilStart = startMs - nowMs;
  if (msUntilStart <= UPCOMING_WINDOW_MS) {
    return 'Upcoming';
  }

  return 'Scheduled';
}

export function getElectionStatusMeta(status: ElectionStatus): ElectionStatusMeta {
  switch (status) {
    case 'Live':
      return {
        status,
        label: 'Live',
        description: 'Accepting eligible votes within scheduled window.',
        colorClass: 'text-[#16A36A] dark:text-[#34D399]',
        iconName: 'Radio',
      };
    case 'Upcoming':
      return {
        status,
        label: 'Upcoming',
        description: 'Opens within the next 7 days.',
        colorClass: 'text-[#3157D5] dark:text-[#819CFF]',
        iconName: 'Clock',
      };
    case 'Scheduled':
      return {
        status,
        label: 'Scheduled',
        description: 'Planned and awaiting its start date.',
        colorClass: 'text-[#7657E8] dark:text-[#A892F8]',
        iconName: 'CalendarClock',
      };
    case 'Completed':
      return {
        status,
        label: 'Completed',
        description: 'Voting window has closed.',
        colorClass: 'text-slate-600 dark:text-slate-400',
        iconName: 'CheckCircle2',
      };
    case 'Draft':
      return {
        status,
        label: 'Draft',
        description: 'Still being prepared by the organizer.',
        colorClass: 'text-[#B45309] dark:text-[#E8A23A]',
        iconName: 'FileEdit',
      };
    case 'Cancelled':
      return {
        status,
        label: 'Cancelled',
        description: 'Withdrawn before completion.',
        colorClass: 'text-[#DC4545] dark:text-[#F87171]',
        iconName: 'XCircle',
      };
  }
}

export function formatElectionDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Date TBD';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatElectionDateRange(startAt: string, endAt: string): string {
  const start = new Date(startAt);
  const end = new Date(endAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Schedule TBD';
  }
  const sameYear = start.getFullYear() === end.getFullYear();
  const startFmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(start);
  const endFmt = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(end);
  return `${startFmt} – ${endFmt}`;
}

export function formatRelativeScheduleLabel(
  election: Pick<Election, 'status' | 'startAt' | 'endAt'>,
  now: Date = new Date()
): string {
  const status = calculateElectionStatus(election, now);
  const startMs = Date.parse(election.startAt);
  const endMs = Date.parse(election.endAt);
  const nowMs = now.getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  if (status === 'Live' && !Number.isNaN(endMs)) {
    const daysLeft = Math.max(1, Math.ceil((endMs - nowMs) / dayMs));
    return `Closes in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}`;
  }
  if ((status === 'Upcoming' || status === 'Scheduled') && !Number.isNaN(startMs)) {
    const daysUntil = Math.max(1, Math.ceil((startMs - nowMs) / dayMs));
    return `Starts in ${daysUntil} ${daysUntil === 1 ? 'day' : 'days'}`;
  }
  if (status === 'Completed') {
    return `Ended ${formatElectionDate(election.endAt)}`;
  }
  if (status === 'Draft') {
    return 'Not yet published';
  }
  return 'Election cancelled';
}
