import { Icon } from './Icon';

const communityPaths = [
  { value: 'Learners', label: 'Find guidance, tutors and learning opportunities', accent: 'teal' },
  { value: 'Mentors', label: 'Share experience and help someone grow', accent: 'yellow' },
  { value: 'Organizations', label: 'Discover people and publish opportunities', accent: 'coral' },
  { value: 'Communities', label: 'Turn local skills into shared progress', accent: 'blue' },
];

export function ImpactSection() {
  return (
    <section className="impact-section">
      <div className="shell impact-section__inner">
        <div className="impact-copy"><p className="eyebrow eyebrow--light">A better kind of network</p><h2>Growing together,<br /><span>creating impact.</span></h2><p>When knowledge moves freely, communities become more resilient, more connected and more ready for what comes next.</p><a className="button button--light" href="#about">Our story <Icon name="arrow" size={16} /></a></div>
        <div className="impact-stats">{communityPaths.map((path) => <div className={`impact-stat impact-stat--${path.accent}`} key={path.value}><strong>{path.value}</strong><span>{path.label}</span></div>)}</div>
      </div>
    </section>
  );
}
