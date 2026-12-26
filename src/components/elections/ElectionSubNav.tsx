import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, KeyRound, UserCheck, Users, Vote } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ElectionSubNavProps {
  electionId: string;
}

export const ElectionSubNav: React.FC<ElectionSubNavProps> = ({ electionId }) => {
  const location = useLocation();
  const items = [
    {
      label: 'Candidates',
      path: `/manage-candidates/${electionId}`,
      icon: Users,
    },
    {
      label: 'Participants',
      path: `/manage-participants/${electionId}`,
      icon: UserCheck,
    },
    {
      label: 'Invitations',
      path: `/manage-invitations/${electionId}`,
      icon: KeyRound,
    },
    {
      label: 'Analytics',
      path: `/election-analytics/${electionId}`,
      icon: BarChart3,
    },
    {
      label: 'Demo Ballot',
      path: `/vote/${electionId}`,
      icon: Vote,
    },
  ];

  return (
    <nav
      aria-label="Election management sections"
      className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-[#25304B] pb-3"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap',
              active
                ? 'bg-[#4338CA] dark:bg-[#4F46E5] text-white'
                : 'border border-slate-200 dark:border-[#25304B] bg-white dark:bg-[#141B2D] text-slate-700 dark:text-slate-300 hover:border-[#4338CA]/40 dark:hover:border-[#7C3AED]/50'
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
