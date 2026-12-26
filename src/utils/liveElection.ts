import type { ElectionCategory, ElectionDoc } from '../types/firebase';

export type ComputedElectionPhase =
  | 'Draft'
  | 'Upcoming'
  | 'Live'
  | 'Paused'
  | 'Closed'
  | 'Cancelled'
  | 'Archived'
  | 'Suspended';

const CATEGORY_LABELS: Record<ElectionCategory, string> = {
  campus: 'Campus',
  workplace: 'Workplace',
  community: 'Community',
  association: 'Association',
  nonprofit: 'Nonprofit',
  other: 'General',
};

export function formatCategoryLabel(category: ElectionCategory): string {
  return CATEGORY_LABELS[category] || 'General';
}

export function isMainElection(election: Pick<ElectionDoc, 'electionTier' | 'isFeatured' | 'isImportant'>): boolean {
  return (
    election.electionTier === 'main' ||
    Boolean(election.isFeatured) ||
    Boolean(election.isImportant)
  );
}

export function isHotElection(election: Pick<ElectionDoc, 'importanceTag' | 'electionTier' | 'isImportant'>): boolean {
  return election.importanceTag === 'hot' || (election.electionTier === 'main' && election.importanceTag !== 'official');
}

export function getComputedElectionPhase(
  election: Pick<ElectionDoc, 'status' | 'startAt' | 'endAt'>,
  nowMs: number = Date.now()
): ComputedElectionPhase {
  if (election.status === 'draft') return 'Draft';
  if (election.status === 'paused') return 'Paused';
  if (election.status === 'closed') return 'Closed';
  if (election.status === 'cancelled') return 'Cancelled';
  if (election.status === 'archived') return 'Archived';
  if (election.status === 'suspended') return 'Suspended';

  const startMs = Date.parse(election.startAt);
  const endMs = Date.parse(election.endAt);

  if (!Number.isNaN(endMs) && nowMs > endMs) return 'Closed';
  if (!Number.isNaN(startMs) && nowMs < startMs) return 'Upcoming';
  return 'Live';
}

export function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (typeof value === 'object' && value !== null && 'toMillis' in value && typeof (value as { toMillis: () => number }).toMillis === 'function') {
    return (value as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function sortElectionsFeaturedFirst(elections: ElectionDoc[]): ElectionDoc[] {
  return [...elections].sort((a, b) => {
    const mainA = isMainElection(a) ? 1 : 0;
    const mainB = isMainElection(b) ? 1 : 0;
    if (mainA !== mainB) return mainB - mainA;

    const hotA = isHotElection(a) ? 1 : 0;
    const hotB = isHotElection(b) ? 1 : 0;
    if (hotA !== hotB) return hotB - hotA;

    const phaseRank: Record<ComputedElectionPhase, number> = {
      Live: 0,
      Upcoming: 1,
      Paused: 2,
      Draft: 3,
      Closed: 4,
      Archived: 5,
      Cancelled: 6,
      Suspended: 7,
    };
    const rankDiff = phaseRank[getComputedElectionPhase(a)] - phaseRank[getComputedElectionPhase(b)];
    if (rankDiff !== 0) return rankDiff;

    return toMillis(b.createdAt) - toMillis(a.createdAt);
  });
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
