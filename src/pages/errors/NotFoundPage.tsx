import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { ROUTES } from '../../constants';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export const NotFoundPage: React.FC = () => {
  useDocumentTitle('Page Not Found');

  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <p className="font-mono text-sm font-semibold text-[#4338CA] dark:text-[#22D3EE] tabular-nums">
          Error 404
        </p>
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            Page not found
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
            The route you opened does not exist or may have moved. Return home or browse available
            sample elections.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to={ROUTES.home}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#4338CA] text-white text-sm font-medium hover:bg-[#3730A3] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            to={ROUTES.explore}
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg border border-slate-300 dark:border-[#25304B] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1A243B] transition-colors"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explore Elections</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
