import React from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { DEMO_ELECTIONS } from '../../constants/demoData';
import { CATEGORY_LABELS } from '../../constants';
import { formatElectionDate } from '../../utils/electionStatus';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Card } from '../../components/common/Card';

export const MyVotesPage: React.FC = () => {
  useDocumentTitle('My Votes');

  const sampleParticipation = DEMO_ELECTIONS.slice(0, 2);

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-white">
          My Votes
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Participation log showing elections you engaged with — never revealing ballot selections.
        </p>
      </div>

      <DemoBanner
        title="DEMO DATA — Participation History Preview"
        description="VoteSphere stores no real vote choices in localStorage or frontend state. Protected server-side participation records will be wired in later phases."
      />

      <Card padding="md" className="flex items-start gap-3">
        <Lock className="h-5 w-5 text-[#3157D5] dark:text-[#93ADFF] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          By design, participation history confirms whether an account participated in an election
          window without exposing the candidate or option chosen on the protected ballot.
        </p>
      </Card>

      <Card padding="none" className="overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[620px]">
          <thead className="border-b border-slate-200 dark:border-[#24324B] bg-slate-50/75 dark:bg-[#111A2B] text-xs font-semibold text-slate-600 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3">Election</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Window</th>
              <th className="px-5 py-3">Record Type</th>
              <th className="px-5 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-[#24324B]">
            {sampleParticipation.map((election) => (
              <tr
                key={election.id}
                className="hover:bg-slate-50/70 dark:hover:bg-[#1B2840]/50 transition-colors"
              >
                <td className="px-5 py-3.5">
                  <p className="font-medium text-[#14213D] dark:text-white">{election.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {election.organizationName}
                  </p>
                </td>
                <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                  {CATEGORY_LABELS[election.category]}
                </td>
                <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 tabular-nums">
                  {formatElectionDate(election.startAt)}
                </td>
                <td className="px-5 py-3.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  DEMO DATA (No vote cast)
                </td>
                <td className="px-5 py-3.5 text-right">
                  <Link
                    to={`/election/${election.id}`}
                    className="font-semibold text-[#3157D5] dark:text-[#93ADFF] hover:underline whitespace-nowrap"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};
