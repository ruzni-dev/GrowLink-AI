import { useEffect, useState } from 'react';
import { opportunityService, type Opportunity } from '../services/opportunityService';
import { Icon } from './Icon';
import { DirectoryCardsSkeleton } from './LuxurySkeletons';

type OpportunitiesProps = {
  onNavigate: (path: string) => void;
};

const pillars = [
  { icon: 'briefcase', title: 'Jobs & Internships', desc: 'Regional and remote openings curated for emerging talent.', category: 'INTERNSHIP' },
  { icon: 'award', title: 'Scholarships & Fellowships', desc: 'Educational funding and mentorship fellowships.', category: 'SCHOLARSHIP' },
  { icon: 'book', title: 'Bootcamps & Training', desc: 'Hands-on technical and language upskilling cohorts.', category: 'TRAINING' },
  { icon: 'heart', title: 'Volunteering & Civic Impact', desc: 'Community service initiatives across Vavuniya and beyond.', category: 'VOLUNTEERING' },
  { icon: 'spark', title: 'Hackathons & Competitions', desc: 'Build real solutions with local teams and mentors.', category: 'HACKATHON' },
  { icon: 'users', title: '1-on-1 Mentorship Offers', desc: 'Connect directly with verified practitioners.', path: '/mentors' },
];

export function Opportunities({ onNavigate }: OpportunitiesProps) {
  const [liveOpps, setLiveOpps] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    opportunityService
      .search({ page: 0, size: 3, sortBy: 'recent' })
      .then((res) => {
        if (active) setLiveOpps(res.content);
      })
      .catch(() => {
        if (active) setLiveOpps([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="section opportunity-section" id="opportunities">
      <div className="shell">
        <div className="opportunity-home-callout">
          <div>
            <p className="eyebrow">Open a Door</p>
            <h2>Opportunities that turn potential into momentum</h2>
            <p>Explore published jobs, internships, scholarships, civic volunteering, and training programs.</p>
          </div>
          <button className="button button--primary button--large" type="button" onClick={() => onNavigate('/opportunities')}>
            <span>Explore Opportunities</span>
            <Icon name="arrow" size={17} />
          </button>
        </div>

        {loading ? (
          <div style={{ marginTop: 32 }}>
            <DirectoryCardsSkeleton
              count={3}
              columns={3}
              variant="opportunity"
              label="Loading live opportunities"
            />
          </div>
        ) : liveOpps.length > 0 && (
          <div className="home-live-opp-grid">
            {liveOpps.map((opp) => (
              <article className="home-live-opp-card" key={opp.id}>
                <div className="home-live-opp-card__top">
                  <span className="dashboard-rec-pill">{opp.category}</span>
                  <small>{opp.remote ? 'Remote' : opp.location || 'On-site'}</small>
                </div>
                <h3>{opp.title}</h3>
                <p className="home-live-opp-card__org">{opp.organizationName}</p>
                <p className="home-live-opp-card__desc">{opp.description}</p>
                <button
                  className="button button--outline button--full"
                  type="button"
                  onClick={() => onNavigate(`/opportunities/${opp.id}`)}
                >
                  <span>View details</span>
                  <Icon name="arrow" size={14} />
                </button>
              </article>
            ))}
          </div>
        )}

        <div className="opportunity-grid" style={{ marginTop: 28 }}>
          {pillars.map((item) => (
            <button
              type="button"
              className="opportunity-card"
              key={item.title}
              onClick={() => onNavigate(item.path || `/opportunities?category=${item.category}`)}
            >
              <span className="opportunity-card__icon">
                <Icon name={item.icon} size={18} />
              </span>
              <span className="opportunity-card__body">
                <b>{item.title}</b>
                <small>{item.desc}</small>
              </span>
              <span className="opportunity-card__link">
                <span>Browse</span>
                <Icon name="arrow" size={14} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
