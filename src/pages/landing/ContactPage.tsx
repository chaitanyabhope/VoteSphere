import React, { useState } from 'react';
import { Mail, MapPin, MessageSquare } from 'lucide-react';
import { APP_INFO } from '../../constants';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../contexts/ToastContext';
import { validateContactMessage, validateDisplayName, validateEmail } from '../../utils/validation';
import { Card } from '../../components/common/Card';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Input } from '../../components/forms/Input';
import { Textarea } from '../../components/forms/Textarea';
import { Button } from '../../components/common/Button';

export const ContactPage: React.FC = () => {
  useDocumentTitle('Contact');
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    const nameRes = validateDisplayName(name);
    if (!nameRes.valid && nameRes.error) nextErrors.name = nameRes.error;

    const emailRes = validateEmail(email, true);
    if (!emailRes.valid && emailRes.error) nextErrors.email = emailRes.error;

    const msgRes = validateContactMessage(message);
    if (!msgRes.valid && msgRes.error) nextErrors.message = msgRes.error;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmittedNotice(true);
    showToast({
      title: 'Form validated (backend not connected)',
      description: 'Email delivery will be wired up in a future phase. No message was transmitted.',
      type: 'info',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-[#3157D5] dark:text-[#93ADFF]">Contact</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#14213D] dark:text-white">
          Get in touch with VoteSphere
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Questions about adapting VoteSphere for your campus, housing society, or organization?
          Test the validated contact form UI below.
        </p>
      </div>

      <DemoBanner
        title="Backend mail service not connected in Part 1"
        description="Submitting this form validates all fields client-side but does not send or persist messages to a server yet."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <Card padding="lg" className="lg:col-span-7">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSubmittedNotice(false);
                }}
                placeholder="e.g. Rohan Kulkarni"
                error={errors.name}
                required
              />
              <Input
                label="Email address"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubmittedNotice(false);
                }}
                placeholder="you@organization.example"
                error={errors.email}
                required
              />
            </div>

            <Input
              label="Organization (optional)"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="School, company, association, or society"
            />

            <Textarea
              label="How can we help?"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setSubmittedNotice(false);
              }}
              placeholder="Share details about your election requirements..."
              error={errors.message}
              rows={5}
              required
            />

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Client-side validation active. No external message transmitted.
              </p>
              <Button type="submit" variant="primary" size="md">
                Validate Inquiry
              </Button>
            </div>

            {submittedNotice && (
              <div
                role="status"
                className="rounded-lg border border-[#3157D5]/30 bg-[#3157D5]/8 dark:bg-[#3157D5]/15 px-4 py-3 text-sm text-[#14213D] dark:text-slate-100"
              >
                Your inquiry passed validation checks. Connect a backend endpoint or Cloud Function
                in a future phase to deliver messages.
              </div>
            )}
          </form>
        </Card>

        <div className="lg:col-span-5 space-y-4">
          <Card padding="md" className="flex items-start gap-3.5">
            <Mail className="h-5 w-5 text-[#3157D5] dark:text-[#93ADFF] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#14213D] dark:text-white">Email</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">{APP_INFO.contactEmail}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{APP_INFO.supportNote}</p>
            </div>
          </Card>

          <Card padding="md" className="flex items-start gap-3.5">
            <MessageSquare className="h-5 w-5 text-[#3157D5] dark:text-[#93ADFF] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#14213D] dark:text-white">
                Deployment Architecture
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Frontend is structured for GitHub Pages or Firebase Hosting; secure auth and data
                services will be hosted on Firebase.
              </p>
            </div>
          </Card>

          <Card padding="md" className="flex items-start gap-3.5">
            <MapPin className="h-5 w-5 text-[#3157D5] dark:text-[#93ADFF] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#14213D] dark:text-white">Availability</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Open to global institutions, campuses, teams, and community associations.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
