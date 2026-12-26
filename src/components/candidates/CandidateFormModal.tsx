import React, { useEffect, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../forms/Input';
import { Textarea } from '../forms/Textarea';
import { validateCandidateForm } from '../../utils/wizardValidation';
import type { ManagedCandidate } from '../../types/prompt3';

const AVATAR_COLORS = ['#4338CA', '#7C3AED', '#0891B2', '#059669', '#D97706', '#BE185D'];

interface CandidateFormModalProps {
  open: boolean;
  onClose: () => void;
  defaultOrganization: string;
  initialCandidate?: ManagedCandidate | null;
  onSubmit: (data: Omit<ManagedCandidate, 'id' | 'electionId' | 'orderIndex'>) => void;
}

export const CandidateFormModal: React.FC<CandidateFormModalProps> = ({
  open,
  onClose,
  defaultOrganization,
  initialCandidate,
  onSubmit,
}) => {
  const [fullName, setFullName] = useState('');
  const [position, setPosition] = useState('');
  const [shortBio, setShortBio] = useState('');
  const [biography, setBiography] = useState('');
  const [vision, setVision] = useState('');
  const [mission, setMission] = useState('');
  const [manifesto, setManifesto] = useState('');
  const [socialLink, setSocialLink] = useState('');
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (initialCandidate) {
      setFullName(initialCandidate.fullName);
      setPosition(initialCandidate.position);
      setShortBio(initialCandidate.shortBio);
      setBiography(initialCandidate.biography);
      setVision(initialCandidate.vision);
      setMission(initialCandidate.mission);
      setManifesto(initialCandidate.manifesto);
      setSocialLink(initialCandidate.socialLink ?? '');
      setAvatarColor(initialCandidate.avatarColor);
      setPhotoPreviewUrl(initialCandidate.photoPreviewUrl ?? '');
    } else {
      setFullName('');
      setPosition('');
      setShortBio('');
      setBiography('');
      setVision('');
      setMission('');
      setManifesto('');
      setSocialLink('');
      setAvatarColor(AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]);
      setPhotoPreviewUrl('');
    }
    setErrors({});
  }, [open, initialCandidate]);

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setPhotoPreviewUrl(objectUrl);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateCandidateForm({
      fullName,
      position,
      shortBio,
      vision,
      socialLink,
    });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    onSubmit({
      fullName: fullName.trim(),
      position: position.trim(),
      organization: defaultOrganization,
      avatarColor,
      photoPreviewUrl: photoPreviewUrl || undefined,
      shortBio: shortBio.trim(),
      biography: biography.trim() || shortBio.trim(),
      vision: vision.trim(),
      mission: mission.trim() || vision.trim(),
      manifesto: manifesto.trim(),
      socialLink: socialLink.trim() || undefined,
    });
    onClose();
  };

  const initials = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'CN';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialCandidate ? 'Edit Candidate' : 'Add Candidate'}
      description="Changes update local demo state only. Photo uploads remain local in your browser preview."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" form="candidate-form-modal">
            {initialCandidate ? 'Save Changes' : 'Add Candidate'}
          </Button>
        </>
      }
    >
      <form id="candidate-form-modal" onSubmit={handleSave} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-[#25304B]">
          {photoPreviewUrl ? (
            <img
              src={photoPreviewUrl}
              alt={`${fullName || 'Candidate'} preview`}
              className="h-16 w-16 rounded-full object-cover border border-slate-200 dark:border-[#25304B] shrink-0"
            />
          ) : (
            <span
              style={{ backgroundColor: avatarColor }}
              className="inline-flex h-16 w-16 items-center justify-center rounded-full text-white text-lg font-bold shrink-0"
              aria-hidden="true"
            >
              {initials}
            </span>
          )}
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-[#303E5E] bg-white dark:bg-[#0F1526] text-xs font-medium text-[#0F172A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1A243B] cursor-pointer transition-colors">
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload Photo Preview</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
              {photoPreviewUrl && (
                <button
                  type="button"
                  onClick={() => setPhotoPreviewUrl('')}
                  className="inline-flex items-center gap-1 h-9 px-2.5 rounded-lg text-xs font-medium text-[#DC2626] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-1">Badge color:</span>
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  aria-label={`Set avatar color ${color}`}
                  style={{ backgroundColor: color }}
                  className={`h-5 w-5 rounded-full cursor-pointer transition-transform ${
                    avatarColor === color ? 'ring-2 ring-offset-2 ring-[#4338CA] dark:ring-[#22D3EE] scale-110' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Meera Iyer"
            error={errors.fullName}
          />
          <Input
            label="Position / Role"
            required
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder="e.g., Senate President"
            error={errors.position}
          />
        </div>

        <Textarea
          label="Short Bio"
          required
          rows={2}
          value={shortBio}
          onChange={(e) => setShortBio(e.target.value)}
          placeholder="Concise summary displayed on election and voting cards."
          error={errors.shortBio}
        />

        <Textarea
          label="Full Biography"
          rows={3}
          value={biography}
          onChange={(e) => setBiography(e.target.value)}
          placeholder="Background, experience, and community involvement."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Textarea
            label="Vision"
            required
            rows={2}
            value={vision}
            onChange={(e) => setVision(e.target.value)}
            placeholder="Key long-term direction."
            error={errors.vision}
          />
          <Textarea
            label="Mission"
            rows={2}
            value={mission}
            onChange={(e) => setMission(e.target.value)}
            placeholder="Practical actions planned."
          />
        </div>

        <Textarea
          label="Manifesto / Priorities"
          rows={3}
          value={manifesto}
          onChange={(e) => setManifesto(e.target.value)}
          placeholder="List concrete priorities (one per line)."
        />

        <Input
          label="Optional Profile or Social Link"
          type="url"
          value={socialLink}
          onChange={(e) => setSocialLink(e.target.value)}
          placeholder="https://example.org/profile"
          error={errors.socialLink}
        />
      </form>
    </Modal>
  );
};
