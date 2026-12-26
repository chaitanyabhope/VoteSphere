import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckSquare,
  Compass,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Settings,
  Shield,
  User,
  X,
} from 'lucide-react';
import { ROUTES, USER_NAV_ITEMS } from '../../constants';
import { BrandLogo } from '../common/BrandLogo';
import { useToast } from '../../contexts/ToastContext';
import { cn } from '../../utils/cn';

const iconMap = {
  LayoutDashboard,
  Compass,
  FolderKanban,
  CheckSquare,
  PlusCircle,
  Bell,
  User,
  Settings,
};

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleLogoutPreview = () => {
    showToast({
      title: 'No active session',
      description: 'Authentication is not yet connected in Part 1. Returning to the home page.',
      type: 'info',
    });
    navigate(ROUTES.home);
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-[#24324B]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-[#24324B]">
        <Link to={ROUTES.home} onClick={onCloseMobile} className="focus-visible:rounded">
          <BrandLogo size="sm" />
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1B2840] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div className="space-y-1">
          <p className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Workspace Preview
          </p>
          <nav aria-label="Dashboard navigation" className="space-y-0.5">
            {USER_NAV_ITEMS.map((item) => {
              const Icon = iconMap[item.icon];
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
                    active
                      ? 'bg-[#3157D5]/10 text-[#3157D5] dark:bg-[#3157D5]/20 dark:text-[#93ADFF]'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1B2840] hover:text-[#14213D] dark:hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-1 pt-4 border-t border-slate-200/80 dark:border-[#24324B]">
          <p className="px-3 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Administration UI
          </p>
          <Link
            to={ROUTES.admin}
            onClick={onCloseMobile}
            aria-current={location.pathname === ROUTES.admin ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
              location.pathname === ROUTES.admin
                ? 'bg-[#7657E8]/12 text-[#5B3CC4] dark:bg-[#7657E8]/20 dark:text-[#C4B5FD]'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1B2840] hover:text-[#14213D] dark:hover:text-white'
            )}
          >
            <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Admin Console</span>
          </Link>
        </div>
      </div>

      <div className="p-3 border-t border-slate-200/80 dark:border-[#24324B] space-y-2">
        <div className="px-3 py-2 rounded-lg bg-[#F6F8FC] dark:bg-[#151F32] text-xs text-slate-600 dark:text-slate-400">
          <p className="font-semibold text-[#14213D] dark:text-slate-200">Preview Mode</p>
          <p className="mt-0.5 leading-relaxed">Role checks await Firebase Auth.</p>
        </div>
        <button
          type="button"
          onClick={handleLogoutPreview}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1B2840] transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{navContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B1220]/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">{navContent}</aside>
        </div>
      )}
    </>
  );
};
