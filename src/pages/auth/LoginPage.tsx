import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Phone, ShieldCheck, AlertCircle } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/forms/Input';
import { Select } from '../../components/forms/Select';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { validatePhoneNumber, normalizePhoneNumber } from '../../utils/validation';

const COUNTRY_CODES = [
  { value: '+91', label: 'IN (+91)' },
  { value: '+1', label: 'US / CA (+1)' },
  { value: '+44', label: 'UK (+44)' },
  { value: '+61', label: 'AU (+61)' },
  { value: '+65', label: 'SG (+65)' },
  { value: '+971', label: 'AE (+971)' },
];

function getSafeRedirectPath(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  if (typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') && from !== '/login') {
    return from;
  }
  return '/dashboard';
}

export const LoginPage: React.FC = () => {
  useDocumentTitle('Sign In');
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = getSafeRedirectPath(location.state);
  const wasRedirected = Boolean((location.state as { from?: string } | null)?.from);
  const { showToast } = useToast();
  const {
    isAuthenticated,
    isFirebaseReady,
    sendPhoneOtp,
    signInWithGoogle,
    setPendingVerification,
  } = useAuth();

  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [signingInGoogle, setSigningInGoogle] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTarget, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTarget]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingOtp) return;
    setError(null);

    const normalized = normalizePhoneNumber(phoneInput, countryCode);
    const check = validatePhoneNumber(normalized);
    if (!check.valid) {
      setError(check.error || 'Enter a valid mobile number.');
      return;
    }

    setSendingOtp(true);
    try {
      const confirmedPhone = await sendPhoneOtp(phoneInput, countryCode, 'recaptcha-container');
      setPendingVerification({ phoneNumber: confirmedPhone, mode: 'login' });
      showToast({ type: 'success', title: 'OTP sent', description: `Verification code sent to ${confirmedPhone}.` });
      navigate('/verify-otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP right now.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (signingInGoogle) return;
    setError(null);
    setSigningInGoogle(true);
    try {
      await signInWithGoogle();
      showToast({ type: 'success', title: 'Signed in', description: 'Welcome back to VoteSphere.' });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in could not be completed.');
    } finally {
      setSigningInGoogle(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6 lg:py-20">
      <div className="mb-8 text-center">
        <div className="mb-5 flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <h1 className="font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
          Sign in to VoteSphere
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Use your verified Google account or mobile number with Firebase Phone OTP.
        </p>
      </div>

      <Card padding="lg" className="space-y-6">
        {wasRedirected && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-[#4338CA]/30 bg-[#4338CA]/5 px-3.5 py-3 text-xs text-[#312E81] dark:border-[#6366F1]/40 dark:bg-[#4F46E5]/15 dark:text-[#C7D2FE]"
          >
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Please sign in to access your VoteSphere dashboard and elections.</span>
          </div>
        )}

        {!isFirebaseReady && (
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-300/70 bg-amber-50 px-3.5 py-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Firebase client configuration is missing. Set your VITE_FIREBASE_* values in .env.local.</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <Button
          variant="outline"
          size="lg"
          className="w-full"
          isLoading={signingInGoogle}
          onClick={handleGoogleSignIn}
          disabled={!isFirebaseReady || sendingOtp}
          leftIcon={<ShieldCheck className="h-4 w-4 text-[#4338CA] dark:text-[#818CF8]" aria-hidden="true" />}
        >
          Continue with Google
        </Button>

        <div className="relative flex items-center py-1">
          <div className="w-full border-t border-slate-200 dark:border-[#25304B]" />
          <span className="shrink-0 bg-white px-3 text-xs font-medium uppercase tracking-wider text-slate-400 dark:bg-[#141B2D]">
            Or sign in with phone OTP
          </span>
          <div className="w-full border-t border-slate-200 dark:border-[#25304B]" />
        </div>

        <form onSubmit={handleSendOtp} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[140px_1fr]">
            <Select
              label="Country"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              options={COUNTRY_CODES}
            />
            <Input
              label="Mobile number"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="98765 43210"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              leftAddon={<Phone className="h-4 w-4" aria-hidden="true" />}
              required
            />
          </div>

          <div className="overflow-x-auto pt-1">
            <div id="recaptcha-container" className="min-h-[1px]" />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            isLoading={sendingOtp}
            disabled={!isFirebaseReady || signingInGoogle}
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Send verification OTP
          </Button>
        </form>

        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Note: Google Sign-In works immediately. Phone OTP requires enabling the Phone provider and adding this domain in Firebase Console. We never ask for passwords or Aadhaar numbers.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm dark:border-[#25304B]">
          <Link to="/register" className="font-medium text-[#4338CA] hover:underline dark:text-[#818CF8]">
            Create an account
          </Link>
          <Link to="/forgot-password" className="text-slate-600 hover:text-[#0F172A] hover:underline dark:text-slate-400 dark:hover:text-white">
            Need help signing in?
          </Link>
        </div>
      </Card>

      <div className="mt-6 flex flex-col items-center gap-3 text-center">
        <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Protected by Firebase Authentication & reCAPTCHA</span>
        </div>
      </div>
    </div>
  );
};
