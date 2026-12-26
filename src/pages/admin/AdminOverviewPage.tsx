import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Archive,
  CheckCircle2,
  Eye,
  Flag,
  PauseCircle,
  Radio,
  ShieldCheck,
  Users,
  Vote,
} from 'lucide-react';
import { ADMIN_PLATFORM_ACTIVITY } from '../../data/admin';
import { useAuth } from '../../contexts/AuthContext';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useToast } from '../../contexts/ToastContext';
import { adminListAllElections, adminListReports, adminListUsers } from '../../services/adminService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminSectionNav } from '../../components/admin/AdminSectionNav';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SearchBar } from '../../components/forms/SearchBar';
import { Select } from '../../components/forms/Select';
import type { CreatorElectionRecord, ElectionLifecycleFull } from '../../types/prompt3';

const FILTER_OPTIONS: Array<'All' | ElectionLifecycleFull> = [
  'All',
  'Draft',
  'Scheduled',
  'Registration Open',
  'Voting Open',
  'Voting Closed',
  'Results Published',
  'Suspended',
  'Archived',
];

export const AdminOverviewPage: React.FC = () => {
  useDocumentTitle('Admin Console');
  const { isAuthenticated, isSuperAdmin, isDemoMode } = useAuth();
  const { elections, adminUsers, adminReports, approveElection, setElectionStatus } = usePrompt3();
  const { showToast } = useToast();

  const useLive = isAuthenticated && !isDemoMode && isSuperAdmin;
  const [liveCounts, setLiveCounts] = useState<{
    users: number;
    elections: number;
    active: number;
    completed: number;
    pendingReports: number;
  } | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);

  useEffect(() => {
    if (!useLive) {
      setLiveCounts(null);
      setLiveError(null);
      return;
    }
    let active = true;
    Promise.all([adminListUsers(100), adminListAllElections(100), adminListReports(100)])
      .then(([users, allElections, reports]) => {
        if (!active) return;
        setLiveCounts({
          users: users.length,
          elections: allElections.length,
          active: allElections.filter((e) => e.status === 'active' || e.status === 'published').length,
          completed: allElections.filter((e) => e.status === 'closed' || e.status === 'archived').length,
          pendingReports: reports.filter((r) => r.status === 'open' || r.status === 'reviewing').length,
        });
      })
      .catch((err) => {
        if (active) {
          setLiveError(err instanceof Error ? err.message : 'Unable to load live admin metrics.');
        }
      });
    return () => {
      active = false;
    };
  }, [useLive]);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ElectionLifecycleFull>('All');
  const [confirmAction, setConfirmAction] = useState<{
    election: CreatorElectionRecord;
    action: 'approve' | 'suspend' | 'archive';
  } | null>(null);

  const metrics = useMemo(() => {
    if (useLive && liveCounts) {
      return {
        totalUsers: liveCounts.users,
        totalElections: liveCounts.elections,
        active: liveCounts.active,
        completed: liveCounts.completed,
        pendingReports: liveCounts.pendingReports,
      };
    }
    const active = elections.filter(
      (e) => e.status === 'Voting Open' || e.status === 'Registration Open'
    ).length;
    const completed = elections.filter(
      (e) => e.status === 'Voting Closed' || e.status === 'Results Published'
    ).length;
    const pendingReports = adminReports.filter(
      (r) => r.status === 'Pending' || r.status === 'Under Review'
    ).length;
    return {
      totalUsers: adminUsers.length,
      totalElections: elections.length,
      active,
      completed,
      pendingReports,
    };
  }, [useLive, liveCounts, elections, adminUsers, adminReports]);

  const filteredElections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return elections.filter((el) => {
      if (statusFilter !== 'All' && el.status !== statusFilter) return false;
      if (q && !`${el.title} ${el.organization} ${el.ownerName}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [elections, query, statusFilter]);

  const handleConfirm = () => {
    if (!confirmAction) return;
    const { election, action } = confirmAction;
    if (action === 'approve') {
      approveElection(election.id);
      showToast({
        title: 'Election approved (Demo)',
        description: `"${election.title}" approved in local state.`,
        type: 'success',
      });
    } else if (action === 'suspend') {
      setElectionStatus(election.id, 'Suspended');
      showToast({
        title: 'Election suspended (Demo)',
        description: `"${election.title}" marked Suspended in local state.`,
        type: 'warning',
      });
    } else {
      setElectionStatus(election.id, 'Archived');
      showToast({
        title: 'Election archived (Demo)',
        description: `"${election.title}" moved to Archived status.`,
        type: 'info',
      });
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
          {useLive ? 'Super Admin Console (Live Firestore)' : 'Platform Administration (Demo)'}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Admin Dashboard
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Review platform activity, election approvals, moderation notices, and workspace settings.
        </p>
      </section>

      {isAuthenticated && !isDemoMode && !isSuperAdmin && (
        <div className="rounded-lg border border-amber-300/70 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
          Your signed-in account does not hold Super Admin privileges. Server-side Firestore rules block admin queries unless your UID is registered in the <code>admins</code> collection. Showing demo preview metrics below.
        </div>
      )}

      {liveError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
          {liveError}
        </div>
      )}

      <AdminSectionNav />

      {/* 5 Summary KPI Cards */}
      <section aria-label="Admin overview metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Total Users', value: metrics.totalUsers, icon: Users, color: 'text-[#4338CA] dark:text-[#22D3EE]' },
          { label: 'Total Elections', value: metrics.totalElections, icon: Vote, color: 'text-[#7C3AED] dark:text-[#A78BFA]' },
          { label: 'Active Elections', value: metrics.active, icon: Radio, color: 'text-[#059669] dark:text-[#34D399]' },
          { label: 'Completed Elections', value: metrics.completed, icon: CheckCircle2, color: 'text-[#0891B2] dark:text-[#22D3EE]' },
          { label: 'Pending Reports', value: metrics.pendingReports, icon: Flag, color: 'text-[#D97706] dark:text-[#FBBF24]' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} padding="md" className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>
                <Icon className={`h-4 w-4 shrink-0 ${item.color}`} aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-white tabular-nums">
                {item.value}
              </p>
            </Card>
          );
        })}
      </section>

      {/* Platform Activity + Participation Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card padding="lg" className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
            <span>Platform Activity Overview (Demo)</span>
          </h2>
          <ul className="divide-y divide-slate-100 dark:divide-[#25304B]">
            {ADMIN_PLATFORM_ACTIVITY.map((item) => (
              <li key={item.id} className="py-3 flex items-start justify-between gap-4">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-sm font-medium text-[#0F172A] dark:text-white">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.detail}</p>
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
                  {item.time}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="lg" className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-white">
            Recent Registration Trend (Demo)
          </h2>
          <div className="grid grid-cols-5 gap-2.5 items-end h-36 pt-2">
            {[
              { label: 'Aug', val: 42 },
              { label: 'Sep', val: 68 },
              { label: 'Oct', val: 58 },
              { label: 'Nov', val: 84 },
              { label: 'Dec', val: 96 },
            ].map((bar) => (
              <div key={bar.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full h-24 rounded-md bg-slate-100 dark:bg-[#1A243B] flex items-end overflow-hidden">
                  <div
                    style={{ height: `${bar.val}%` }}
                    className="w-full rounded-t-md bg-gradient-to-t from-[#4338CA] to-[#06B6D4]"
                  />
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{bar.label}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Illustrative monthly onboarding volume across demo institutions.
          </p>
        </Card>
      </div>

      {/* Election Administration Table */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-white">
            Election Administration
          </h2>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search elections or owners..."
              ariaLabel="Search elections in admin"
              className="sm:w-64"
            />
            <Select
              aria-label="Filter admin elections by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | ElectionLifecycleFull)}
              options={FILTER_OPTIONS.map((st) => ({
                value: st,
                label: st === 'All' ? 'All statuses' : st,
              }))}
              className="sm:w-44"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#25304B] text-xs text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-medium">Election</th>
                <th className="py-2.5 pr-4 font-medium">Owner</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                <th className="py-2.5 pr-4 font-medium">Approval</th>
                <th className="py-2.5 text-right font-medium">Demo Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#25304B]">
              {filteredElections.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No elections match your search or status filter.{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setStatusFilter('All');
                      }}
                      className="font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline cursor-pointer"
                    >
                      Clear filters
                    </button>
                  </td>
                </tr>
              ) : (
                filteredElections.map((el) => (
                <tr key={el.id} className="hover:bg-slate-50/70 dark:hover:bg-[#1A243B]/40">
                  <td className="py-3 pr-4 min-w-[220px]">
                    <p className="font-semibold text-[#0F172A] dark:text-white leading-snug">
                      {el.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{el.organization}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {el.ownerName}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusIndicator status={el.status} />
                  </td>
                  <td className="py-3 pr-4">
                    <Badge variant={el.approvedByAdmin ? 'success' : 'warning'}>
                      {el.approvedByAdmin ? 'Approved' : 'Pending Review'}
                    </Badge>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        to={`/election/${el.id}`}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A243B]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </Link>
                      {(!el.approvedByAdmin || el.status === 'Suspended') && (
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                          onClick={() => setConfirmAction({ election: el, action: 'approve' })}
                          className="text-[#059669] dark:text-[#34D399]"
                        >
                          Approve
                        </Button>
                      )}
                      {el.status !== 'Suspended' && el.status !== 'Archived' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />}
                          onClick={() => setConfirmAction({ election: el, action: 'suspend' })}
                          className="text-[#D97706] dark:text-[#FBBF24]"
                        >
                          Suspend
                        </Button>
                      )}
                      {el.status !== 'Archived' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Archive className="h-3.5 w-3.5" aria-hidden="true" />}
                          onClick={() => setConfirmAction({ election: el, action: 'archive' })}
                          className="text-[#DC2626] dark:text-[#F87171]"
                        >
                          Archive
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.action === 'approve'
            ? 'Approve Election (Demo)'
            : confirmAction?.action === 'suspend'
            ? 'Suspend Election (Demo)'
            : 'Archive Election (Demo)'
        }
        description={
          confirmAction
            ? `Apply "${confirmAction.action}" to "${confirmAction.election.title}" in local demo state?`
            : ''
        }
        confirmLabel={
          confirmAction?.action === 'approve'
            ? 'Approve'
            : confirmAction?.action === 'suspend'
            ? 'Suspend'
            : 'Archive'
        }
        destructive={confirmAction?.action === 'archive'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
};
