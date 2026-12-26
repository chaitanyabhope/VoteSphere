import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { PUBLIC_NAV_ITEMS, ROUTES } from '../../constants';
import { BrandLogo } from '../common/BrandLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { cn } from '../../utils/cn';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const isNavActive = (path: string) => {
    if (path.startsWith('/#')) {
      return location.pathname === '/' && location.hash === path.slice(1);
    }
    return location.pathname === path;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/85 dark:border-[#24324B] bg-[#F6F8FC]/92 dark:bg-[#0B1220]/92 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark */}
        <Link to={ROUTES.home} className="whitespace-nowrap shrink-0 focus-visible:rounded-md">
          <BrandLogo size="md" />
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          <Link
            to={ROUTES.home}
            className={cn(
              'whitespace-nowrap shrink-0 transition-colors hover:text-[#14213D] dark:hover:text-white',
              location.pathname === ROUTES.home && !location.hash
                ? 'text-[#3157D5] dark:text-[#93ADFF]'
                : 'text-slate-600 dark:text-slate-300'
            )}
          >
            Home
          </Link>
          {PUBLIC_NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'whitespace-nowrap shrink-0 transition-colors hover:text-[#14213D] dark:hover:text-white',
                isNavActive(item.path)
                  ? 'text-[#3157D5] dark:text-[#93ADFF]'
                  : 'text-slate-600 dark:text-slate-300'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Theme toggle, Login text link, single primary CTA */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <ThemeToggle />
          <Link
            to={ROUTES.login}
            className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#14213D] dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            Login
          </Link>
          <Link
            to={ROUTES.register}
            className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#3157D5] text-white text-sm font-medium hover:bg-[#2646B5] whitespace-nowrap shrink-0 transition-colors"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile actions */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <ThemeToggle />
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-[#2B3B57] bg-white dark:bg-[#151F32] text-[#14213D] dark:text-slate-100 cursor-pointer"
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
          className="lg:hidden border-t border-slate-200 dark:border-[#24324B] bg-white dark:bg-[#0F172A] px-4 py-4 space-y-4"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            <Link
              to={ROUTES.home}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#14213D] dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#1B2840]"
            >
              Home
            </Link>
            {PUBLIC_NAV_ITEMS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1B2840]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to={ROUTES.dashboard}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1B2840]"
            >
              Dashboard Preview
            </Link>
            <Link
              to={ROUTES.admin}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1B2840]"
            >
              Admin Console Preview
            </Link>
          </nav>

          <div className="pt-3 border-t border-slate-200 dark:border-[#24324B] grid grid-cols-2 gap-3">
            <Link
              to={ROUTES.login}
              className="inline-flex items-center justify-center h-10 rounded-lg border border-slate-300 dark:border-[#2B3B57] text-sm font-medium text-[#14213D] dark:text-slate-100"
            >
              Login
            </Link>
            <Link
              to={ROUTES.register}
              className="inline-flex items-center justify-center h-10 rounded-lg bg-[#3157D5] text-white text-sm font-medium"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
