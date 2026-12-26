import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilterX, LayoutGrid, List, Plus, RefreshCw, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  listAllElectionsForAdmin,
  listMyCreatedElections,
  listPublicElections,
} from '../../services/electionService';
import type { ElectionCategory, ElectionDoc } from '../../types/firebase';
import {
  formatCategoryLabel,
  getComputedElectionPhase,
  isMainElection,
  sortElectionsFeaturedFirst,
  toMillis,
} from '../../utils/liveElection';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Button } from '../../components/common/Button';
import { Pagination } from '../../components/common/Pagination';
import { SearchBar } from '../../components/forms/SearchBar';
import { Select } from '../../components/forms/Select';
import { EmptyState } from '../../components/feedback/EmptyState';
import { LiveElectionCard } from '../../components/elections/LiveElectionCard';
import { cn } from '../../utils/cn';

const PAGE_SIZE = 9;

type TierFilter = 'all' | 'main' | 'community';
type PhaseFilter = 'all' | 'Live' | 'Upcoming' | 'Closed';
type SortOption = 'featured' | 'ending-soon' | 'most-votes' | 'newest';

const CATEGORIES: ElectionCategory[] = [
  'campus',
  'workplace',
  'community',
  'association',
  'nonprofit',
  'other',
];

export const ExplorePage: React.FC = () => {
  useDocumentTitle('Discover Elections');
  const { firebaseUser, isSuperAdmin } = useAuth();

  const [elections, setElections] = useState<ElectionDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('all');
  const [category, setCategory] = useState<ElectionCategory | 'all'>('all');
  const [sort, setSort] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchElections = async () => {
    setLoading(true);
    setError(null);
    try {
      const [pubList, mine] = await Promise.all([
        isSuperAdmin ? listAllElectionsForAdmin(100) : listPublicElections(100),
        firebaseUser ? listMyCreatedElections(firebaseUser.uid, 50) : Promise.resolve([] as ElectionDoc[]),
      ]);
      const byId = new Map<string, ElectionDoc>();
      for (const el of pubList) {
        if (el.status !== 'draft' || isSuperAdmin) byId.set(el.id, el);
      }
      for (const el of mine) {
        if (el.status !== 'draft') byId.set(el.id, el);
      }
      setElections(sortElectionsFeaturedFirst(Array.from(byId.values())));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load elections right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchElections();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser?.uid, isSuperAdmin]);

  const counts = useMemo(() => {
    const main = elections.filter((e) => isMainElection(e)).length;
    return { all: elections.length, main, community: elections.length - main };
  }, [elections]);

  const filteredElections = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = elections.filter((el) => {
      if (tierFilter === 'main' && !isMainElection(el)) return false;
      if (tierFilter === 'community' && isMainElection(el)) return false;
      if (phaseFilter !== 'all' && getComputedElectionPhase(el) !== phaseFilter) return false;
      if (category !== 'all' && el.category !== category) return false;
      if (q) {
        const hay = `${el.title} ${el.organization} ${el.description} ${formatCategoryLabel(el.category)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'featured') return sortElectionsFeaturedFirst(list);
    if (sort === 'ending-soon') return [...list].sort((a, b) => Date.parse(a.endAt) - Date.parse(b.endAt));
    if (sort === 'most-votes') return [...list].sort((a, b) => b.totalVotes - a.totalVotes);
    return [...list].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  }, [elections, search, tierFilter, phaseFilter, category, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredElections.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedElections = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredElections.slice(start, start + PAGE_SIZE);
  }, [filteredElections, safePage]);

  const hasActiveFilters =
    search.trim().length > 0 || tierFilter !== 'all' || phaseFilter !== 'all' || category !== 'all';

  const handleClearFilters = () => {
    setSearch('');
    setTierFilter('all');
    setPhaseFilter('all');
    setCategory('all');
    setSort('featured');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
            Live Directory
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Explore Elections
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Official Main elections are pinned at the top. Anyone can organize a community election.
          </p>
        </div>

        <Link
          to="/create-election"
          className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Election</span>
        </Link>
      </section>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
        >
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void fetchElections()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {/* Tier Segmented Tabs + View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter by election tier"
          className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D]"
        >
          {[
            { id: 'all' as const, label: 'All Elections', count: counts.all },
            { id: 'main' as const, label: '🔥 Main Elections', count: counts.main },
            { id: 'community' as const, label: 'Community', count: counts.community },
          ].map((tab) => {
            const active = tierFilter === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setTierFilter(tab.id);
                  setCurrentPage(1);
                }}
                className={cn(
                  'inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap',
                  active
                    ? tab.id === 'main'
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm'
                      : 'bg-[#4338CA] text-white dark:bg-[#4F46E5]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A243B]'
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums',
                    active
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-[#25304B] dark:text-slate-300'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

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

      {/* Filters */}
      <div className="rounded-xl border border-slate-200/90 dark:border-[#25304B] bg-white dark:bg-[#141B2D] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-4 space-y-1.5">
          <label className="block text-sm font-medium text-[#0F172A] dark:text-slate-200">
            Search
          </label>
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Title, organization, or topic..."
          />
        </div>

        <div className="md:col-span-2">
          <Select
            label="Status"
            value={phaseFilter}
            onChange={(e) => {
              setPhaseFilter(e.target.value as PhaseFilter);
              setCurrentPage(1);
            }}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'Live', label: 'Live Now' },
              { value: 'Upcoming', label: 'Upcoming' },
              { value: 'Closed', label: 'Closed' },
            ]}
          />
        </div>

        <div className="md:col-span-2">
          <Select
            label="Category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as ElectionCategory | 'all');
              setCurrentPage(1);
            }}
            options={[
              { value: 'all', label: 'All Categories' },
              ...CATEGORIES.map((c) => ({ value: c, label: formatCategoryLabel(c) })),
            ]}
          />
        </div>

        <div className="md:col-span-2">
          <Select
            label="Sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortOption);
              setCurrentPage(1);
            }}
            options={[
              { value: 'featured', label: 'Main First' },
              { value: 'ending-soon', label: 'Ending Soon' },
              { value: 'most-votes', label: 'Most Votes' },
              { value: 'newest', label: 'Newest' },
            ]}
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
            Reset
          </Button>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="h-56 rounded-xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />
          ))}
        </div>
      ) : pagedElections.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title={hasActiveFilters ? 'No matching elections' : 'No elections published yet'}
          description={
            hasActiveFilters
              ? 'Try clearing your filters or searching with different keywords.'
              : isSuperAdmin
              ? 'Publish the first Main or Community election to launch your VoteSphere directory.'
              : 'Be the first member to create a community election and invite participants.'
          }
          actionLabel={hasActiveFilters ? 'Clear Filters' : 'Create Election'}
          onAction={hasActiveFilters ? handleClearFilters : undefined}
          actionTo={hasActiveFilters ? undefined : '/create-election'}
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
            <LiveElectionCard
              key={election.id}
              election={election}
              layout={viewMode}
              isOwner={election.creatorUID === firebaseUser?.uid || isSuperAdmin}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          onPageChange={(page) => {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="pt-2"
        />
      )}
    </div>
  );
};
