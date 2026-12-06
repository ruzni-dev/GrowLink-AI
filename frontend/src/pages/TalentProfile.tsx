import { useEffect, useState } from 'react';
import { AppHeader } from '../components/AppHeader';
import { Icon } from '../components/Icon';
import { DetailPageSkeleton } from '../components/LuxurySkeletons';
import { MatchInsightPanel } from '../components/MatchInsightPanel';
import { ReportModal } from '../components/ReportModal';
import { talentService, type PublicTalent } from '../services/talentService';

type TalentProfileProps = {
  id: number;
  onNavigate: (path: string) => void;
  onNotify: (message: string) => void;
};

export function TalentProfile({ id, onNavigate, onNotify }: TalentProfileProps) {
  const [profile, setProfile] = useState<PublicTalent>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    talentService
      .getProfile(id)
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'This public profile is unavailable.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <DetailPageSkeleton
        shellClass="talent-profile"
        layoutClass="talent-profile__content"
        label="Loading public profile"
      />
    );
  }
  if (error || !profile) {
    return (
      <main className="discovery-state discovery-state--page discovery-state--error" role="alert">
        <h1>Profile unavailable</h1>
        <p>{error || 'This public profile could not be found.'}</p>
        <button className="button button--outline" type="button" onClick={() => onNavigate('/talents')}>
          Back to discovery
        </button>
      </main>
    );
  }

  const verifiedClaims = profile.verifiedClaims ?? [];

  async function shareProfile() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      onNotify('Public profile link copied to clipboard.');
    } catch {
      onNotify('Copy link from your browser address bar.');
    }
  }

  return (
    <main className="talent-profile">
      <AppHeader currentPath="/talents" onNavigate={onNavigate} />

      <div className="shell talent-profile__content">
        <div className="gl-breadcrumb">
          <button className="button button--ghost" type="button" onClick={() => onNavigate('/talents')}>
            ← Back to Talent Directory
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="button button--outline" type="button" onClick={() => void shareProfile()}>
              <Icon name="external" size={14} /> Share profile
            </button>
            <button className="button button--ghost" type="button" onClick={() => setReporting(true)}>
              <Icon name="flag" size={14} /> Report profile
            </button>
          </div>
        </div>

        <section className="talent-profile__hero">
          <div className="talent-profile__portrait">
            {profile.profileImage ? (
              <img src={profile.profileImage} alt="" referrerPolicy="no-referrer" />
            ) : (
              <span>
                {profile.fullName
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join('')
                  .toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 8 }}>
              <p className="eyebrow" style={{ margin: 0 }}>
                Public Profile
              </p>
              {verifiedClaims.length > 0 && (
                <span className="verified-pill verified-pill--light">
                  <Icon name="shield" size={13} /> {verifiedClaims.length} Verified{' '}
                  {verifiedClaims.length === 1 ? 'Claim' : 'Claims'}
                </span>
              )}
            </div>
            <h1>{profile.fullName}</h1>
            <p className="talent-profile__location">
              {[profile.location, profile.country].filter(Boolean).join(', ') || 'Location not listed'}
            </p>
            <p className="talent-profile__intro">
              {profile.bio || 'No introduction has been added yet.'}
            </p>
          </div>
        </section>

        <MatchInsightPanel targetType="talent" targetId={profile.id} />

        {verifiedClaims.length > 0 && (
          <section className="talent-profile__section" style={{ marginTop: 18 }}>
            <p className="eyebrow">Verified Credentials</p>
            <h2>Admin-reviewed claims</h2>
            <div className="public-verified-list">
              {verifiedClaims.map((claim) => (
                <span className="public-verified-chip" key={claim}>
                  <Icon name="shield" size={14} /> {claim.replace('_', ' ')}
                </span>
              ))}
            </div>
          </section>
        )}

        <div className="talent-profile__sections">
          <section className="talent-profile__section">
            <p className="eyebrow">01 / Expertise</p>
            <h2>Skills and strengths</h2>
            {profile.skills.length ? (
              <div className="public-skill-list">
                {profile.skills.map((skill) => (
                  <article key={skill.name}>
                    <div>
                      <h3>{skill.name}</h3>
                      <p>{skill.category?.replaceAll('_', ' ') || 'Community skill'}</p>
                    </div>
                    <span>
                      {skill.proficiencyLevel.toLowerCase()} · {skill.yearsOfExperience}{' '}
                      {skill.yearsOfExperience === 1 ? 'year' : 'years'}
                    </span>
                    {skill.description && <small>{skill.description}</small>}
                  </article>
                ))}
              </div>
            ) : (
              <p className="public-empty">No skills have been shared yet.</p>
            )}
          </section>

          <section className="talent-profile__section">
            <p className="eyebrow">02 / Learning</p>
            <h2>Education</h2>
            {profile.education.length ? (
              <div className="public-timeline">
                {profile.education.map((item) => (
                  <article key={item.id}>
                    <h3>
                      {item.qualification}
                      {item.fieldOfStudy ? ` · ${item.fieldOfStudy}` : ''}
                    </h3>
                    <p>{item.institutionName}</p>
                    <small>
                      {item.startYear ?? ''}
                      {item.startYear && (item.endYear || item.currentlyStudying) ? '–' : ''}
                      {item.currentlyStudying ? 'Present' : (item.endYear ?? '')}
                    </small>
                    {item.description && <p>{item.description}</p>}
                  </article>
                ))}
              </div>
            ) : (
              <p className="public-empty">No education has been shared yet.</p>
            )}
          </section>

          <section className="talent-profile__section">
            <p className="eyebrow">03 / Experience</p>
            <h2>Work and service</h2>
            {profile.workExperience.length ? (
              <div className="public-timeline">
                {profile.workExperience.map((item) => (
                  <article key={item.id}>
                    <h3>{item.jobTitle}</h3>
                    <p>
                      {item.organization}
                      {item.employmentType ? ` · ${item.employmentType}` : ''}
                    </p>
                    <small>
                      {item.startDate ?? ''}
                      {item.startDate && (item.endDate || item.currentlyWorking) ? '–' : ''}
                      {item.currentlyWorking ? 'Present' : (item.endDate ?? '')}
                    </small>
                    {item.description && <p>{item.description}</p>}
                  </article>
                ))}
              </div>
            ) : (
              <p className="public-empty">No work experience has been shared yet.</p>
            )}
          </section>

          <section className="talent-profile__section">
            <p className="eyebrow">04 / Interests</p>
            <h2>What matters to them</h2>
            {profile.interests.length ? (
              <div className="public-interest-list">
                {profile.interests.map((interest) => (
                  <span key={interest.id}>{interest.name}</span>
                ))}
              </div>
            ) : (
              <p className="public-empty">No interests have been shared yet.</p>
            )}
          </section>
        </div>
      </div>

      {reporting && (
        <ReportModal
          targetType="USER_PROFILE"
          targetId={profile.id}
          targetLabel={profile.fullName}
          onClose={() => setReporting(false)}
          onNavigate={onNavigate}
          onNotify={onNotify}
        />
      )}
    </main>
  );
}
