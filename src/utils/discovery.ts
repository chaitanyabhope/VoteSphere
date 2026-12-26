import type {
  ExploreSortOption,
  ExploreStatusFilter,
  PlatformCategory,
  PlatformElection,
} from '../types/platform';

export interface DiscoveryQuery {
  search: string;
  statusFilter: ExploreStatusFilter;
  category: PlatformCategory | 'All';
  sort: ExploreSortOption;
}

export function filterAndSortPlatformElections(
  elections: PlatformElection[],
  query: DiscoveryQuery
): PlatformElection[] {
  const normalizedSearch = query.search.trim().toLowerCase();

  const filtered = elections.filter((election) => {
    if (query.category !== 'All' && election.category !== query.category) {
      return false;
    }

    if (query.statusFilter === 'Active' || query.statusFilter === 'Upcoming' || query.statusFilter === 'Completed') {
      if (election.status !== query.statusFilter) return false;
    } else if (query.statusFilter === 'Public' || query.statusFilter === 'Private') {
      if (election.visibility !== query.statusFilter) return false;
    }

    if (normalizedSearch) {
      const haystack = `${election.title} ${election.organization} ${election.category} ${election.shortDescription}`.toLowerCase();
      if (!haystack.includes(normalizedSearch)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (query.sort) {
      case 'alphabetical':
        return a.title.localeCompare(b.title);
      case 'most-participants':
        return b.participantCount - a.participantCount;
      case 'ending-soon':
        return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
      case 'recently-added':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return sorted;
}

export function formatReadableDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export interface InvitationValidationResult {
  valid: boolean;
  election?: PlatformElection;
  errorMessage?: string;
}

export function validateDemoInvitationCode(
  rawCode: string,
  elections: PlatformElection[]
): InvitationValidationResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, errorMessage: 'Enter an invitation code to validate.' };
  }
  if (normalized.length < 5) {
    return {
      valid: false,
      errorMessage: 'Code looks too short. Try a demo code like VS-HARBOR-2027.',
    };
  }

  const match = elections.find(
    (election) => election.demoInvitationCode?.toUpperCase() === normalized
  );
  if (!match) {
    return {
      valid: false,
      errorMessage: `No demo election matched "${normalized}". Valid sample codes: VS-HARBOR-2027 or VS-BOARD-2027.`,
    };
  }

  return { valid: true, election: match };
}
