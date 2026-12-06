import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../context/useAuth';
import {
  verificationService,
  type VerificationRecord,
  type VerificationType,
} from '../services/verificationService';
import { Icon } from './Icon';

type VerificationSectionProps = {
  onNotify: (message: string) => void;
};

const verificationTypes: { value: VerificationType; label: string }[] = [
  { value: 'EDUCATION', label: 'Education & Academic Degree' },
  { value: 'PROFESSIONAL_EXPERIENCE', label: 'Professional Experience' },
  { value: 'TECHNICAL_SKILL', label: 'Technical Skill Evidence' },
  { value: 'TRAINING_CERTIFICATE', label: 'Training & Certificate' },
  { value: 'ACHIEVEMENT', label: 'Community / Sporting Achievement' },
  { value: 'OTHER', label: 'Organizational Affiliation / Other' },
];

export function VerificationSection({ onNotify }: VerificationSectionProps) {
  const { token, user } = useAuth();
  const [items, setItems] = useState<VerificationRecord[]>([]);
  const [openForm, setOpenForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verificationType, setVerificationType] = useState<VerificationType>('EDUCATION');
  const [claimTitle, setClaimTitle] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceReference, setEvidenceReference] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setItems(await verificationService.myVerifications(token));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setError('');
    if (!claimTitle.trim() || !description.trim()) {
      setError('Provide both the claim title and supporting description.');
      return;
    }
    setSaving(true);
    try {
      await verificationService.submitVerification(token, {
        verificationType,
        claimTitle: claimTitle.trim(),
        description: description.trim(),
        evidenceReference: evidenceReference.trim() || undefined,
      });
      setClaimTitle('');
      setDescription('');
      setEvidenceReference('');
      setOpenForm(false);
      onNotify('Verification claim submitted for administrator review.');
      await load();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to submit verification request.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="profile-card">
      <div className="profile-card__heading">
        <div>
          <p className="eyebrow">06 / Trust &amp; Verification</p>
          <h2>Claim-specific verification</h2>
          <p className="profile-card__sub">
            Verify individual degrees, roles, or certifications. Approved claims display a trusted badge on your public profile without exposing private evidence references.
          </p>
        </div>
        <button
          className="button button--outline"
          type="button"
          onClick={() => setOpenForm(!openForm)}
          disabled={user?.status !== 'ACTIVE'}
        >
          <Icon name={openForm ? 'close' : 'shield'} size={15} />
          <span>{openForm ? 'Close' : 'Submit claim'}</span>
        </button>
      </div>

      {loading ? (
        <div className="gl-skel-stack" role="status" aria-label="Loading verification claims" style={{ gap: 12 }}>
          <div className="gl-skel-card gl-skel-card--compact" aria-hidden="true">
            <span className="gl-skel gl-skel-pill" />
            <span className="gl-skel gl-skel-line gl-skel-line--title" />
            <span className="gl-skel gl-skel-line gl-skel-line--lg" />
          </div>
          <div className="gl-skel-card gl-skel-card--compact" aria-hidden="true">
            <span className="gl-skel gl-skel-pill" />
            <span className="gl-skel gl-skel-line gl-skel-line--title" />
            <span className="gl-skel gl-skel-line gl-skel-line--md" />
          </div>
        </div>
      ) : items.length === 0 ? (
        <p className="profile-empty">No verification claims submitted yet. Submit a credential to build higher trust with learners and organizations.</p>
      ) : (
        <div className="verification-list">
          {items.map((item) => (
            <article className="profile-list-item" key={item.id}>
              <div>
                <div className="verification-item__head">
                  <span className={`trust-badge trust-badge--${item.status.toLowerCase()}`}>
                    <Icon name={item.status === 'APPROVED' ? 'shield' : 'clock'} size={12} />
                    {item.status.replaceAll('_', ' ')}
                  </span>
                  <small>{item.verificationType.replaceAll('_', ' ')}</small>
                </div>
                <h3>{item.claimTitle}</h3>
                <p>{item.description}</p>
                {item.reviewNotes && (
                  <small className="verification-item__note">Reviewer note: {item.reviewNotes}</small>
                )}
              </div>
              <div className="profile-list-item__actions">
                <small>{new Date(item.submittedAt).toLocaleDateString()}</small>
              </div>
            </article>
          ))}
        </div>
      )}

      {openForm && (
        <form className="profile-inline-form" onSubmit={(e) => void submit(e)}>
          <div className="profile-form__row">
            <label className="profile-field">
              <span>Claim category</span>
              <select
                value={verificationType}
                onChange={(e) => setVerificationType(e.target.value as VerificationType)}
              >
                {verificationTypes.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="profile-field">
              <span>Private reference ID / URL (admin only)</span>
              <input
                value={evidenceReference}
                onChange={(e) => setEvidenceReference(e.target.value)}
                maxLength={500}
                placeholder="e.g. UOV-CERT-2026-104 or registry ID"
              />
            </label>
          </div>

          <label className="profile-field">
            <span>Claim title</span>
            <input
              value={claimTitle}
              onChange={(e) => setClaimTitle(e.target.value)}
              maxLength={180}
              placeholder="e.g. B.Sc. in Information & Communication Technology — University of Vavuniya"
              required
            />
          </label>

          <label className="profile-field">
            <span>Verification details</span>
            <textarea
              className="profile-textarea"
              rows={3}
              maxLength={3000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issuing institution, dates, and how an administrator can validate this claim."
              required
            />
          </label>

          {error && (
            <p className="gl-alert gl-alert--error" role="alert">
              {error}
            </p>
          )}

          <div>
            <button className="button button--primary" type="submit" disabled={saving}>
              {saving ? 'Submitting...' : 'Submit for review'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
