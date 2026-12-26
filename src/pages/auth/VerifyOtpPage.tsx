import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, RotateCw } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/forms/Input';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { validateOtpCode } from '../../utils/validation';

const RESEND_COOLDOWN_SECONDS = 30;

export const VerifyOtpPage: React.FC = () => {
  useDocumentTitle('Verify OTP');
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    isAuthenticated,
    pendingPhoneNumber,
    sendPhoneOtp,
    verifyPhoneOtp,
    clearPendingVerification,
  } = useAuth();

  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifying) return;
    setError(null);

    const check = validateOtpCode(otp);
    if (!check.valid) {
      setError(check.error || 'Enter the 6-digit OTP code.');
      return;
    }

    setVerifying(true);
    try {
      await verifyPhoneOtp(otp);
      showToast({
        type: 'success',
        title: 'Phone verified',
        description: 'Welcome to VoteSphere.',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!pendingPhoneNumber || cooldown > 0 || resending) return;
    setError(null);
    setResending(true);
    try {
      await sendPhoneOtp(pendingPhoneNumber, '+91', 'recaptcha-container-resend');
      setCooldown(RESEND_COOLDOWN_SECONDS);
      showToast({
        type: 'info',
        title: 'New OTP sent',
        description: `A fresh verification code was sent to ${pendingPhoneNumber}.`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend OTP.');
    } finally {
      setResending(false);
    }
  };

  const handleChangeNumber = () => {
    clearPendingVerification();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6 lg:py-20">
      <div className="mb-8 text-center">
        <div className="mb-5 flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <h1 className="font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Enter verification code
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {pendingPhoneNumber
            ? `Enter the 6-digit SMS code sent to ${pendingPhoneNumber}.`
            : 'No active OTP session was found. Start from the sign-in screen to request a code.'}
        </p>
      </div>

      <Card padding="lg" className="space-y-6">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {pendingPhoneNumber ? (
          <form onSubmit={handleVerify} className="space-y-5">
            <Input
              label="6-digit OTP code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              leftAddon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
              className="font-mono text-lg tracking-[0.28em]"
              required
            />

            <Button
              type="submit"
              size="lg"
              className="w-full"
              isLoading={verifying}
              leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            >
              Verify & continue
            </Button>

            <div className="overflow-x-auto">
              <div id="recaptcha-container-resend" className="min-h-[1px]" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm dark:border-[#25304B]">
              <button
                type="button"
                onClick={handleChangeNumber}
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Change number
              </button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResend}
                disabled={cooldown > 0 || resending}
                isLoading={resending}
                leftIcon={<RotateCw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 text-center">
            <Link to="/login">
              <Button size="lg" className="w-full">
                Return to Sign In
              </Button>
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
};
