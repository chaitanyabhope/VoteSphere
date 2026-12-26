import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, ShieldCheck, Smartphone } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export const ForgotPasswordPage: React.FC = () => {
  useDocumentTitle('Account Recovery');

  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6 lg:py-20">
      <div className="mb-8 text-center">
        <div className="mb-5 flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <h1 className="font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Recover account access
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          VoteSphere uses passwordless authentication, so there is no password to reset.
        </p>
      </div>

      <Card padding="lg" className="space-y-5">
        <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-4 dark:bg-[#0F1526]">
          <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#4338CA] dark:text-[#818CF8]" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold text-[#0F172A] dark:text-white">Mobile Phone OTP accounts</p>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              Return to Sign In, enter your registered mobile number with country code, and verify a fresh 6-digit SMS OTP.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-4 dark:bg-[#0F1526]">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4338CA] dark:text-[#818CF8]" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold text-[#0F172A] dark:text-white">Google Sign-In accounts</p>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              Sign in directly with Google. If you lost access to your Google account, use Google’s official Account Recovery page.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-4 dark:bg-[#0F1526]">
          <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-[#4338CA] dark:text-[#818CF8]" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold text-[#0F172A] dark:text-white">Changed your phone number?</p>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              Contact your organization’s election administrator to update your eligible voter record before signing in with a new number.
            </p>
          </div>
        </div>

        <Link to="/login" className="block pt-2">
          <Button size="lg" className="w-full" leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}>
            Back to Sign In
          </Button>
        </Link>
      </Card>
    </div>
  );
};
