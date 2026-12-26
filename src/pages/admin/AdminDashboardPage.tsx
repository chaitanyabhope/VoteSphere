import React, { useState } from 'react';
import {
  BarChart3,
  FileText,
  Shield,
  SlidersHorizontal,
  Star,
  Users,
  Vote,
} from 'lucide-react';
import { ADMIN_NAV_ITEMS } from '../../constants';
import { DEMO_ELECTIONS } from '../../constants/demoData';
import { calculateElectionStatus, formatElectionDate } from '../../utils/electionStatus';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Card } from '../../components/common/Card';
import { StatCard } from '../../components/cards/StatCard';
import { cn } from '../../utils/cn';

type AdminSection = (typeof ADMIN_NAV_ITEMS)[number]['section'];

const adminIcons = {
  Shield,
  Vote,
  Users,
  Star,
  BarChart3,
  SlidersHorizontal,
  FileText,
};

export const AdminDashboardPage: React.FC = () => {
  useDocumentTitle('Admin Console Preview');
  const [section, setSection] = useState<AdminSection>('overview');

  const liveCount = DEMO_ELECTIONS.filter((e) => calculateElectionStatus(e) === 'Live').length;
  const featuredCount = DEMO_ELECTIONS.filter((e) => e.isFeatured).length;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <p className="text-sm font-semibold text-[#7657E8] dark:text-[#A892F8]">
          Admin Navigation Structure (UI Preparation Only)
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-white">
          Admin Console Preview
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Prepared layout for platform oversight. Hiding UI links does not provide security; real
          admin privileges will be enforced via Firebase custom claims and Security Rules.
        </p>
      </div>

      <DemoBanner
        title="DEMO DATA — Admin Authorization Not Yet Active"
        description="This screen demonstrates the planned admin information architecture. No administrative write actions or real user records are exposed."
      />

      {/* Admin sub-navigation */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 dark:border-[#24324B]"
      >
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = adminIcons[item.icon];
          const active = section === item.section;
          return (
            <button
              key={item.section}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(item.section)}
              className={cn(
                'inline-flex items-center gap-2 px-3.5 py-2 rounded-t-lg text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer',
                active
                  ? 'border-[#7657E8] text-[#14213D] dark:text-white'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#14213D] dark:hover:text-slate-200'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {section === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard label="Sample Elections" value={DEMO_ELECTIONS.length} icon={<Vote className="h-5 w-5" />} isDemo />
            <StatCard label="Live Sample Elections" value={liveCount} icon={<BarChart3 className="h-5 w-5" />} isDemo />
            <StatCard label="Featured Items" value={featuredCount} icon={<Star className="h-5 w-5" />} isDemo />
            <StatCard label="Admin Roles Configured" value="0" helperText="Pending Firebase claims" icon={<Shield className="h-5 w-5" />} />
          </div>

          <Card padding="lg" className="space-y-2">
            <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
              Security Enforcement Roadmap
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              In subsequent phases, administrative actions (featuring elections, suspending abusive
              accounts, viewing audit logs, and reviewing reports) will require server-verified
              custom claims issued through Firebase Admin SDK inside protected Cloud Functions.
            </p>
          </Card>
        </div>
      )}

      {(section === 'elections' || section === 'featured') && (
        <Card padding="none" className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[680px]">
            <thead className="border-b border-slate-200 dark:border-[#24324B] bg-slate-50/75 dark:bg-[#111A2B] text-xs font-semibold text-slate-600 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Election Title</th>
                <th className="px-5 py-3">Organization</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Start Date</th>
                <th className="px-5 py-3 text-right">Featured</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-[#24324B]">
              {DEMO_ELECTIONS.filter((e) => (section === 'featured' ? e.isFeatured : true)).map((e) => (
                <tr key={e.id}>
                  <td className="px-5 py-3.5 font-medium text-[#14213D] dark:text-white">{e.title}</td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-400">{e.organizationName}</td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{calculateElectionStatus(e)}</td>
                  <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 tabular-nums">{formatElectionDate(e.startAt)}</td>
                  <td className="px-5 py-3.5 text-right text-xs font-medium text-slate-600 dark:text-slate-300">
                    {e.isFeatured ? 'Yes (demo)' : 'No'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {(section === 'users' || section === 'reports' || section === 'settings' || section === 'audit') && (
        <Card padding="lg" className="space-y-3">
          <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
            {ADMIN_NAV_ITEMS.find((item) => item.section === section)?.label} — Placeholder
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
            This administrative module is intentionally read-only and unpopulated in Part 1. Live
            records, moderation workflows, platform settings, and immutable audit logs will connect
            once Firebase Authentication, Cloud Firestore, and Cloud Functions are configured.
          </p>
        </Card>
      )}
    </div>
  );
};
