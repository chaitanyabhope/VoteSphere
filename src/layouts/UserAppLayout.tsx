import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Compass,
  FolderKanban,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  Shield,
  SlidersHorizontal,
  User,
  Vote,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { Avatar } from '../components/common/Avatar';
import { useAuth } from '../contexts/AuthContext';
import { useDemoWorkspace } from '../contexts/DemoWorkspaceContext';
import { useToast } from '../contexts/ToastContext';
import { cn } from '../utils/cn';

interface NavEntry {
  label: string;
  path: string;
  icon: React.FC<{ className?: string }>;
  matchPrefix?: string[];
  showUnread?: boolean;
}

const SIDEBAR_NAV: NavEntry[] = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  {
    label: 'Explore Elections',
    path: '/explore',
    icon: Compass,
    matchPrefix: ['/election/', '/candidate/', '/vote-placeholder/', '/vote/'],
  },
  { label: 'My Elections', path: '/my-elections', icon: ListChecks },
  { label: 'My Votes', path: '/my-votes', icon: Vote },
  { label: 'Results', path: '/results', icon: BarChart3 },
  { label: 'Notifications', path: '/notifications', icon: Bell, showUnread: true },
  { label: 'My Profile', path: '/profile', icon: User },
  { label: 'Settings', path: '/settings', icon: Settings },
];

const CREATOR_NAV: NavEntry[] = [
  { label: 'Creator Dashboard', path: '/creator-dashboard', icon: SlidersHorizontal },
  { label: 'Create Election', path: '/create-election', icon: PlusCircle },
  {
    label: 'Manage Elections',
    path: '/manage-elections',
    icon: FolderKanban,
    matchPrefix: [
      '/manage-candidates/',
      '/manage-participants/',
      '/manage-invitations/',
      '/election-analytics/',
    ],
  },
];

const ADMIN_DEMO_NAV: NavEntry[] = [
  {
    label: 'Admin Console (Demo)',
    path: '/admin',
    icon: Shield,
    matchPrefix: ['/admin/'],
  },
];

function getHeaderTitle(pathname: string): string {
  if (pathname === '/dashboard') return 'Dashboard Overview';
  if (pathname === '/explore') return 'Discover Elections';
  if (pathname.startsWith('/election/')) return 'Election Details';
  if (pathname.startsWith('/candidate/')) return 'Candidate Profile';
  if (pathname.startsWith('/vote-placeholder/')) return 'Voting Preview';
  if (pathname.startsWith('/vote/')) return 'Demo Voting Interface';
  if (pathname === '/my-elections') return 'My Elections';
  if (pathname === '/my-votes') return 'My Votes';
  if (pathname === '/results') return 'Election Results';
  if (pathname === '/notifications') return 'Notifications';
  if (pathname === '/profile') return 'My Profile';
  if (pathname === '/settings') return 'Settings';
  if (pathname === '/invitation') return 'Invitation Access';
  if (pathname === '/create-election') return 'Create Election Wizard';
  if (pathname === '/creator-dashboard') return 'Creator Dashboard';
  if (pathname === '/manage-elections') return 'Manage Elections';
  if (pathname.startsWith('/manage-candidates/')) return 'Candidate Management';
  if (pathname.startsWith('/manage-participants/')) return 'Participant Management';
  if (pathname.startsWith('/manage-invitations/')) return 'Invitation Management';
  if (pathname.startsWith('/election-analytics/')) return 'Election Analytics';
  if (pathname === '/admin') return 'Admin Console (Demo)';
  if (pathname === '/admin/users') return 'User Administration (Demo)';
  if (pathname === '/admin/reports') return 'Reports & Moderation (Demo)';
  if (pathname === '/admin/settings') return 'Platform Settings (Demo)';
  return 'VoteSphere Workspace';
}

