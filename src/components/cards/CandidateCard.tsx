import React from 'react';
import type { Candidate } from '../../types';
import { Avatar } from '../common/Avatar';
import { Card } from '../common/Card';
import { Button } from '../common/Button';

export interface CandidateCardProps {
  candidate: Candidate;
  onViewManifesto?: (candidate: Candidate) => void;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, onViewManifesto }) => {
  return (
    <Card padding="md" className="flex flex-col h-full gap-4">
      <div className="flex items-start gap-3.5">
        <Avatar name={candidate.name} src={candidate.photoURL} size="lg" />
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-base font-semibold text-[#14213D] dark:text-white leading-snug">
            {candidate.name}
          </h3>
          {candidate.roleTitle && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {candidate.roleTitle}
            </p>
          )}
        </div>
      </div>

      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 flex-1">
        {candidate.description}
      </p>

      {onViewManifesto && (
        <div className="pt-3 border-t border-slate-100 dark:border-[#24324B] flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Preview profile</span>
          <Button variant="outline" size="sm" onClick={() => onViewManifesto(candidate)}>
            Read Manifesto
          </Button>
        </div>
      )}
    </Card>
  );
};
