import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../utils/cn';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Explore Elections', path: '/explore' },
  { label: 'How It Works', path: '/how-it-works' },
  { label: 'Features', path: '/features' },
  { label: 'About', path: '/about' },
] as const;

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/85 dark:border-[#25304B] bg-[#F4F6FB]/92 dark:bg-[#0B1020]/92 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 lg:gap-8">
        {/* Brand */}
        <Link to="/" className="whitespace-nowrap shrink-0 focus-visible:rounded-md">
          <BrandLogo size="md" />
        </Link>

        {/* Center single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'whitespace-nowrap shrink-0 transition-colors hover:text-[#312E81] dark:hover:text-[#22D3EE]',
                  active
                    ? 'text-[#4338CA] dark:text-[#22D3EE] font-semibold'
                    : 'text-slate-600 dark:text-slate-300'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <ThemeToggle />
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#312E81] dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <ThemeToggle />
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] text-[#0F172A] dark:text-slate-100 cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible mobile menu */}
      {mobileOpen && (
        <div
          id="mobile-primary-menu"
          className="lg:hidden border-t border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#0F1526] px-4 py-4 space-y-4 shadow-lg"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    active
                      ? 'bg-[#4338CA]/10 text-[#4338CA] dark:bg-[#4F46E5]/20 dark:text-[#22D3EE]'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1B243B]'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-200 dark:border-[#25304B] grid grid-cols-2 gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="col-span-2 inline-flex items-center justify-center h-11 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-sm font-medium"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center h-11 rounded-lg border border-slate-300 dark:border-[#303E5E] text-sm font-medium text-[#0F172A] dark:text-slate-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center h-11 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-sm font-medium"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
