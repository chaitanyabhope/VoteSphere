import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ELECTION_CATEGORIES, ROUTES } from '../../constants';
import { createElectionDraft } from '../../services/elections/electionService';
import { validateElectionDraftDates } from '../../utils/validation';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../contexts/ToastContext';
import type { ElectionAccessType, ElectionCategory, ElectionType } from '../../types';
import { Card } from '../../components/common/Card';
import { DemoBanner } from '../../components/common/DemoBanner';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/forms/Input';
import { Textarea } from '../../components/forms/Textarea';
import { Select } from '../../components/forms/Select';

export const CreateElectionPage: React.FC = () => {
  useDocumentTitle('Create Election');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [category, setCategory] = useState<ElectionCategory>('education');
  const [electionType, setElectionType] = useState<ElectionType>('single_choice');
  const [accessType, setAccessType] = useState<ElectionAccessType>('private_invite');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (title.trim().length < 5) {
      nextErrors.title = 'Enter a descriptive election title (at least 5 characters).';
    }
    if (organizationName.trim().length < 2) {
      nextErrors.organizationName = 'Enter the organizing institution or group name.';
    }
    if (description.trim().length < 15) {
      nextErrors.description = 'Provide a brief description (at least 15 characters).';
    }

    const dateRes = validateElectionDraftDates(startAt, endAt);
    if (!dateRes.valid && dateRes.error) {
      nextErrors.dates = dateRes.error;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const result = await createElectionDraft({
      title: title.trim(),
      organizationName: organizationName.trim(),
      category,
      electionType,
      accessType,
      startAt,
      endAt,
      description: description.trim(),
    });
    setSubmitting(false);

    if (!result.ok) {
      showToast({
        title: 'Firestore not connected yet',
        description: result.error,
        type: 'warning',
      });
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14213D] dark:text-white">
          Create Election
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Preview and validate the election configuration form prepared for Cloud Firestore.
        </p>
      </div>

      <DemoBanner
        title="Placeholder UI — Database writes disabled"
        description="Form validation works immediately. Saving new elections requires Firebase Authentication and Cloud Firestore integration in a subsequent phase."
      />

      <Card padding="lg">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <Input
            label="Election title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Annual Executive Committee Election"
            error={errors.title}
            required
          />

          <Input
            label="Organization or group name"
            value={organizationName}
            onChange={(event) => setOrganizationName(event.target.value)}
            placeholder="e.g. Northbridge Institute of Technology"
            error={errors.organizationName}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Category"
              value={category}
              onChange={(event) => setCategory(event.target.value as ElectionCategory)}
              options={ELECTION_CATEGORIES.map((item) => ({ value: item.id, label: item.label }))}
            />

            <Select
              label="Ballot type"
              value={electionType}
              onChange={(event) => setElectionType(event.target.value as ElectionType)}
              options={[
                { value: 'single_choice', label: 'Single Choice' },
                { value: 'multiple_choice', label: 'Multiple Choice' },
                { value: 'ranked_choice', label: 'Ranked Choice' },
                { value: 'referendum', label: 'Yes / No Resolution' },
              ]}
            />

            <Select
              label="Access control"
              value={accessType}
              onChange={(event) => setAccessType(event.target.value as ElectionAccessType)}
              options={[
                { value: 'public', label: 'Public' },
                { value: 'private_invite', label: 'Invite Only' },
                { value: 'access_key', label: 'Access Key' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Start date & time"
              type="datetime-local"
              value={startAt}
              onChange={(event) => setStartAt(event.target.value)}
              required
            />
            <Input
              label="End date & time"
              type="datetime-local"
              value={endAt}
              onChange={(event) => setEndAt(event.target.value)}
              required
            />
          </div>
          {errors.dates && (
            <p role="alert" className="text-xs font-medium text-[#DC4545] dark:text-[#F87171] -mt-3">
              {errors.dates}
            </p>
          )}

          <Textarea
            label="Election description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the purpose, eligibility rules, and timeline for participants..."
            error={errors.description}
            rows={4}
            required
          />

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-200/80 dark:border-[#24324B]">
            <Button variant="outline" onClick={() => navigate(ROUTES.dashboard)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting}>
              Validate Draft Setup
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
