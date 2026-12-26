import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldAlert, Smartphone } from 'lucide-react';
import { ROUTES } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../contexts/ToastContext';
import { requestPhoneOtp } from '../../services/auth/authService';
import { normalizePhoneNumber, validatePhoneNumber } from '../../utils/validation';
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

export const LoginPage: React.FC = () => {
  useDocumentTitle('Login');
  const navigate = useNavigate();
  const { setPendingVerification } = useAuth();
  const { showToast } = useToast();

  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalized = normalizePhoneNumber(phoneInput, countryCode);
    const check = validatePhoneNumber(normalized);
    if (!check.valid) {
      setError(check.error);
      return;
    }

    setError(undefined);
    setLoading(true);
    const response = await requestPhoneOtp({ phoneNumber: normalized, mode: 'login' });
    setLoading(false);

    setPendingVerification({ phoneNumber: normalized, mode: 'login' });

    if (!response.ok) {
      showToast({
        title: 'Firebase Phone Auth not connected',
        description: 'Opening the OTP verification UI preview only. No SMS was sent.',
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
              Sign in with mobile OTP
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Passwordless verification prepared for Firebase Phone Authentication.
            </p>
          </div>
        </div>

        <DemoBanner
          title="Authentication UI Preview (Part 1)"
          description="No real OTP is sent and no login session is created until Firebase Authentication is connected in Part 2."
        />

        <Card padding="lg">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
              onChange={(event) => {
                setPhoneInput(event.target.value);
                if (error) setError(undefined);
              }}
              placeholder="98765 43210"
              leftAddon={<Smartphone className="h-4 w-4" aria-hidden="true" />}
              hint="VoteSphere never collects Aadhaar numbers or Aadhaar OTPs."
              error={error}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={loading}
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Continue to OTP Verification UI
            </Button>

            <div className="flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-[#0F172A] px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-400">
              <ShieldAlert className="h-4 w-4 text-[#3157D5] dark:text-[#819CFF] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                You will be guided to the verification screen preview without creating a fake
                account session.
              </span>
            </div>
          </form>
        </Card>

        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          New to VoteSphere?{' '}
          <Link
            to={ROUTES.register}
            className="font-semibold text-[#3157D5] dark:text-[#93ADFF] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};
