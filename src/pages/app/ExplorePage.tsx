import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FilterX, LayoutGrid, List, Search } from 'lucide-react';
import { DEMO_ELECTIONS, PLATFORM_CATEGORIES } from '../../data/elections';
import type {
  ExploreSortOption,
  ExploreStatusFilter,
  PlatformCategory,
} from '../../types/platform';
import { filterAndSortPlatformElections } from '../../utils/discovery';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Button } from '../../components/common/Button';
import { Tabs } from '../../components/common/Tabs';
import { Pagination } from '../../components/common/Pagination';
import { SearchBar } from '../../components/forms/SearchBar';
import { Select } from '../../components/forms/Select';
import { EmptyState } from '../../components/feedback/EmptyState';
import { PlatformElectionCard } from '../../components/cards/PlatformElectionCard';
import { cn } from '../../utils/cn';

const PAGE_SIZE = 6;

const STATUS_TABS: Array<{ id: ExploreStatusFilter; label: string }> = [
  { id: 'All', label: 'All Elections' },
  { id: 'Active', label: 'Active' },
  { id: 'Upcoming', label: 'Upcoming' },
  { id: 'Completed', label: 'Completed' },
  { id: 'Public', label: 'Public' },
  { id: 'Private', label: 'Private' },
];

const SORT_OPTIONS: Array<{ value: ExploreSortOption; label: string }> = [
  { value: 'recently-added', label: 'Recently Added' },
  { value: 'ending-soon', label: 'Ending Soon' },
  { value: 'most-participants', label: 'Most Participants' },
  { value: 'alphabetical', label: 'Alphabetical' },
];

function mapInitialCategory(raw: string | null): PlatformCategory | 'All' {
  if (!raw) return 'All';
  const normalized = raw.toLowerCase();
  if (normalized.includes('college')) return 'College';
  if (normalized.includes('university')) return 'University';
  if (normalized.includes('company') || normalized.includes('companies')) return 'Company';
  if (normalized.includes('housing')) return 'Housing Society';
  if (normalized.includes('club')) return 'Club';
  if (normalized.includes('public poll')) return 'Public Poll';
  if (normalized.includes('custom')) return 'Custom';
  if (normalized.includes('community')) return 'Community';
  if (normalized.includes('organization')) return 'Organization';
  const exact = PLATFORM_CATEGORIES.find((c) => c.toLowerCase() === normalized);
  return exact ?? 'All';
}

export const ExplorePage: React.FC = () => {
  useDocumentTitle('Discover Elections');
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ExploreStatusFilter>('All');
  const [category, setCategory] = useState<PlatformCategory | 'All'>(() =>
    mapInitialCategory(searchParams.get('category'))
  );
  const [sort, setSort] = useState<ExploreSortOption>('recently-added');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredElections = useMemo(
    () =>
      filterAndSortPlatformElections(DEMO_ELECTIONS, {
        search,
        statusFilter,
        category,
        sort,
      }),
    [search, statusFilter, category, sort]
  );

  const totalPages = Math.max(1, Math.ceil(filteredElections.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedElections = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredElections.slice(start, start + PAGE_SIZE);
  }, [filteredElections, safePage]);

  const hasActiveFilters =
    search.trim().length > 0 || statusFilter !== 'All' || category !== 'All';

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCategory('All');
    setSort('recently-added');
    setCurrentPage(1);
  };

  const tabOptions = STATUS_TABS.map((tab) => ({
    ...tab,
    count:
      tab.id === 'All'
        ? DEMO_ELECTIONS.length
        : tab.id === 'Public' || tab.id === 'Private'
        ? DEMO_ELECTIONS.filter((e) => e.visibility === tab.id).length
        : DEMO_ELECTIONS.filter((e) => e.status === tab.id).length,
  }));

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <section className="space-y-1.5">
        <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
          Election Directory
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Discover Elections
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Explore elections and participate in decisions that matter.
        </p>
      </section>

      <DemoBanner
        title="Local Demo Discovery Hub"
        description="Search, filters, sorting, and pagination run entirely on local sample elections. Private entries show demo invitations only — real access control arrives in Prompt 4."
      />

      {/* Status & Visibility Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Tabs
          options={tabOptions}
          value={statusFilter}
          onChange={(next) => {
            setStatusFilter(next);
            setCurrentPage(1);
          }}
          ariaLabel="Filter elections by status or visibility"
        />

        {/* View Mode Toggle */}
        <div
          role="group"
          aria-label="Layout view toggle"
          className="inline-flex items-center gap-1 p-1 rounded-lg border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] self-start sm:self-auto shrink-0"
        >
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-pressed={viewMode === 'grid'}
            aria-label="Grid view"
            className={cn(
              'inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer',
              viewMode === 'grid'
                ? 'bg-[#4338CA] text-white dark:bg-[#4F46E5]'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
            )}
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            aria-label="List view"
            className={cn(
              'inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer',
              viewMode === 'list'
                ? 'bg-[#4338CA] text-white dark:bg-[#4F46E5]'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white'
            )}
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Search & Dropdown Filter Controls */}
      <div className="rounded-xl border border-slate-200/90 dark:border-[#25304B] bg-white dark:bg-[#141B2D] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-5 space-y-1.5">
          <label className="block text-sm font-medium text-[#0F172A] dark:text-slate-200">
            Search elections
          </label>
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Search by name, organization, or category..."
          />
        </div>

        <div className="md:col-span-3">
          <Select
            label="Category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as PlatformCategory | 'All');
              setCurrentPage(1);
            }}
            options={[
              { value: 'All', label: 'All Categories' },
              ...PLATFORM_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
            ]}
          />
        </div>

        <div className="md:col-span-2">
          <Select
            label="Sort by"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as ExploreSortOption);
              setCurrentPage(1);
            }}
            options={SORT_OPTIONS}
          />
        </div>

        <div className="md:col-span-2">
          <Button
            variant="outline"
            size="md"
            disabled={!hasActiveFilters}
            onClick={handleClearFilters}
            leftIcon={<FilterX className="h-4 w-4" aria-hidden="true" />}
            className="w-full h-11"
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between gap-4 text-sm text-slate-600 dark:text-slate-400">
        <p className="tabular-nums">
          Showing <span className="font-semibold text-[#0F172A] dark:text-white">{pagedElections.length}</span>{' '}
          of <span className="font-semibold text-[#0F172A] dark:text-white">{filteredElections.length}</span>{' '}
          sample {filteredElections.length === 1 ? 'election' : 'elections'}
        </p>
        {category !== 'All' && (
          <span className="text-xs font-medium text-[#4338CA] dark:text-[#22D3EE]">
            Category: {category}
          </span>
        )}
      </div>

      {/* Cards Grid / List */}
      {pagedElections.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title="No matching elections found"
          description="Try broadening your search terms, selecting All Categories, or clearing active filters to view all sample elections."
          actionLabel="Clear Filters"
          onAction={handleClearFilters}
        />
      ) : (
        <div
          className={cn(
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5'
              : 'flex flex-col gap-4'
          )}
        >
          {pagedElections.map((election) => (
            <PlatformElectionCard
              key={election.id}
              election={election}
              layout={viewMode}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        onPageChange={(page) => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="pt-2"
      />
    </div>
  );
};
