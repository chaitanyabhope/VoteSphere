import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, Flag, LayoutGrid, Settings, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useAuth } from '../../contexts/AuthContext';

const ADMIN_TABS = [
  { label: 'Overview & Elections', path: '/admin', icon: LayoutGrid },
  { label: 'Users', path: '/admin/users', icon: Users },
  { label: 'Reports & Moderation', path: '/admin/reports', icon: Flag },
  { label: 'Platform Settings', path: '/admin/settings', icon: Settings },
];

export const AdminSectionNav: React.FC = () => {
  const location = useLocation();
  const { isAuthenticated, isSuperAdmin, isDemoMode } = useAuth();
  const isLiveAdmin = isAuthenticated && isSuperAdmin && !isDemoMode;

  return (
    <div className="space-y-4">
      <div
        role="note"
        className={cn(
          'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm',
          isLiveAdmin
            ? 'border-[#059669]/35 bg-[#059669]/8 dark:bg-[#059669]/15'
            : 'border-[#D97706]/35 bg-[#D97706]/8 dark:bg-[#D97706]/15'
        )}
      >
        {isLiveAdmin ? (
          <ShieldCheck
            className="h-4 w-4 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5"
            aria-hidden="true"
          />
        ) : (
          <ShieldAlert
            className="h-4 w-4 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5"
            aria-hidden="true"
          />
        )}
        <div className="space-y-0.5">
          <p className="font-semibold text-[#0F172A] dark:text-white flex items-center gap-1.5">
            <span>{isLiveAdmin ? 'Verified Administrator Session' : 'Demo Admin Console Preview'}</span>
            {!isLiveAdmin && (
              <AlertTriangle className="h-3.5 w-3.5 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
            )}
          </p>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {isLiveAdmin
              ? 'Connected to Firebase with Firestore security rules enforcing administrator access. Moderation actions backed by Cloud Functions require deployment on a Blaze plan.'
              : 'Previewing simulated admin controls in Demo Mode. Sign in with a verified administrator account and switch to Live mode to query protected Firestore data.'}
          </p>
        </div>
      </div>

      <nav
        aria-label="Admin console navigation"
        className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-[#25304B] pb-3"
      >
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = location.pathname === tab.path;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap',
                active
                  ? 'bg-[#4338CA] dark:bg-[#4F46E5] text-white'
                  : 'border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] text-slate-700 dark:text-slate-300 hover:border-[#4338CA]/40 dark:hover:border-[#7C3AED]/50'
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
