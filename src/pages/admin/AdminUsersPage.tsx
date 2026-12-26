import React, { useMemo, useState } from 'react';
import { usePrompt3 } from '../../contexts/Prompt3Context';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { AdminSectionNav } from '../../components/admin/AdminSectionNav';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Avatar } from '../../components/common/Avatar';
import { SearchBar } from '../../components/forms/SearchBar';
import { Select } from '../../components/forms/Select';
import { EmptyState } from '../../components/feedback/EmptyState';
import type { AdminUserAccountStatus, AdminUserAccountType } from '../../types/prompt3';

const STATUS_BADGE: Record<AdminUserAccountStatus, 'success' | 'warning' | 'error'> = {
  Active: 'success',
  'Pending Verification': 'warning',
  Suspended: 'error',
};

export const AdminUsersPage: React.FC = () => {
  useDocumentTitle('User Administration (Demo)');
  const { adminUsers, updateAdminUserStatus } = usePrompt3();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | AdminUserAccountType>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | AdminUserAccountStatus>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return adminUsers.filter((u) => {
      if (typeFilter !== 'All' && u.accountType !== typeFilter) return false;
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      if (q && !`${u.fullName} ${u.contact} ${u.organization}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [adminUsers, query, typeFilter, statusFilter]);

  const handleStatusChange = (userId: string, name: string, status: AdminUserAccountStatus) => {
    updateAdminUserStatus(userId, status);
    showToast({
      title: 'Demo account status updated',
      description: `${name} set to ${status} in local state.`,
      type: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
        <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
          Platform Administration (Demo)
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          User Administration
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Inspect demo accounts, account types, verification status, and participation totals.
        </p>
      </section>

      <AdminSectionNav />

      <Card padding="md">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search users by name, contact, or organization..."
              ariaLabel="Search demo users"
            />
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by account type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'All' | AdminUserAccountType)}
              options={[
                { value: 'All', label: 'All account types' },
                { value: 'Voter', label: 'Voter' },
                { value: 'Creator', label: 'Creator' },
                { value: 'Organization', label: 'Organization' },
              ]}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              aria-label="Filter by account status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | AdminUserAccountStatus)}
              options={[
                { value: 'All', label: 'All statuses' },
                { value: 'Active', label: 'Active' },
                { value: 'Pending Verification', label: 'Pending Verification' },
                { value: 'Suspended', label: 'Suspended' },
              ]}
            />
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching demo users"
          description="Clear search or filter options to inspect all sample accounts."
          actionLabel="Clear Filters"
          onAction={() => {
            setQuery('');
            setTypeFilter('All');
            setStatusFilter('All');
          }}
        />
      ) : (
        <Card padding="md">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#25304B] text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">User</th>
                  <th className="py-2.5 pr-4 font-medium">Contact (Placeholder)</th>
                  <th className="py-2.5 pr-4 font-medium">Account Type</th>
                  <th className="py-2.5 pr-4 font-medium">Joined</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 text-right font-medium">Demo Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#25304B]">
                {filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/70 dark:hover:bg-[#1A243B]/40">
                    <td className="py-3 pr-4 min-w-[210px]">
                      <div className="flex items-center gap-3">
                        <Avatar name={user.fullName} size="sm" />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0F172A] dark:text-white truncate">
                            {user.fullName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {user.organization}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {user.contact}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant="neutral">{user.accountType}</Badge>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {user.joinedDate}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant={STATUS_BADGE[user.status]}>{user.status}</Badge>
                    </td>
                    <td className="py-3 text-right">
                      <select
                        aria-label={`Change demo status for ${user.fullName}`}
                        value={user.status}
                        onChange={(e) =>
                          handleStatusChange(
                            user.id,
                            user.fullName,
                            e.target.value as AdminUserAccountStatus
                          )
                        }
                        className="h-8 rounded-md border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#0F1526] px-2 text-xs text-[#0F172A] dark:text-slate-100 cursor-pointer"
                      >
                        <option value="Active">Active</option>
                        <option value="Pending Verification">Pending Verification</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
