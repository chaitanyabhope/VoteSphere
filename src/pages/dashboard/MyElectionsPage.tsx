import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { DEMO_ELECTIONS } from '../../constants/demoData';
import { ROUTES } from '../../constants';
import { calculateElectionStatus } from '../../utils/electionStatus';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Tabs } from '../../components/common/Tabs';
import { ElectionCard } from '../../components/cards/ElectionCard';
import { EmptyState } from '../../components/feedback/EmptyState';

type FilterTab = 'all' | 'Live' | 'Scheduled' | 'Draft';

export const MyElectionsPage: React.FC = () => {
  useDocumentTitle('My Elections');
  const [tab, setTab] = useState<FilterTab>('all');

  const created = useMemo(
    () => DEMO_ELECTIONS.filter((election) => election.creatorId === 'demo-user-organizer-01'),
    []
  );

  const visible = useMemo(() => {
    if (tab === 'all') return created;
    return created.filter((election) => calculateElectionStatus(election) === tab);
  }, [created, tab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-white">
            My Elections
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Manage draft, scheduled, and active elections prepared under your organizer account.
          </p>
        </div>

        <Link
          to={ROUTES.createElection}
          className="inline-flex items-center justify-center gap-2 h-10 px-4.5 rounded-lg bg-[#3157D5] text-white text-sm font-medium hover:bg-[#2646B5] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Election Draft</span>
        </Link>
      </div>

      <DemoBanner
        title="DEMO DATA — Organizer View Preview"
        description="Real election ownership and editing controls require Firebase Authentication and Firestore Security Rules."
      />

      <Tabs
        ariaLabel="Filter created elections"
        value={tab}
        onChange={setTab}
        options={[
          { id: 'all', label: 'All', count: created.length },
          { id: 'Live', label: 'Live', count: created.filter((e) => calculateElectionStatus(e) === 'Live').length },
          { id: 'Scheduled', label: 'Scheduled', count: created.filter((e) => calculateElectionStatus(e) === 'Scheduled').length },
          { id: 'Draft', label: 'Draft', count: created.filter((e) => calculateElectionStatus(e) === 'Draft').length },
        ]}
      />

      {visible.length === 0 ? (
        <EmptyState
          title="No elections in this view"
          description="No sample created elections match the selected status filter."
          actionLabel="Show all"
          onAction={() => setTab('all')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visible.map((election) => (
            <ElectionCard key={election.id} election={election} />
          ))}
        </div>
      )}
    </div>
  );
};
