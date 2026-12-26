import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { DEMO_PARTICIPATIONS } from '../../data/activity';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { DemoBanner } from '../../components/common/DemoBanner';

export const MyVotesPage: React.FC = () => {
  useDocumentTitle('My Votes');

  return (
    <div className="space-y-6">
      <section className="space-y-1.5">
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
      </section>

      {/* Strict Privacy Requirement Notice */}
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
              VoteSphere only records whether you participated in an election, never which candidate
              or option you selected. Individual ballot choices are absent from both the data model
              and this interface.
            </p>
          </div>
        </div>
      </Card>

      <DemoBanner
        title="Illustrative Participation Records"
        description="The rows below are sample DEMO DATA records demonstrating the privacy-preserving history format. No real votes have been cast."
      />

      <div className="rounded-xl border border-slate-200/90 dark:border-[#25304B] bg-white dark:bg-[#141B2D] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#25304B] bg-slate-50/70 dark:bg-[#0F1526] text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="px-5 py-3.5">Election</th>
                <th className="px-4 py-3.5">Organization</th>
                <th className="px-4 py-3.5">Participation Date</th>
                <th className="px-4 py-3.5">Election Status</th>
                <th className="px-4 py-3.5">Ballot Record</th>
                <th className="px-5 py-3.5 text-right">Results</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#25304B] text-sm">
              {DEMO_PARTICIPATIONS.map((record) => (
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
                  <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[#059669] dark:text-[#34D399]"
                        aria-hidden="true"
                      />
                      {record.participationDate}
                    </span>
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
