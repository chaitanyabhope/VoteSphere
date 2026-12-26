import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { DEMO_PARTICIPATIONS } from '../../data/activity';
import { useAuth } from '../../contexts/AuthContext';
import { listMyParticipation } from '../../services/votingService';
import type { ElectionParticipationDoc } from '../../types/firebase';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Button } from '../../components/common/Button';

export const MyVotesPage: React.FC = () => {
  useDocumentTitle('My Votes');
  const { firebaseUser, isAuthenticated, isDemoMode, authReady } = useAuth();
  const useLive = isAuthenticated && !isDemoMode && Boolean(firebaseUser);

  const [liveRecords, setLiveRecords] = useState<ElectionParticipationDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !useLive || !firebaseUser) return;
    let active = true;
    setLoading(true);
    setError(null);
    listMyParticipation(firebaseUser.uid)
      .then((records) => {
        if (active) setLiveRecords(records);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load participation records.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, useLive, firebaseUser]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
            Participation History
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
            My Votes
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Review the elections you participated in while keeping every ballot selection strictly
            private.
          </p>
        </div>
        {!isAuthenticated && (
          <Link to="/login">
            <Button variant="outline" size="sm">
              Sign in for live history
            </Button>
          </Link>
        )}
      </section>

      <Card padding="md" className="border-[#059669]/30 dark:border-[#059669]/40 bg-[#059669]/[0.05] dark:bg-[#059669]/10">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="h-5 w-5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-[#0F172A] dark:text-white">
              Ballot Privacy Protected — Choices Are Never Displayed
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              The <code>electionParticipation</code> collection only records that you participated
              and your receipt reference. Ballot choices are stored separately without your user ID
              in <code>protectedBallots</code>, which has zero client read access.
            </p>
          </div>
        </div>
      </Card>

      {!useLive && (
        <DemoBanner
          title="Illustrative Participation Records"
          description="The rows below are sample DEMO DATA records demonstrating the privacy-preserving history format. Sign in to view your live Firestore participation receipts."
        />
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-xl border border-slate-200/90 dark:border-[#25304B] bg-white dark:bg-[#141B2D] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#25304B] bg-slate-50/70 dark:bg-[#0F1526] text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="px-5 py-3.5">Election</th>
                <th className="px-4 py-3.5">{useLive ? 'Receipt Ref' : 'Organization'}</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Ballot Record</th>
                <th className="px-5 py-3.5 text-right">Results</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#25304B] text-sm">
              {useLive ? (
                loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">
                      Loading your participation receipts…
                    </td>
                  </tr>
                ) : liveRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                      No recorded participations yet. Once you cast a vote through a live election, your receipt will appear here without showing your ballot choice.
                    </td>
                  </tr>
                ) : (
                  liveRecords.map((record) => (
                    <tr
                      key={`${record.electionId}_${record.voterUID}`}
                      className="hover:bg-slate-50/70 dark:hover:bg-[#1A243B]/60 transition-colors"
                    >
                      <td className="px-5 py-4 min-w-[230px]">
                        <Link
                          to={`/election/${record.electionId}`}
                          className="font-semibold text-[#0F172A] dark:text-white hover:text-[#4338CA] dark:hover:text-[#22D3EE]"
                        >
                          {record.electionTitle}
                        </Link>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {record.receiptRef}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#059669] dark:text-[#34D399]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Submitted
                        </span>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                          <Lock className="h-3.5 w-3.5 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                          <span>Private — choice hidden</span>
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Link
                          to={`/results?election=${record.electionId}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
                        >
                          <span>View Results</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )
              ) : (
                DEMO_PARTICIPATIONS.map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-[#1A243B]/60 transition-colors"
                  >
                    <td className="px-5 py-4 min-w-[230px]">
                      <Link
                        to={`/election/${record.electionId}`}
                        className="font-semibold text-[#0F172A] dark:text-white hover:text-[#4338CA] dark:hover:text-[#22D3EE] transition-colors"
                      >
                        {record.electionTitle}
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {record.organization}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <StatusIndicator status={record.electionStatus} />
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                        <Lock className="h-3.5 w-3.5 text-[#4338CA] dark:text-[#22D3EE]" aria-hidden="true" />
                        <span>Private — choice hidden</span>
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      {record.resultsAvailable ? (
                        <Link
                          to={`/results?election=${record.electionId}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE] hover:underline"
                        >
                          <span>View Results</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Pending close
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
