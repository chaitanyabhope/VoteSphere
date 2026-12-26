import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Search } from 'lucide-react';
import { DEMO_ELECTIONS } from '../../data/elections';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatReadableDate } from '../../utils/discovery';
import { Tabs } from '../../components/common/Tabs';
import { Badge } from '../../components/common/Badge';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { DemoBanner } from '../../components/common/DemoBanner';
import { SearchBar } from '../../components/forms/SearchBar';
import { EmptyState } from '../../components/feedback/EmptyState';

type MyElectionsTab = 'all' | 'created' | 'participating' | 'upcoming' | 'completed';

export const MyElectionsPage: React.FC = () => {
  useDocumentTitle('My Elections');
  const [activeTab, setActiveTab] = useState<MyElectionsTab>('all');
  const [search, setSearch] = useState('');

  const myElections = useMemo(
    () => DEMO_ELECTIONS.filter((e) => e.userRole === 'Creator' || e.userRole === 'Participant' || e.userRole === 'Eligible'),
    []
  );

  const tabOptions = useMemo(
    () => [
      { id: 'all' as const, label: 'All', count: myElections.length },
      {
        id: 'created' as const,
        label: 'Created by Me',
        count: myElections.filter((e) => e.userRole === 'Creator').length,
      },
      {
        id: 'participating' as const,
        label: 'Participating',
        count: myElections.filter((e) => e.userRole === 'Participant' || e.userParticipated).length,
      },
      {
        id: 'upcoming' as const,
        label: 'Upcoming',
        count: myElections.filter((e) => e.status === 'Upcoming').length,
      },
      {
        id: 'completed' as const,
        label: 'Completed',
        count: myElections.filter((e) => e.status === 'Completed').length,
      },
    ],
    [myElections]
  );

  const visibleElections = useMemo(() => {
    const query = search.trim().toLowerCase();
    return myElections.filter((election) => {
      if (activeTab === 'created' && election.userRole !== 'Creator') return false;
      if (
        activeTab === 'participating' &&
        election.userRole !== 'Participant' &&
        !election.userParticipated
      ) {
        return false;
      }
      if (activeTab === 'upcoming' && election.status !== 'Upcoming') return false;
      if (activeTab === 'completed' && election.status !== 'Completed') return false;

      if (query) {
        const hay = `${election.title} ${election.organization} ${election.category} ${election.userRole ?? ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [myElections, activeTab, search]);

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
          Personal Workspace
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          My Elections
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Track elections you created, joined, or are eligible to review.
        </p>
      </section>

      <DemoBanner
        title="Demo Workspace Records"
        description="Roles, dates, and participation indicators below come from local demo data. Election creation and editing arrive in Prompt 3."
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <Tabs
          options={tabOptions}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Filter my elections"
        />
        <div className="w-full lg:w-80">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search my elections..."
            ariaLabel="Search my elections"
          />
        </div>
      </div>

      {visibleElections.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title="No elections match this view"
          description="Try switching tabs or clearing your search query to view all demo elections linked to this account."
          actionLabel="Reset Filters"
          onAction={() => {
            setActiveTab('all');
            setSearch('');
          }}
        />
      ) : (
        <div className="rounded-xl border border-slate-200/90 dark:border-[#25304B] bg-white dark:bg-[#141B2D] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#25304B] bg-slate-50/70 dark:bg-[#0F1526] text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th className="px-5 py-3.5">Election</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Dates</th>
                  <th className="px-4 py-3.5">Participation</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#25304B] text-sm">
                {visibleElections.map((election) => (
                  <tr
                    key={election.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-[#1A243B]/60 transition-colors"
                  >
                    <td className="px-5 py-4 min-w-[240px]">
                      <Link
                        to={`/election/${election.id}`}
                        className="font-semibold text-[#0F172A] dark:text-white hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors block"
                      >
                        {election.title}
                      </Link>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {election.organization} · {election.category}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <Badge variant={election.userRole === 'Creator' ? 'violet' : 'primary'}>
                        {election.userRole === 'Creator' ? 'Creator' : 'Participant'}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <StatusIndicator status={election.status} />
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
                        {formatReadableDate(election.startDate)} – {formatReadableDate(election.endDate)}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-xs font-medium">
                      {election.userParticipated ? (
                        <span className="text-[#059669] dark:text-[#34D399]">
                          Participated (Demo)
                        </span>
                      ) : election.status === 'Active' ? (
                        <span className="text-[#7C3AED] dark:text-[#A78BFA]">
                          Pending preview
                        </span>
                      ) : election.status === 'Upcoming' ? (
                        <span className="text-slate-500 dark:text-slate-400">Not open yet</span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">Closed</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <Link
                        to={`/election/${election.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
                      >
                        <span>View Details</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
