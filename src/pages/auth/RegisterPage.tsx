import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/forms/Input';
import { Select } from '../../components/forms/Select';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import {
  normalizePhoneNumber,
  validateDisplayName,
  validateEmail,
  validatePhoneNumber,
} from '../../utils/validation';

const COUNTRY_CODES = [
  { value: '+91', label: 'IN (+91)' },
  { value: '+1', label: 'US / CA (+1)' },
  { value: '+44', label: 'UK (+44)' },
  { value: '+61', label: 'AU (+61)' },
  { value: '+65', label: 'SG (+65)' },
  { value: '+971', label: 'AE (+971)' },
];

export const RegisterPage: React.FC = () => {
  useDocumentTitle('Create Account');
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    isAuthenticated,
    isFirebaseReady,
    sendPhoneOtp,
    signInWithGoogle,
    setPendingVerification,
  } = useAuth();

  const [fullName, setFullName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [signingInGoogle, setSigningInGoogle] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingOtp) return;
    setError(null);

    const nameCheck = validateDisplayName(fullName);
    if (!nameCheck.valid) {
      setError(nameCheck.error || 'Please enter your full name.');
      return;
    }
    const normalizedPhone = normalizePhoneNumber(phoneInput, countryCode);
    const phoneCheck = validatePhoneNumber(normalizedPhone);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error || 'Please enter a valid mobile number.');
      return;
    }
    const emailCheck = validateEmail(email, false);
    if (!emailCheck.valid) {
      setError(emailCheck.error || 'Please enter a valid email address.');
      return;
    }

    setSendingOtp(true);
    try {
      const confirmedPhone = await sendPhoneOtp(phoneInput, countryCode, 'recaptcha-container-register');
      setPendingVerification({
        phoneNumber: confirmedPhone,
        displayName: fullName.trim(),
        email: email.trim(),
        mode: 'register',
      });
      showToast({
        type: 'success',
        title: 'Verification code sent',
        description: `Enter the 6-digit OTP sent to ${confirmedPhone}.`,
      });
      navigate('/verify-otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start verification.');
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
      showToast({ type: 'success', title: 'Account ready', description: 'Your VoteSphere profile has been created.' });
      navigate('/dashboard', { replace: true });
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
          Create your VoteSphere account
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Join elections as a voter or create and manage elections for your community.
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

        <Button
          variant="outline"
          size="lg"
          className="w-full"
          isLoading={signingInGoogle}
          disabled={!isFirebaseReady || sendingOtp}
          onClick={handleGoogleSignIn}
          leftIcon={<ShieldCheck className="h-4 w-4 text-[#4338CA] dark:text-[#818CF8]" aria-hidden="true" />}
        >
          Sign up with Google
        </Button>

        <div className="relative flex items-center py-1">
          <div className="w-full border-t border-slate-200 dark:border-[#25304B]" />
          <span className="shrink-0 bg-white px-3 text-xs font-medium uppercase tracking-wider text-slate-400 dark:bg-[#141B2D]">
            Or register with phone OTP
          </span>
          <div className="w-full border-t border-slate-200 dark:border-[#25304B]" />
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <Input
            label="Full name"
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            leftAddon={<User className="h-4 w-4" aria-hidden="true" />}
            required
          />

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
              placeholder="98765 43210"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              leftAddon={<Phone className="h-4 w-4" aria-hidden="true" />}
              required
            />
          </div>

          <Input
            label="Email address (optional)"
            type="email"
            placeholder="you@organization.org"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftAddon={<Mail className="h-4 w-4" aria-hidden="true" />}
            hint="Used only for optional election updates. Never shown publicly."
          />

          <div className="overflow-x-auto pt-1">
            <div id="recaptcha-container-register" className="min-h-[1px]" />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            isLoading={sendingOtp}
            disabled={!isFirebaseReady || signingInGoogle}
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          >
            Send OTP & verify number
          </Button>
        </form>

        <div className="border-t border-slate-200 pt-4 text-center text-sm dark:border-[#25304B]">
          <span className="text-slate-600 dark:text-slate-400">Already have an account? </span>
          <Link to="/login" className="font-medium text-[#4338CA] hover:underline dark:text-[#818CF8]">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
};
