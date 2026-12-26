import type { Election, ElectionAccessType, ElectionCategory, ElectionStatus } from '../types';
import { calculateElectionStatus } from './electionStatus';

export interface ElectionFilterCriteria {
  query: string;
  category: ElectionCategory | 'all';
  status: ElectionStatus | 'all';
  accessType: ElectionAccessType | 'all';
  sortBy: 'soonest' | 'newest' | 'title';
}

export function filterAndSortElections(
  elections: Election[],
  criteria: ElectionFilterCriteria,
  now: Date = new Date()
): Election[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();

  const filtered = elections.filter((election) => {
    if (criteria.category !== 'all' && election.category !== criteria.category) {
      return false;
    }
    if (criteria.accessType !== 'all' && election.accessType !== criteria.accessType) {
      return false;
    }
    if (criteria.status !== 'all') {
      const status = calculateElectionStatus(election, now);
      if (status !== criteria.status) {
        return false;
      }
    }
    if (normalizedQuery) {
      const haystack = `${election.title} ${election.organizationName} ${election.description}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (criteria.sortBy === 'title') {
      return a.title.localeCompare(b.title);
    }
    if (criteria.sortBy === 'newest') {
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    }
    // soonest: live first, then upcoming/scheduled by start date, then others
    const order: Record<ElectionStatus, number> = {
      Live: 0,
      Upcoming: 1,
      Scheduled: 2,
      Draft: 3,
      Completed: 4,
      Cancelled: 5,
    };
    const statusDiff = order[calculateElectionStatus(a, now)] - order[calculateElectionStatus(b, now)];
    if (statusDiff !== 0) return statusDiff;
    return Date.parse(a.startAt) - Date.parse(b.startAt);
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number
): { pageItems: T[]; totalPages: number; currentPage: number } {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;
  return {
    pageItems: items.slice(start, start + safePageSize),
    totalPages,
    currentPage,
  };
}
