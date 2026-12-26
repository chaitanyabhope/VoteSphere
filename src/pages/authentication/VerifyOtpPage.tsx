import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info, ShieldCheck } from 'lucide-react';
import { ROUTES } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../contexts/ToastContext';
import { verifyPhoneOtp } from '../../services/auth/authService';
import { validateOtpCode } from '../../utils/validation';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { DemoBanner } from '../../components/common/DemoBanner';

const OTP_LENGTH = 6;

export const VerifyOtpPage: React.FC = () => {
  useDocumentTitle('Verify OTP');
  const { pendingPhoneNumber, pendingAuthMode } = useAuth();
  const { showToast } = useToast();

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState<string | undefined>();
  const [serviceMessage, setServiceMessage] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = window.setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendTimer]);

  const handleDigitChange = (index: number, rawValue: string) => {
    const clean = rawValue.replace(/\D/g, '');
    if (clean.length > 1) {
      // Handle paste across inputs
      const next = [...digits];
      for (let i = 0; i < OTP_LENGTH && index + i < OTP_LENGTH; i++) {
        next[index + i] = clean[i] ?? '';
      }
      setDigits(next);
      setError(undefined);
      const focusIdx = Math.min(index + clean.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    setError(undefined);
    setServiceMessage(undefined);
    if (clean && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const otpCode = digits.join('');
    const check = validateOtpCode(otpCode);
    if (!check.valid) {
      setError(check.error);
      return;
    }

    setLoading(true);
    const result = await verifyPhoneOtp({
      phoneNumber: pendingPhoneNumber || 'not-provided',
      otpCode,
    });
    setLoading(false);

    if (!result.ok) {
      setServiceMessage(result.error);
      showToast({
        title: 'Verification disabled in Part 1',
        description: 'Connect Firebase Phone Authentication in Part 2 to enable real OTP checks.',
        type: 'warning',
      });
    }
  };

  const handleResendPreview = () => {
    setResendTimer(30);
    showToast({
      title: 'Resend preview only',
      description: 'No SMS was sent because Firebase Authentication is not connected yet.',
      type: 'info',
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 sm:py-16">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Link to={ROUTES.home} className="inline-flex">
            <BrandLogo size="lg" />
          </Link>
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-white">
              Enter verification code
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {pendingPhoneNumber
                ? `UI preview for ${pendingAuthMode === 'register' ? 'registration' : 'sign-in'} to `
                : 'Preview the 6-digit OTP entry interface for Firebase Phone Authentication.'}
              {pendingPhoneNumber && (
                <span className="font-mono font-medium text-[#14213D] dark:text-slate-200">
                  {pendingPhoneNumber}
                </span>
              )}
            </p>
          </div>
        </div>

        <DemoBanner
          title="No SMS OTP was dispatched"
          description="This screen demonstrates accessible 6-digit OTP entry and validation. Real verification is intentionally disabled until Firebase Authentication is configured."
        />

        <Card padding="lg">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <fieldset className="space-y-3">
              <legend className="text-sm font-medium text-[#14213D] dark:text-slate-200">
                6-digit verification code
              </legend>
              <div className="grid grid-cols-6 gap-2.5">
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                    maxLength={6}
                    aria-label={`Digit ${idx + 1}`}
                    value={digit}
                    onChange={(event) => handleDigitChange(idx, event.target.value)}
                    onKeyDown={(event) => handleKeyDown(idx, event)}
                    className="h-12 w-full text-center font-mono text-lg font-semibold rounded-lg border border-slate-300 dark:border-[#2B3B57] bg-white dark:bg-[#0F172A] text-[#14213D] dark:text-white focus:border-[#3157D5] dark:focus:border-[#7657E8] transition-colors"
                  />
                ))}
              </div>
              {error && (
                <p role="alert" className="text-xs font-medium text-[#DC4545] dark:text-[#F87171]">
                  {error}
                </p>
              )}
            </fieldset>

            {serviceMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-[#E8A23A]/40 bg-[#E8A23A]/10 px-3.5 py-3 text-xs leading-relaxed text-[#7C4A03] dark:text-[#FCD34D]"
              >
                <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{serviceMessage}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={loading}
              leftIcon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            >
              Test OTP Validation
            </Button>

            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <Link
                to={pendingAuthMode === 'register' ? ROUTES.register : ROUTES.login}
                className="inline-flex items-center gap-1 hover:text-[#14213D] dark:hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Change number</span>
              </Link>

              {resendTimer > 0 ? (
                <span className="tabular-nums">Resend available in {resendTimer}s</span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendPreview}
                  className="font-semibold text-[#3157D5] dark:text-[#93ADFF] hover:underline cursor-pointer"
                >
                  Resend code (preview)
                </button>
              )}
            </div>
          </form>
        </Card>

        <div className="text-center">
          <Link
            to={ROUTES.dashboard}
            className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#3157D5] dark:hover:text-[#93ADFF]"
          >
            Preview Dashboard UI instead →
          </Link>
        </div>
      </div>
    </div>
  );
};
