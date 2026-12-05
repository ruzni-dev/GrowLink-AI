import { useEffect, useState } from 'react';
import { talentService, type PublicTalent } from '../services/talentService';
import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';

type FeaturedTalentsProps = {
  onNavigate: (path: string) => void;
};

const toneOrder = ['emerald', 'navy', 'gold'];

export function FeaturedTalents({ onNavigate }: FeaturedTalentsProps) {
  const [talents, setTalents] = useState<PublicTalent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    talentService
      .search({ page: 0, size: 3, sortBy: 'recent' })
      .then((page) => {
        if (active) setTalents(page.content);
      })
      .catch(() => {
        if (active) setTalents([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!loading && talents.length === 0) return null;

  return (
    <section className="section section--cream">
      <div className="shell">
        <div className="section-heading-row">
          <SectionHeading
            eyebrow="Community Spotlight"
            title="Meet verified voices in the network"
            description="Public member profiles sharing practical skills, academic guidance, and mentorship across the community."
          />
          <button className="text-link" type="button" onClick={() => onNavigate('/talents')}>
            <span>Explore full directory</span>
            <Icon name="arrow" size={16} />
          </button>
        </div>

        {loading ? (
          <div className="talent-grid">
            {[0, 1, 2].map((idx) => (
              <div className="talent-card talent-card--skeleton" key={idx} aria-hidden="true" />
            ))}
          </div>
        ) : (
          <div className="talent-grid">
            {talents.map((talent, index) => {
              const initials = talent.fullName
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part[0])
                .join('')
                .toUpperCase();
              const tone = toneOrder[index % toneOrder.length];
              const verifiedCount = talent.verifiedClaims?.length ?? 0;

              return (
                <article className="talent-card" key={talent.id}>
                  <div className={`talent-card__avatar talent-card__avatar--${tone}`}>
                    {talent.profileImage ? (
                      <img src={talent.profileImage} alt="" referrerPolicy="no-referrer" />
                    ) : (
                      <span>{initials}</span>
                    )}
                  </div>

                  <div className="talent-card__content">
                    <div className="talent-card__title">
                      <div>
                        <h3>{talent.fullName}</h3>
                        <p>{talent.workExperience[0]?.jobTitle || talent.education[0]?.qualification || 'Community Member'}</p>
                      </div>
                      {verifiedCount > 0 && (
                        <span className="verified-pill" title={`${verifiedCount} verified claim(s)`}>
                          <Icon name="shield" size={13} /> Verified
                        </span>
                      )}
                    </div>

                    <div className="talent-card__skills">
                      {talent.skills.slice(0, 3).map((skill) => (
                        <span key={skill.name}>{skill.name}</span>
                      ))}
                    </div>

                    <p className="talent-card__location">
                      <Icon name="map" size={14} />
                      <span>{[talent.location, talent.country].filter(Boolean).join(', ') || 'Sri Lanka'}</span>
                    </p>

                    <p className="talent-card__description">
                      {talent.bio || 'Active member contributing skills and mentorship to the GrowLink AI community.'}
                    </p>

                    <button
                      className="button button--outline button--full"
                      type="button"
                      onClick={() => onNavigate(`/talents/${talent.id}`)}
                    >
                      <span>View Public Profile</span>
                      <Icon name="arrow" size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