export const UserAppLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    firebaseUser,
    profile,
    isAuthenticated,
    isSuperAdmin,
    isDemoMode,
    setDemoMode,
    signOut,
  } = useAuth();
  const { unreadCount } = useDemoWorkspace();
  const { showToast } = useToast();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const useLive = isAuthenticated && !isDemoMode;
  const activeName =
    profile?.fullName ||
    firebaseUser?.displayName ||
    firebaseUser?.phoneNumber ||
    firebaseUser?.email ||
    'VoteSphere Member';
  const activeSubtitle = useLive
    ? isSuperAdmin
      ? 'Super Admin · Live'
      : 'Firebase Account · Live'
    : 'Sample Data Preview';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  const isNavActive = (entry: NavEntry) => {
    if (location.pathname === entry.path) return true;
    if (entry.matchPrefix) {
      return entry.matchPrefix.some((prefix) => location.pathname.startsWith(prefix));
    }
    return false;
  };

  const handleLogout = async () => {
    try {
      await signOut();
      showToast({
        title: 'Signed out',
        description: 'Your Firebase session has been ended.',
        type: 'success',
      });
      navigate('/login', { replace: true });
    } catch (err) {
      showToast({
        title: 'Sign-out failed',
        description: err instanceof Error ? err.message : 'Please try again.',
        type: 'error',
      });
    }
  };

  const renderGroup = (title: string, items: NavEntry[], isCollapsed: boolean) => (
    <div className="space-y-0.5">
      {!isCollapsed && (
        <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {title}
        </p>
      )}
      {items.map((item) => {
        const Icon = item.icon;
        const active = isNavActive(item);
        return (
          <Link
            key={item.path}
            to={item.path}
            aria-current={active ? 'page' : undefined}
            title={isCollapsed ? item.label : undefined}
            className={cn(
              'group relative flex items-center gap-2.5 rounded-lg text-[13px] font-medium transition-colors',
              isCollapsed ? 'h-9 w-9 mx-auto justify-center' : 'h-8.5 px-3',
              active
                ? 'bg-[#4338CA]/10 text-[#4338CA] dark:bg-[#4F46E5]/20 dark:text-[#22D3EE]'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A243B] hover:text-[#0F172A] dark:hover:text-white'
            )}
          >
            <Icon className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
            {!isCollapsed && <span className="truncate">{item.label}</span>}
            {item.showUnread && unreadCount > 0 && (
              <span
                aria-label={`${unreadCount} unread notifications`}
                className={cn(
                  'inline-flex items-center justify-center rounded-md bg-[#4338CA] dark:bg-[#7C3AED] text-white text-[10px] font-semibold tabular-nums',
                  isCollapsed
                    ? 'absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1'
                    : 'ml-auto h-4.5 min-w-4.5 px-1.5'
                )}
              >
                {unreadCount}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );

  const renderNavLinks = (isCollapsed: boolean) => (
    <nav aria-label="Workspace navigation" className="flex flex-col gap-3">
      {renderGroup('Participant', SIDEBAR_NAV, isCollapsed)}
      <div className="border-t border-slate-100 dark:border-[#1E2942] pt-2.5">
        {renderGroup('Creator Studio', CREATOR_NAV, isCollapsed)}
      </div>
      {isSuperAdmin && (
        <div className="border-t border-slate-100 dark:border-[#1E2942] pt-2.5">
          {renderGroup('Administration', ADMIN_DEMO_NAV.map((item) => ({ ...item, label: 'Admin Console' })), isCollapsed)}
        </div>
      )}
    </nav>
  );

  const renderBottomControls = (isCollapsed: boolean) => (
    <div className="border-t border-slate-200/85 dark:border-[#25304B] pt-2.5 space-y-1.5">
      <Link
        to="/help"
        title={isCollapsed ? 'Help & Support' : undefined}
        className={cn(
          'flex items-center gap-2.5 rounded-lg text-[13px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A243B] hover:text-[#0F172A] dark:hover:text-white transition-colors',
          isCollapsed ? 'h-9 w-9 mx-auto justify-center' : 'h-8.5 px-3'
        )}
      >
        <HelpCircle className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
        {!isCollapsed && <span className="truncate">Help &amp; Support</span>}
      </Link>

      <div className={cn('flex', isCollapsed ? 'justify-center' : 'px-1')}>
        <ThemeToggle
          showLabel={!isCollapsed}
          className={cn(!isCollapsed && 'w-full justify-start h-8.5 text-[13px]')}
        />
      </div>

      <Link
        to="/profile"
        title={isCollapsed ? activeName : undefined}
        className={cn(
          'flex items-center gap-2.5 rounded-lg border border-slate-200/80 dark:border-[#25304B] bg-[#F4F6FB]/70 dark:bg-[#141B2D] p-1.5 hover:border-[#4338CA]/40 dark:hover:border-[#7C3AED]/50 transition-colors',
          isCollapsed && 'justify-center p-1.5'
        )}
      >
        <Avatar name={activeName} size="sm" />
        {!isCollapsed && (
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#0F172A] dark:text-white truncate">
              {activeName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {activeSubtitle}
            </p>
          </div>
        )}
      </Link>

      {isAuthenticated ? (
        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsed ? 'Sign Out' : undefined}
          className={cn(
            'w-full flex items-center gap-2.5 rounded-lg text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-[#DC2626] dark:hover:text-[#F87171] transition-colors cursor-pointer',
            isCollapsed ? 'h-9 w-9 mx-auto justify-center' : 'h-8.5 px-3'
          )}
        >
          <LogOut className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
          {!isCollapsed && <span className="truncate">Sign Out</span>}
        </button>
      ) : (
        <Link
          to="/login"
          title={isCollapsed ? 'Sign In' : undefined}
          className={cn(
            'w-full flex items-center gap-2.5 rounded-lg text-[13px] font-medium text-[#4338CA] dark:text-[#22D3EE] hover:bg-[#4338CA]/10 dark:hover:bg-[#4F46E5]/20 transition-colors',
            isCollapsed ? 'h-9 w-9 mx-auto justify-center' : 'h-8.5 px-3'
          )}
        >
          <LogIn className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
          {!isCollapsed && <span className="truncate">Sign In</span>}
        </Link>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6FB] dark:bg-[#0B1020] text-[#0F172A] dark:text-[#EEF2FA]">
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#4338CA] focus:text-white focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Sidebar"
        className={cn(
          'hidden lg:flex flex-col sticky top-0 h-screen shrink-0 border-r border-slate-200/85 dark:border-[#25304B] bg-white dark:bg-[#0F1526] transition-[width] duration-200',
          collapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        <div
          className={cn(
            'h-16 flex items-center border-b border-slate-200/85 dark:border-[#25304B] shrink-0',
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          )}
        >
          <Link to="/" aria-label="VoteSphere Home" className="focus-visible:rounded-md">
            <BrandLogo size="sm" showWordmark={!collapsed} />
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1A243B] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="pt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-[#25304B] text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1A243B] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className={cn('flex-1 overflow-y-auto py-3', collapsed ? 'px-2' : 'px-3')}>
          {renderNavLinks(collapsed)}
        </div>

        <div className={cn('pb-3', collapsed ? 'px-2' : 'px-3')}>
          {renderBottomControls(collapsed)}
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#0B1020]/60 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex flex-col w-[280px] max-w-[85vw] h-full bg-white dark:bg-[#0F1526] border-r border-slate-200 dark:border-[#25304B] shadow-2xl">
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-[#25304B] shrink-0">
              <Link to="/" aria-label="VoteSphere Home">
                <BrandLogo size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close workspace menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1A243B] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">{renderNavLinks(false)}</div>
            <div className="px-3 pb-4">{renderBottomControls(false)}</div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200/85 dark:border-[#25304B] bg-[#F4F6FB]/92 dark:bg-[#0B1020]/92 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open workspace menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] text-[#0F172A] dark:text-slate-100 cursor-pointer shrink-0"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-white truncate">
                {getHeaderTitle(location.pathname)}
              </p>
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 truncate">
                {useLive
                  ? 'Connected to Firebase · Live mode'
                  : 'Demo workspace · Preview mode'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setDemoMode(!isDemoMode)}
                className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:border-[#4338CA]/40 dark:hover:border-[#7C3AED]/50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{useLive ? 'Switch to Demo' : 'Switch to Live'}</span>
              </button>
            )}

            <Link
              to="/invitation"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:border-[#4338CA]/40 dark:hover:border-[#7C3AED]/50 transition-colors whitespace-nowrap"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
              <span>Invitation Code</span>
            </Link>

            <Link
              to="/notifications"
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1A243B] transition-colors shrink-0"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-md bg-[#4338CA] dark:bg-[#7C3AED] px-1 text-[10px] font-semibold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              aria-label={`Open profile for ${activeName}`}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg pl-1 pr-2.5 py-1 hover:bg-white dark:hover:bg-[#141B2D] transition-colors"
            >
              <Avatar name={activeName} size="sm" />
              <span className="hidden xl:block text-sm font-medium text-[#0F172A] dark:text-slate-100 max-w-[140px] truncate">
                {activeName}
              </span>
            </Link>
          </div>
        </header>

        {/* Page Container */}
        <main
          id="workspace-main"
          className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
};
