import React from 'react';
import { Link } from 'react-router-dom';
import { APP_INFO, ROUTES } from '../../constants';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-[#24324B] bg-white dark:bg-[#0F172A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="space-y-4">
            <Link to={ROUTES.home} className="inline-flex">
              <BrandLogo size="md" />
            </Link>
            <p className="text-sm font-medium text-[#14213D] dark:text-slate-200">
              {APP_INFO.tagline}
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-xs">
              Modern digital election infrastructure prepared for schools, workplaces, housing
              societies, and communities.
            </p>
          </div>

          {/* Platform column */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#14213D] dark:text-white">Platform</h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/#features" className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to={ROUTES.explore} className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  Explore Elections
                </Link>
              </li>
              <li>
                <Link to={ROUTES.dashboard} className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  Dashboard Preview
                </Link>
              </li>
            </ul>
          </div>

          {/* Organization column */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#14213D] dark:text-white">Organization</h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to={ROUTES.about} className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to={ROUTES.contact} className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to={ROUTES.privacy} className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to={ROUTES.terms} className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect column */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#14213D] dark:text-white">Connect</h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a
                  href={`mailto:${APP_INFO.contactEmail}`}
                  className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors"
                >
                  {APP_INFO.contactEmail}
                </a>
              </li>
              <li>
                <Link to={ROUTES.contact} className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  GitHub (Link Placeholder)
                </Link>
              </li>
              <li>
                <Link to={ROUTES.contact} className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  LinkedIn (Link Placeholder)
                </Link>
              </li>
              <li>
                <Link to={ROUTES.contact} className="hover:text-[#3157D5] dark:hover:text-[#93ADFF] transition-colors">
                  X / Social (Link Placeholder)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200/80 dark:border-[#24324B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {APP_INFO.copyrightYear} {APP_INFO.name}. All rights reserved.</p>
          <p>Sample listings and metrics are clearly marked as DEMO DATA for Part 1 preview.</p>
        </div>
      </div>
    </footer>
  );
};
