import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarClock, ShieldAlert, Vote } from 'lucide-react';
import { getElectionById } from '../../data/elections';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export const VotePlaceholderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const election = id ? getElectionById(id) : undefined;
  useDocumentTitle('Voting Preview Placeholder');

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6">
      <Link
        to={election ? `/election/${election.id}` : '/explore'}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{election ? 'Back to Election Details' : 'Back to Discover Elections'}</span>
      </Link>

      <Card padding="lg" className="space-y-6 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <span className="mx-auto sm:mx-0 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#4338CA]/10 dark:bg-[#4F46E5]/20 text-[#4338CA] dark:text-[#22D3EE] shrink-0">
            <Vote className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <Badge variant="violet">Backend Voting Roadmap</Badge>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              Live ballot submission arrives in Prompt 4
            </h1>
          </div>
        </div>

        {election && (
          <div className="rounded-lg border border-slate-200 dark:border-[#25304B] bg-[#F4F6FB] dark:bg-[#0F1526] p-4 space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">Selected demo election</p>
            <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{election.title}</p>
            <p className="text-xs text-slate-600 dark:text-slate-300">{election.organization}</p>
          </div>
        )}

        <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
          You can walk through the interactive frontend ballot preview now, while verified
          authentication and server-side ballot recording are intentionally deferred until backend
          integration.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          <div className="rounded-lg border border-slate-200 dark:border-[#25304B] p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
              <CalendarClock className="h-4 w-4 text-[#7C3AED] dark:text-[#A78BFA]" aria-hidden="true" />
              <span>Prompt 3 (Available Now)</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Interactive selection, review screen, election wizard, and creator management tools.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-[#25304B] p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-white">
              <ShieldAlert className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE]" aria-hidden="true" />
              <span>Prompt 4 (Next)</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Firebase Authentication, Firestore security rules, and verified server-side ballot
              recording.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {election ? (
            <Link
              to={`/vote/${election.id}`}
              className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium transition-colors"
            >
              Open Demo Ballot
            </Link>
          ) : (
            <Link
              to="/explore"
              className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium transition-colors"
            >
              Explore Elections
            </Link>
          )}
          <Link
            to={election ? `/election/${election.id}` : '/dashboard'}
            className="inline-flex items-center justify-center h-10 px-5 rounded-lg border border-slate-300 dark:border-[#303E5E] text-sm font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1A243B] transition-colors"
          >
            {election ? 'Return to Election Details' : 'Go to Dashboard'}
          </Link>
        </div>
      </Card>
    </div>
  );
};
