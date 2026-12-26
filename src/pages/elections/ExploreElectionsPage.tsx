import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import type { Election, ElectionCategory, ElectionStatus } from '../../types';
import { listElections } from '../../services/elections/electionService';
import { calculateElectionStatus } from '../../utils/electionStatus';
import { filterAndSortElections, paginateItems, type ElectionFilterCriteria } from '../../utils/filters';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { SearchBar } from '../../components/forms/SearchBar';
import { FilterPanel } from '../../components/forms/FilterPanel';
import { Tabs } from '../../components/common/Tabs';
import { Pagination } from '../../components/common/Pagination';
import { DemoBanner } from '../../components/common/DemoBanner';
import { ElectionCard } from '../../components/cards/ElectionCard';
import { ElectionCardSkeleton } from '../../components/feedback/SkeletonLoader';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';

const PAGE_SIZE = 6;

const STATUS_OPTIONS: Array<ElectionStatus | 'all'> = [
  'all',
  'Live',
  'Upcoming',
  'Scheduled',
  'Completed',
  'Draft',
  'Cancelled',
];

export const ExploreElectionsPage: React.FC = () => {
  useDocumentTitle('Explore Elections');
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = (searchParams.get('category') as ElectionCategory | null) ?? 'all';

  const [elections, setElections] = useState<Election[]>([]);
  const [isDemoPreview, setIsDemoPreview] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const [criteria, setCriteria] = useState<ElectionFilterCriteria>({
    query: '',
    category: initialCategory,
    status: 'all',
    accessType: 'all',
    sortBy: 'soonest',
  });

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await listElections();
      setElections(response.elections);
      setIsDemoPreview(response.isDemoPreview);
    } catch {
      setError('Unable to load elections right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const paramCat = (searchParams.get('category') as ElectionCategory | null) ?? 'all';
    setCriteria((prev) => (prev.category === paramCat ? prev : { ...prev, category: paramCat }));
  }, [searchParams]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: elections.length };
    for (const status of STATUS_OPTIONS) {
      if (status !== 'all') counts[status] = 0;
    }
    for (const election of elections) {
      const computed = calculateElectionStatus(election);
      counts[computed] = (counts[computed] ?? 0) + 1;
    }
    return counts;
  }, [elections]);

  const filtered = useMemo(
    () => filterAndSortElections(elections, criteria),
    [elections, criteria]
  );

  const { pageItems, totalPages, currentPage } = useMemo(
    () => paginateItems(filtered, page, PAGE_SIZE),
    [filtered, page]
  );

  const handleCriteriaChange = (next: Partial<ElectionFilterCriteria>) => {
    setCriteria((prev) => {
      const updated = { ...prev, ...next };
      if (next.category !== undefined) {
        const params = new URLSearchParams(searchParams);
        if (next.category === 'all') {
          params.delete('category');
        } else {
          params.set('category', next.category);
        }
        setSearchParams(params, { replace: true });
      }
      return updated;
    });
    setPage(1);
  };

  const handleReset = () => {
    setCriteria({
      query: '',
      category: 'all',
      status: 'all',
      accessType: 'all',
      sortBy: 'soonest',
    });
    setSearchParams({}, { replace: true });
    setPage(1);
  };

  const hasActiveFilters =
    criteria.query !== '' ||
    criteria.category !== 'all' ||
    criteria.status !== 'all' ||
    criteria.accessType !== 'all' ||
    criteria.sortBy !== 'soonest';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="space-y-3 max-w-2xl">
        <p className="text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF]">Explore Elections</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14213D] dark:text-white">
          Discover elections across organizations
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Search by title or organization, filter by category and lifecycle status, and inspect
          election details.
        </p>
      </div>

      {isDemoPreview && (
        <DemoBanner
          title="Showing DEMO DATA previews"
          description="Firebase Cloud Firestore is not yet connected. The elections listed below are fictional sample records demonstrating search, status calculation, filtering, and pagination."
        />
      )}

      {/* Search, Status Tabs, and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <SearchBar
            value={criteria.query}
            onChange={(query) => handleCriteriaChange({ query })}
            className="lg:max-w-md"
          />
          <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
            Showing <span className="font-semibold text-[#14213D] dark:text-white">{filtered.length}</span>{' '}
            {filtered.length === 1 ? 'election' : 'elections'}
          </p>
        </div>

        <Tabs
          ariaLabel="Filter elections by status"
          value={criteria.status}
          onChange={(status) => handleCriteriaChange({ status })}
          options={STATUS_OPTIONS.map((status) => ({
            id: status,
            label: status === 'all' ? 'All' : status,
            count: statusCounts[status] ?? 0,
          }))}
        />

        <FilterPanel
          criteria={criteria}
          onChange={handleCriteriaChange}
          onReset={handleReset}
          hasActiveFilters={hasActiveFilters}
        />
      </div>

      {/* Results area */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ElectionCardSkeleton />
          <ElectionCardSkeleton />
          <ElectionCardSkeleton />
        </div>
      ) : error ? (
        <ErrorState description={error} onRetry={loadData} />
      ) : pageItems.length === 0 ? (
        <EmptyState
          icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
          title="No matching elections found"
          description="Try broadening your search terms or resetting category, status, and access filters."
          actionLabel="Reset filters"
          onAction={handleReset}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pageItems.map((election) => (
              <ElectionCard key={election.id} election={election} />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="pt-4"
          />
        </>
      )}
    </div>
  );
};
