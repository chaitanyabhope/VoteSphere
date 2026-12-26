import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import { ROUTES } from '../constants';
import { Sidebar } from '../components/navigation/Sidebar';
import { ThemeToggle } from '../components/common/ThemeToggle';

const ROUTE_TITLES: Record<string, string> = {
  [ROUTES.dashboard]: 'Dashboard',
  [ROUTES.myElections]: 'My Elections',
  [ROUTES.myVotes]: 'My Votes',
  [ROUTES.createElection]: 'Create Election',
  [ROUTES.notifications]: 'Notifications',
  [ROUTES.profile]: 'Profile',
  [ROUTES.settings]: 'Settings',
  [ROUTES.admin]: 'Admin Overview',
};

export const DashboardLayout: React.FC = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setMobileSidebarOpen(false);
  }, [pathname]);

  const currentTitle = ROUTE_TITLES[pathname] ?? 'Workspace';

  return (
    <div className="min-h-screen flex bg-[#F6F8FC] dark:bg-[#0B1220] text-[#14213D] dark:text-slate-100">
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-lg focus:bg-[#3157D5] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to workspace content
      </a>

      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-[#24324B] bg-[#F6F8FC]/92 dark:bg-[#0B1220]/92 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open workspace navigation"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-[#2B3B57] bg-white dark:bg-[#151F32] text-[#14213D] dark:text-slate-100 cursor-pointer shrink-0"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <Link
                to={ROUTES.home}
                className="hidden sm:inline text-slate-500 dark:text-slate-400 hover:text-[#14213D] dark:hover:text-white whitespace-nowrap"
              >
                VoteSphere
              </Link>
              <span className="hidden sm:inline text-slate-400 dark:text-slate-600" aria-hidden="true">/</span>
              <span className="font-semibold text-[#14213D] dark:text-white truncate">
                {currentTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Link
              to={ROUTES.createElection}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#3157D5] text-white text-sm font-medium hover:bg-[#2646B5] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Create Election</span>
              <span className="sm:hidden">New</span>
            </Link>
          </div>
        </header>

        <main id="workspace-main" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
