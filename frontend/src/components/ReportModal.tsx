import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/useAuth';
import { verificationService, type ReportTargetType } from '../services/verificationService';
import { Icon } from './Icon';

type ReportModalProps = {
  targetType: ReportTargetType;
  targetId: number;
  targetLabel: string;
  onClose: () => void;
  onNavigate: (path: string) => void;
  onNotify: (message: string) => void;
};

const reasonOptions = [
  'Inaccurate or misleading information',
  'Expired or invalid opportunity details',
  'Spam or solicitation',
  'Inappropriate or unsafe conduct',
  'Duplicate listing',
  'Other concern',
];

export function ReportModal({ targetType, targetId, targetLabel, onClose, onNavigate, onNotify }: ReportModalProps) {
  const { token, user } = useAuth();
  const [reason, setReason] = useState(reasonOptions[0]);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token || !user) {
      onClose();
      onNavigate('/login');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await verificationService.submitReport(token, {
        targetType,
        targetId,
        reason,
        description: description.trim() || undefined,
      });
      onNotify('Report submitted for administrator moderation.');
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to submit report.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="gl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="report-modal-title">
      <div className="gl-modal">
        <div className="gl-modal__header">
          <div>
            <p className="eyebrow">Trust &amp; Safety</p>
            <h2 id="report-modal-title">Report {targetLabel}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close modal" onClick={onClose}>
            <Icon name="close" size={16} />
          </button>
        </div>

        <form className="gl-modal__form" onSubmit={(e) => void handleSubmit(e)}>
          <label className="gl-field">
            <span>Reason</span>
            <select value={reason} onChange={(e) => setReason(e.target.value)}>
              {reasonOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="gl-field">
            <span>Additional details</span>
            <textarea
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share context that helps our moderation team review this item accurately."
            />
          </label>

          {error && (
            <p className="gl-alert gl-alert--error" role="alert">
              {error}
            </p>
          )}

          <div className="gl-modal__actions">
            <button className="button button--outline" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button button--primary" type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
