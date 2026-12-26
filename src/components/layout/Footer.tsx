import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#0F1526]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Logo and tagline */}
          <div className="sm:col-span-2 lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex focus-visible:rounded">
              <BrandLogo size="md" />
            </Link>
            <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
              Your Voice. Your Vote. Your Future.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-sm">
              A modern civic technology platform designed to help communities, campuses, and
              organizations run clear, transparent, and accessible digital elections.
            </p>
          </div>

          {/* Product */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">Product</h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/features" className="hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors">
                  Explore Elections
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">Platform</h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/about" className="hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors">
                  About VoteSphere
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors">
                  Login (Placeholder)
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors">
                  Register (Placeholder)
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">Help &amp; Legal</h2>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/help" className="hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors">
                  Help &amp; Support
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200/80 dark:border-[#25304B] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© 2026 VoteSphere. All rights reserved.</p>
          <p>Frontend foundation preview — all sample election records and metrics are illustrative demo data.</p>
        </div>
      </div>
    </footer>
  );
};
