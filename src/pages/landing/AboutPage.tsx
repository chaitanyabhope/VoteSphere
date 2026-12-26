import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Shield, Users } from 'lucide-react';
import { APP_INFO, ROUTES, VISUAL_ASSETS } from '../../constants';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';

export const AboutPage: React.FC = () => {
  useDocumentTitle('About');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF]">About VoteSphere</p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#14213D] dark:text-white">
            Designed for clear, accessible collective decisions.
          </h1>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {APP_INFO.description}
          </p>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            VoteSphere is built incrementally so architectural quality, accessibility, and honest
            security boundaries come before live voting features. Part 1 establishes the React,
            TypeScript, Tailwind CSS design system, routing architecture, and Firebase integration
            preparation.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              to={ROUTES.explore}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#3157D5] text-white text-sm font-medium hover:bg-[#2646B5] transition-colors"
            >
              <span>Explore Elections</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={ROUTES.contact}
              className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-slate-300 dark:border-[#334666] text-sm font-medium text-[#14213D] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1B2840] transition-colors"
            >
              Contact Team
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-[#24324B] aspect-[4/3] bg-slate-200 dark:bg-[#151F32]">
            <img
              src={VISUAL_ASSETS.electionHall}
              alt="Bright modern civic and university auditorium representing inclusive democratic participation"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card padding="lg" className="space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2F8] dark:bg-[#1B2840] text-[#3157D5] dark:text-[#93ADFF]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">Inclusive UX</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Semantic HTML, keyboard navigation, accessible contrast in light and dark themes, and
            status indicators that never rely on color alone.
          </p>
        </Card>

        <Card padding="lg" className="space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2F8] dark:bg-[#1B2840] text-[#3157D5] dark:text-[#93ADFF]">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">
            Security Separation
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            GitHub Pages serves only the static client. Authentication, Firestore Security Rules,
            and protected ballot submission belong strictly on cloud backend services.
          </p>
        </Card>

        <Card padding="lg" className="space-y-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2F8] dark:bg-[#1B2840] text-[#3157D5] dark:text-[#93ADFF]">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-[#14213D] dark:text-white">No Fake Signals</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            No fabricated vote totals, no localStorage session spoofing, and no placeholder Aadhaar
            collection anywhere in the application.
          </p>
        </Card>
      </section>
    </div>
  );
};
