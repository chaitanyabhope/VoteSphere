import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  Flame,
  KeyRound,
  Plus,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Vote,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import {
  listAllElectionsForAdmin,
  listMyCreatedElections,
  listPublicElections,
} from '../../services/electionService';
import { listMyParticipation } from '../../services/votingService';
import type { ElectionDoc, ElectionParticipationDoc } from '../../types/firebase';
import {
  getComputedElectionPhase,
  isMainElection,
  sortElectionsFeaturedFirst,
} from '../../utils/liveElection';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/feedback/EmptyState';
import { LiveElectionCard } from '../../components/elections/LiveElectionCard';

export const DashboardPage: React.FC = () => {
  useDocumentTitle('Dashboard');
  const { firebaseUser, profile, isSuperAdmin } = useAuth();

  const [publicElections, setPublicElections] = useState<ElectionDoc[]>([]);
  const [myCreated, setMyCreated] = useState<ElectionDoc[]>([]);
  const [receipts, setReceipts] = useState<ElectionParticipationDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const displayName =
    profile?.fullName ||
    firebaseUser?.displayName ||
    firebaseUser?.phoneNumber ||
    firebaseUser?.email ||
    'Member';
  const organization = profile?.organization || 'VoteSphere Workspace';

  const loadWorkspace = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setError(null);
    try {
      const [pubList, createdList, receiptList] = await Promise.all([
        isSuperAdmin ? listAllElectionsForAdmin(60) : listPublicElections(60),
        listMyCreatedElections(firebaseUser.uid, 50),
        listMyParticipation(firebaseUser.uid).catch(() => [] as ElectionParticipationDoc[]),
      ]);
      setPublicElections(sortElectionsFeaturedFirst(pubList));
      setMyCreated(sortElectionsFeaturedFirst(createdList));
      setReceipts(receiptList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load elections from Firestore.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser?.uid, isSuperAdmin]);

  const mergedElections = useMemo(() => {
    const byId = new Map<string, ElectionDoc>();
    for (const el of publicElections) byId.set(el.id, el);
    for (const el of myCreated) byId.set(el.id, el);
    return sortElectionsFeaturedFirst(Array.from(byId.values()));
  }, [publicElections, myCreated]);

  const mainElections = useMemo(
    () => mergedElections.filter((e) => isMainElection(e) && e.status !== 'draft'),
    [mergedElections]
  );
  const communityElections = useMemo(
    () => mergedElections.filter((e) => !isMainElection(e) && e.status !== 'draft'),
    [mergedElections]
  );
  const liveCount = useMemo(
    () => mergedElections.filter((e) => getComputedElectionPhase(e) === 'Live').length,
    [mergedElections]
  );

  const summaryStats = [
    {
      label: 'Live Elections',
      value: liveCount,
      helper: 'Open for voting now',
      icon: Radio,
      accent: 'text-emerald-600 dark:text-emerald-300 bg-emerald-500/12 dark:bg-emerald-500/20',
    },
    {
      label: 'Main Elections',
      value: mainElections.length,
      helper: 'Admin-featured & important',
      icon: Flame,
      accent: 'text-orange-600 dark:text-orange-300 bg-orange-500/12 dark:bg-orange-500/20',
    },
    {
      label: 'Created by You',
      value: myCreated.length,
      helper: isSuperAdmin ? 'Main or community elections' : 'Community elections',
      icon: Compass,
      accent: 'text-[#4338CA] dark:text-[#22D3EE] bg-[#4338CA]/10 dark:bg-[#4F46E5]/20',
    },
    {
      label: 'Votes Cast',
      value: receipts.length,
      helper: 'Verified participation receipts',
      icon: CheckCircle2,
      accent: 'text-[#7C3AED] dark:text-[#A78BFA] bg-[#7C3AED]/10 dark:bg-[#7C3AED]/20',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-[#25304B] bg-gradient-to-br from-white via-[#F4F6FB] to-indigo-50/60 dark:from-[#141B2D] dark:via-[#111729] dark:to-[#181B36] p-6 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#4338CA]/10 dark:bg-[#4F46E5]/20 blur-3xl"
        />
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
                {organization}
              </p>
              {isSuperAdmin && (
                <span className="inline-flex items-center gap-1 rounded-md border border-orange-400/40 bg-orange-500/12 px-2 py-0.5 text-[11px] font-semibold text-orange-700 dark:text-orange-200">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span>Admin · Can publish Main elections</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              Welcome back, {displayName}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl">
              Discover featured Main elections, explore community polls, or launch your own election in minutes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/invitation"
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#141B2D] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50 transition-colors"
            >
              <KeyRound className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
              <span>Invite Code</span>
            </Link>
            <Link
              to="/create-election"
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-semibold transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create Election</span>
            </Link>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
        >
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void loadWorkspace()} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {/* KPI Row */}
      <section aria-label="Election summary statistics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {summaryStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} padding="md" className="space-y-3 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="flex items-start justify-between gap-3">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${stat.accent}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white tabular-nums font-[var(--font-display)]">
                  {loading ? '—' : stat.value}
                </p>
                <p className="text-sm font-medium text-[#0F172A] dark:text-slate-200">
                  {stat.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{stat.helper}</p>
              </div>
            </Card>
          );
        })}
      </section>

      {/* Main / Hot Elections Spotlight */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-white flex items-center gap-2">
              <span aria-hidden="true">🔥</span>
              <span>Main &amp; Important Elections</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Official featured elections published by VoteSphere administrators.
            </p>
          </div>
          {isSuperAdmin && (
            <Link
              to="/create-election?tier=main"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 dark:text-orange-300 hover:underline whitespace-nowrap"
            >
              <span>Publish Main Election</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[0, 1].map((idx) => (
              <div key={idx} className="h-56 rounded-2xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />
            ))}
          </div>
        ) : mainElections.length === 0 ? (
          <EmptyState
            icon={<span className="text-xl" aria-hidden="true">🔥</span>}
            title="No Main elections published yet"
            description={
              isSuperAdmin
                ? 'As an administrator, you can publish a featured Main election with the Hot tag to spotlight it here for every member.'
                : 'When administrators publish an official Main election, it will appear right here at the top of your dashboard.'
            }
            actionLabel={isSuperAdmin ? 'Create Main Election' : 'Create Community Election'}
            actionTo={isSuperAdmin ? '/create-election?tier=main' : '/create-election'}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {mainElections.slice(0, 4).map((election) => (
              <LiveElectionCard
                key={election.id}
                election={election}
                layout="spotlight"
                isOwner={election.creatorUID === firebaseUser?.uid || isSuperAdmin}
              />
            ))}
          </div>
        )}
      </section>

      {/* Community Elections & Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-white flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                <span>Community Elections</span>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Created by members for clubs, campuses, teams, and local groups.
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline whitespace-nowrap"
            >
              <span>Explore all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[0, 1].map((idx) => (
                <div key={idx} className="h-48 rounded-xl border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] animate-pulse" />
              ))}
            </div>
          ) : communityElections.length === 0 ? (
            <EmptyState
              icon={<Vote className="h-6 w-6" aria-hidden="true" />}
              title="No community elections yet"
              description="Be the first to organize a community election for your group, class, or organization."
              actionLabel="Create Election"
              actionTo="/create-election"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {communityElections.slice(0, 4).map((election) => (
                <LiveElectionCard key={election.id} election={election} />
              ))}
            </div>
          )}
        </section>

        {/* Right column: Participation + Quick Actions */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-white">
            Your Activity
          </h2>
          <Card padding="md" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                Recent Participation Receipts
              </p>
              <Link to="/my-votes" className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline">
                View all
              </Link>
            </div>
            {receipts.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                No votes recorded on your account yet. When you vote in an election, your confirmation receipt will appear here without revealing your ballot choice.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-[#25304B]">
                {receipts.slice(0, 4).map((receipt) => (
                  <li key={receipt.electionId} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                    <Link
                      to={`/election/${receipt.electionId}`}
                      className="text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:text-[#4338CA] dark:hover:text-[#22D3EE] block truncate"
                    >
                      {receipt.electionTitle}
                    </Link>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                      Receipt: {receipt.receiptRef}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card padding="md" className="space-y-2.5">
            <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
              Quick Actions
            </p>
            <Link
              to="/explore"
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-[#25304B] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                Browse Elections
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </Link>
            <Link
              to="/manage-elections"
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-[#25304B] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
                Manage My Elections
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </Link>
            <Link
              to="/create-election"
              className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-[#25304B] px-3.5 py-2.5 text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:border-[#4338CA]/50 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                {isSuperAdmin ? 'Create Main or Community Election' : 'Create Community Election'}
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </Link>
          </Card>
        </section>
      </div>
    </div>
  );
};
