import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, KeyRound, Lock } from 'lucide-react';
import { DEMO_ELECTIONS } from '../../data/elections';
import { validateDemoInvitationCode, type InvitationValidationResult } from '../../utils/discovery';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoWorkspace } from '../../contexts/DemoWorkspaceContext';
import { validateInvitationCode } from '../../services/invitationService';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Input } from '../../components/forms/Input';

export const InvitationPage: React.FC = () => {
  useDocumentTitle('Invitation Access');
  const { isAuthenticated, isDemoMode } = useAuth();
  const { unlockElection, unlockedElectionIds } = useDemoWorkspace();
  const useLive = isAuthenticated && !isDemoMode;

  const [code, setCode] = useState('');
  const [validating, setValidating] = useState(false);
  const [liveSuccess, setLiveSuccess] = useState<{ electionId: string; electionTitle: string; label: string } | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [result, setResult] = useState<InvitationValidationResult | null>(null);

  const privateDemoElections = DEMO_ELECTIONS.filter((e) => e.visibility === 'Private');

  const handleValidate = async (event: React.FormEvent) => {
    event.preventDefault();
    setResult(null);
    setLiveSuccess(null);
    setLiveError(null);

    if (useLive) {
      if (!code.trim()) {
        setLiveError('Please enter an invitation code.');
        return;
      }
      setValidating(true);
      try {
        const res = await validateInvitationCode(code.trim());
        setLiveSuccess({
          electionId: res.electionId,
          electionTitle: res.electionTitle,
          label: res.label,
        });
      } catch (err) {
        setLiveError(err instanceof Error ? err.message : 'Invitation validation failed.');
      } finally {
        setValidating(false);
      }
      return;
    }

    const validation = validateDemoInvitationCode(code, DEMO_ELECTIONS);
    setResult(validation);
    if (validation.valid && validation.election) {
      unlockElection(validation.election.id);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <section className="space-y-1.5">
        <p className="text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
          Private Elections
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Invitation Access
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          {useLive
            ? 'Verify a private election invitation code against VoteSphere Cloud Functions (SHA-256 hash comparison).'
            : 'Enter a sample election invitation code to preview how private access verification works.'}
        </p>
      </section>

      {!useLive && (
        <DemoBanner
          title="Demo Validation Mode"
          description="You are in Demo Mode. Sign in and switch to Live Mode to validate hashed invitation codes against the deployed backend."
        />
      )}

      <Card padding="lg" className="space-y-6">
        <form onSubmit={handleValidate} className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <Input
                label="Invitation Code"
                placeholder="e.g. VS-HARBOR-2027"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (result) setResult(null);
                  if (liveError) setLiveError(null);
                  if (liveSuccess) setLiveSuccess(null);
                }}
                leftAddon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
                hint="Codes are case-insensitive and verified securely as SHA-256 hashes."
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={validating}
              className="h-11 sm:mb-[22px] shrink-0"
            >
              Validate Code
            </Button>
          </div>
        </form>

        {liveError && (
          <div
            role="alert"
            className="rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/8 dark:bg-[#DC2626]/15 p-4 flex items-start gap-3"
          >
            <AlertCircle
              className="h-5 w-5 text-[#DC2626] dark:text-[#F87171] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-[#0F172A] dark:text-white">
                Could not validate invitation
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{liveError}</p>
            </div>
          </div>
        )}

        {liveSuccess && (
          <div
            role="status"
            className="rounded-xl border border-[#059669]/35 bg-[#059669]/8 dark:bg-[#059669]/15 p-5 space-y-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="h-5 w-5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-[#0F172A] dark:text-white">
                  Invitation verified
                </p>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  Verified access for <strong>{liveSuccess.electionTitle}</strong> ({liveSuccess.label}).
                </p>
              </div>
            </div>
            <Link
              to={`/election/${liveSuccess.electionId}`}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium transition-colors"
            >
              <span>Open Election Details</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}

        {/* Invalid Demo State */}
        {result && !result.valid && (
          <div
            role="alert"
            className="rounded-xl border border-[#DC2626]/30 bg-[#DC2626]/8 dark:bg-[#DC2626]/15 p-4 flex items-start gap-3"
          >
            <AlertCircle
              className="h-5 w-5 text-[#DC2626] dark:text-[#F87171] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1 text-sm">
              <p className="font-semibold text-[#0F172A] dark:text-white">
                Invalid invitation code (demo state)
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {result.errorMessage}
              </p>
            </div>
          </div>
        )}

        {/* Success Demo State */}
        {result && result.valid && result.election && (
          <div
            role="status"
            className="rounded-xl border border-[#059669]/35 bg-[#059669]/8 dark:bg-[#059669]/15 p-5 space-y-4"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="h-5 w-5 text-[#059669] dark:text-[#34D399] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-[#0F172A] dark:text-white">
                  Access granted in demo preview
                </p>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  You simulated unlocking <strong>{result.election.title}</strong> (
                  {result.election.organization}). Real invitation verification will run server-side
                  in Prompt 4.
                </p>
              </div>
            </div>
            <Link
              to={`/election/${result.election.id}`}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] dark:bg-[#4F46E5] dark:hover:bg-[#6366F1] text-white text-sm font-medium transition-colors"
            >
              <span>Open Election Details</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}

        {/* Helpful Demo Codes Reference */}
        <div className="pt-5 border-t border-slate-100 dark:border-[#25304B] space-y-3">
          <h2 className="text-sm font-semibold text-[#0F172A] dark:text-white">
            Sample Invitation Codes for Testing
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {privateDemoElections.map((election) => {
              const unlocked = unlockedElectionIds.includes(election.id);
              return (
                <div
                  key={election.id}
                  className="rounded-lg border border-slate-200 dark:border-[#25304B] bg-[#F4F6FB]/70 dark:bg-[#0F1526] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#4338CA] dark:text-[#22D3EE]">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      {election.demoInvitationCode}
                    </span>
                    {unlocked && (
                      <span className="text-[11px] font-semibold text-[#059669] dark:text-[#34D399]">
                        Unlocked
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-[#0F172A] dark:text-slate-200">
                    {election.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => setCode(election.demoInvitationCode ?? '')}
                    className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline cursor-pointer"
                  >
                    Fill this demo code
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
};
