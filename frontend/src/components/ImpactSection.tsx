import { Icon } from './Icon';

type ImpactSectionProps = {
  onNavigate: (path: string) => void;
};

const communityPaths = [
  { value: 'Students & Learners', label: 'Find verified tutors, scholarships, skill gap pathways, and career mentors.', accent: 'teal' },
  { value: 'Mentors & Coaches', label: 'Publish mentorship offers, guide local youth, and verify your credentials.', accent: 'yellow' },
  { value: 'Organizations & NGOs', label: 'Discover skilled local talent and recruit volunteers for civic programs.', accent: 'coral' },
  { value: 'Explainable AI Engine', label: 'Transparent rule-based matching across skills, education, location, and goals.', accent: 'blue' },
];

export function ImpactSection({ onNavigate }: ImpactSectionProps) {
  return (
    <section className="impact-section">
      <div className="shell impact-section__inner">
        <div className="impact-copy">
          <p className="eyebrow eyebrow--light">Built For Real-World Trust</p>
          <h2>
            Growing together,
            <br />
            <span>creating measurable impact.</span>
          </h2>
          <p>
            Starting in Vavuniya, Sri Lanka, GrowLink AI unites talent discovery, mentorship, verified
            credentials, opportunities, and explainable AI matching inside one cohesive ecosystem.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button className="button button--light" type="button" onClick={() => onNavigate('/recommendations')}>
              <span>Try AI Matching</span>
              <Icon name="spark" size={16} />
            </button>
            <button className="button button--outline-light" type="button" onClick={() => onNavigate('/mentors')}>
              <span>Meet Mentors</span>
              <Icon name="arrow" size={16} />
            </button>
          </div>
        </div>

        <div className="impact-stats">
          {communityPaths.map((path) => (
            <div className={`impact-stat impact-stat--${path.accent}`} key={path.value}>
              <strong>{path.value}</strong>
              <span>{path.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
