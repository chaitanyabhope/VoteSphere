import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, Smartphone, User } from 'lucide-react';
import { ROUTES } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../contexts/ToastContext';
import { requestPhoneOtp } from '../../services/auth/authService';
import {
  normalizePhoneNumber,
  validateDisplayName,
  validateEmail,
  validatePhoneNumber,
} from '../../utils/validation';
import { BrandLogo } from '../../components/common/BrandLogo';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Input } from '../../components/forms/Input';
import { Select } from '../../components/forms/Select';

const COUNTRY_CODES = [
  { value: '+91', label: 'India (+91)' },
  { value: '+1', label: 'United States / Canada (+1)' },
  { value: '+44', label: 'United Kingdom (+44)' },
  { value: '+61', label: 'Australia (+61)' },
  { value: '+65', label: 'Singapore (+65)' },
];

export const RegisterPage: React.FC = () => {
  useDocumentTitle('Create Account');
  const navigate = useNavigate();
  const { setPendingVerification } = useAuth();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [email, setEmail] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    const nameRes = validateDisplayName(displayName);
    if (!nameRes.valid && nameRes.error) nextErrors.displayName = nameRes.error;

    const normalized = normalizePhoneNumber(phoneInput, countryCode);
    const phoneRes = validatePhoneNumber(normalized);
    if (!phoneRes.valid && phoneRes.error) nextErrors.phoneNumber = phoneRes.error;

    const emailRes = validateEmail(email, false);
    if (!emailRes.valid && emailRes.error) nextErrors.email = emailRes.error;

    if (!acceptedTerms) {
      nextErrors.terms = 'Please acknowledge the Part 1 terms preview to continue.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    const response = await requestPhoneOtp({
      phoneNumber: normalized,
      displayName: displayName.trim(),
      mode: 'register',
    });
    setLoading(false);

    setPendingVerification({
      phoneNumber: normalized,
      displayName: displayName.trim(),
      mode: 'register',
    });

    if (!response.ok) {
      showToast({
        title: 'Registration preview only',
        description: 'Firebase Auth is not connected yet. Proceeding to OTP UI preview.',
        type: 'info',
      });
    }

    navigate(ROUTES.verifyOtp);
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
              Get started with VoteSphere
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Preview the profile setup and passwordless mobile registration flow.
            </p>
          </div>
        </div>

        <DemoBanner
          title="Registration UI Preview (Part 1)"
          description="No personal data is stored or sent to a server. Aadhaar numbers are never requested."
        />

        <Card padding="lg">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Full name"
              autoComplete="name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="e.g. Ananya Deshmukh"
              leftAddon={<User className="h-4 w-4" aria-hidden="true" />}
              error={errors.displayName}
              required
            />

            <Select
              label="Country / Region code"
              value={countryCode}
              onChange={(event) => setCountryCode(event.target.value)}
              options={COUNTRY_CODES}
            />

            <Input
              label="Mobile number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phoneInput}
              onChange={(event) => setPhoneInput(event.target.value)}
              placeholder="98765 43210"
              leftAddon={<Smartphone className="h-4 w-4" aria-hidden="true" />}
              error={errors.phoneNumber}
              required
            />

            <Input
              label="Email address (optional)"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@organization.example"
              leftAddon={<Mail className="h-4 w-4" aria-hidden="true" />}
              error={errors.email}
            />

            <div className="space-y-1 pt-1">
              <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(event) => setAcceptedTerms(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#3157D5] focus:ring-[#3157D5]"
                />
                <span>
                  I understand this is the Part 1 interface preview and have read the{' '}
                  <Link to={ROUTES.terms} className="text-[#3157D5] dark:text-[#93ADFF] hover:underline">
                    Terms
                  </Link>{' '}
                  and{' '}
                  <Link to={ROUTES.privacy} className="text-[#3157D5] dark:text-[#93ADFF] hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {errors.terms && (
                <p role="alert" className="text-xs font-medium text-[#DC4545] dark:text-[#F87171]">
                  {errors.terms}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={loading}
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Continue to Verification UI
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link
            to={ROUTES.login}
            className="font-semibold text-[#3157D5] dark:text-[#93ADFF] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
