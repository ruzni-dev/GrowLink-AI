import { useEffect, useState } from 'react';
import { mentorshipService, type MentorshipOffer } from '../services/mentorshipService';
import { Icon } from './Icon';
import { DirectoryCardsSkeleton } from './LuxurySkeletons';
import { SectionHeading } from './SectionHeading';

type FeaturedMentorsProps = {
  onNavigate: (path: string) => void;
};

export function FeaturedMentors({ onNavigate }: FeaturedMentorsProps) {
  const [offers, setOffers] = useState<MentorshipOffer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    mentorshipService
      .findOffers({ page: 0, size: 3, sortBy: 'recent' })
      .then((res) => {
        if (active) setOffers(res.content);
      })
      .catch(() => {
        if (active) setOffers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!loading && offers.length === 0) return null;

  return (
    <section className="section mentor-showcase-section">
      <div className="shell">
        <div className="section-heading-row">
          <SectionHeading
            eyebrow="Direct Knowledge Transfer"
            title="Active mentorship offers ready for you"
            description="Connect with experienced engineers, university lecturers, coaches, and venture advisors across Sri Lanka."
          />
          <button className="text-link" type="button" onClick={() => onNavigate('/mentors')}>
            <span>Browse all mentors</span>
            <Icon name="arrow" size={16} />
          </button>
        </div>

        {loading ? (
          <DirectoryCardsSkeleton
            count={3}
            columns={3}
            variant="mentor"
            label="Loading active mentorship offers"
          />
        ) : (
          <div className="mentor-home-grid">
          {offers.map((offer) => {
            const initials = offer.mentorName
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0])
              .join('')
              .toUpperCase();

            return (
              <article className="mentor-home-card" key={offer.id}>
                <div className="mentor-home-card__head">
                  <div className="mentor-home-card__avatar">
                    {offer.mentorProfileImage ? (
                      <img src={offer.mentorProfileImage} alt="" referrerPolicy="no-referrer" />
                    ) : (
                      <span>{initials}</span>
                    )}
                  </div>
                  <div>
                    <b>{offer.mentorName}</b>
                    <small>{offer.mentorLocation || 'Community Mentor'}</small>
                  </div>
                  <span className="mentor-home-card__mode">
                    {offer.preferredMode === 'BOTH' ? 'Hybrid' : offer.preferredMode.replace('_', ' ')}
                  </span>
                </div>

                <span className="eyebrow" style={{ marginBottom: 6 }}>
                  {offer.categoryLabel}
                </span>
                <h3>{offer.title}</h3>
                <p>{offer.description}</p>

                <div className="talent-card__skills" style={{ marginTop: 'auto' }}>
                  {offer.skills.slice(0, 3).map((skill) => (
                    <span key={skill.id}>{skill.name}</span>
                  ))}
                </div>

                <div className="mentor-home-card__foot">
                  <span>
                    <Icon name="clock" size={14} /> {offer.availability}
                  </span>
                  <button
                    className="button button--primary"
                    type="button"
                    onClick={() => onNavigate(`/mentors/${offer.id}`)}
                  >
                    <span>Request</span>
                    <Icon name="arrow" size={14} />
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
