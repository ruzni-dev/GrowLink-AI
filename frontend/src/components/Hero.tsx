import { useEffect, useState } from 'react';
import { talentService, type PublicPlatformStats } from '../services/talentService';
import { Icon } from './Icon';

type HeroProps = {
  onNavigate: (path: string) => void;
};

type SpotlightTrack = {
  id: 'tech' | 'mentorship' | 'civic';
  tabLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  score: string;
  route: string;
  ctaLabel: string;
  bars: Array<{ label: string; fill: string; weight: string }>;
};

const SPOTLIGHT_TRACKS: SpotlightTrack[] = [
  {
    id: 'tech',
    tabLabel: 'Tech & AI',
    eyebrow: 'AI MATCH EXPLANATION',
    title: 'Java 21 & Spring Boot Engineering Track',
    subtitle: 'Cohort Readiness · Backend Architecture',
    score: '94%',
    route: '/learning',
    ctaLabel: 'Open Pathway',
    bars: [
      { label: 'Skills compatibility', fill: '92%', weight: '40%' },
      { label: 'Education & domain', fill: '85%', weight: '30%' },
      { label: 'Location & goals', fill: '88%', weight: '30%' },
    ],
  },
  {
    id: 'mentorship',
    tabLabel: 'Mentorship',
    eyebrow: 'VERIFIED MENTOR PAIR',
    title: 'Applied STEM & Research Mentorship',
    subtitle: '1-on-1 Advisory · Vavuniya Scholars',
    score: '96%',
    route: '/mentors',
    ctaLabel: 'Explore Mentors',
    bars: [
      { label: 'Domain authority', fill: '97%', weight: '45%' },
      { label: 'Research alignment', fill: '92%', weight: '30%' },
      { label: 'Schedule proximity', fill: '90%', weight: '25%' },
    ],
  },
  {
    id: 'civic',
    tabLabel: 'Civic Impact',
    eyebrow: 'COMMUNITY INITIATIVE',
    title: 'Vavuniya Rural School STEM Lab Setup',
    subtitle: 'Community Drive · Verified Organizers',
    score: '91%',
    route: '/community',
    ctaLabel: 'Join Initiative',
    bars: [
      { label: 'Skill contribution', fill: '90%', weight: '38%' },
      { label: 'Regional urgency', fill: '95%', weight: '34%' },
      { label: 'District access', fill: '87%', weight: '28%' },
    ],
  },
];

export function Hero({ onNavigate }: HeroProps) {
  const [stats, setStats] = useState<PublicPlatformStats | null>(null);
  const [activeTrackId, setActiveTrackId] = useState<SpotlightTrack['id']>('tech');

  useEffect(() => {
    let active = true;
    talentService
      .getPublicStats()
      .then((res) => {
        if (active) setStats(res);
      })
      .catch(() => {
        if (active) setStats(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeTrack =
    SPOTLIGHT_TRACKS.find((track) => track.id === activeTrackId) ?? SPOTLIGHT_TRACKS[0];

  return (
    <section className="hero-section hero-section--luxury" id="home">
      <div className="hero-section__backdrop" aria-hidden="true" />
      <div className="hero-section__grid-lines" aria-hidden="true" />
      <div className="hero-section__gold-line" aria-hidden="true" />

      <div className="shell hero-section__grid">
        <div className="hero-copy reveal-up">
          <div className="hero-badge">
            <span className="pulse-dot" />
            <span>Vavuniya-First · Curated Civic &amp; AI Network</span>
          </div>

          <h1>
            Discover talent.
            <br />
            <em>Connect knowledge.</em>
            <br />
            Grow together.
          </h1>

          <p className="hero-copy__description">
            GrowLink AI transforms hidden local mastery into measurable regional progress—uniting
            scholars, educators, industry mentors, coaches, and civic institutions in one distinguished
            ecosystem.
          </p>

          <div className="hero-copy__actions">
            <button
              className="button button--luxury button--large"
              type="button"
              onClick={() => onNavigate('/talents')}
            >
              <span>Explore Talent</span>
              <Icon name="arrow" size={18} />
            </button>
            <button
              className="button button--obsidian-outline button--large"
              type="button"
              onClick={() => onNavigate('/opportunities')}
            >
              <span>Browse Opportunities</span>
            </button>
            <button
              className="button hero-text-action button--large"
              type="button"
              onClick={() => onNavigate('/register')}
            >
              <span>Join Network</span>
            </button>
          </div>

          <div className="hero-pillars" aria-label="Featured platform services">
            <button type="button" className="hero-pillar-chip" onClick={() => onNavigate('/mentors')}>
              <Icon name="users" size={14} />
              <span>Mentorship</span>
            </button>
            <button type="button" className="hero-pillar-chip" onClick={() => onNavigate('/community')}>
              <Icon name="heart" size={14} />
              <span>Community Drives</span>
            </button>
            <button type="button" className="hero-pillar-chip" onClick={() => onNavigate('/learning')}>
              <Icon name="book" size={14} />
              <span>Learning Pathways</span>
            </button>
          </div>

          <div className="hero-trust">
            <span className="hero-trust__signal" aria-hidden="true">
              <Icon name="shield" size={18} />
            </span>
            <span>
              <strong>Claim-verified credentials &amp; transparent AI scoring.</strong>
              <br />
              Crafted for Vavuniya, Sri Lanka — architected for resilient communities worldwide.
            </span>
          </div>
        </div>

        <div className="hero-showcase reveal-up" aria-label="GrowLink AI live network preview">
          <div className="hero-showcase__halo" aria-hidden="true" />

          <div className="hero-showcase__card hero-showcase__card--main">
            <div className="hero-showcase__top">
              <div>
                <span className="eyebrow eyebrow--gold">LIVE INTELLIGENCE ENGINE</span>
                <h2>Vavuniya Talent &amp; Opportunity Graph</h2>
              </div>
              <span className="hero-showcase__pill">
                <span className="pulse-dot" /> Live Telemetry
              </span>
            </div>

            <div className="hero-showcase__metrics">
              <div>
                <strong>{stats ? stats.publicProfiles : '11+'}</strong>
                <span>Public Profiles</span>
              </div>
              <div>
                <strong>{stats ? stats.activeMentorshipOffers : '8+'}</strong>
                <span>Mentorship Offers</span>
              </div>
              <div>
                <strong>{stats ? stats.publishedOpportunities : '10+'}</strong>
                <span>Open Opportunities</span>
              </div>
              <div>
                <strong>{stats ? stats.verifiedClaims : '6+'}</strong>
                <span>Verified Claims</span>
              </div>
            </div>

            <div className="hero-track-tabs" role="tablist" aria-label="Spotlight AI match views">
              {SPOTLIGHT_TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={track.id === activeTrack.id}
                  className={`hero-track-tab ${track.id === activeTrack.id ? 'is-active' : ''}`}
                  onClick={() => setActiveTrackId(track.id)}
                >
                  {track.tabLabel}
                </button>
              ))}
            </div>

            <div className="hero-match-preview">
              <div className="hero-match-preview__head">
                <div>
                  <span className="hero-match-preview__tag">{activeTrack.eyebrow}</span>
                  <h3>{activeTrack.title}</h3>
                  <small className="hero-match-preview__sub">{activeTrack.subtitle}</small>
                </div>
                <span className="hero-match-preview__score">{activeTrack.score}</span>
              </div>

              <div className="hero-match-preview__bars">
                {activeTrack.bars.map((bar) => (
                  <div key={bar.label}>
                    <span>{bar.label}</span>
                    <div className="bar-track">
                      <i style={{ width: bar.fill }} />
                    </div>
                    <b>{bar.weight}</b>
                  </div>
                ))}
              </div>

              <div className="hero-match-preview__footer">
                <span>Explainable match weighting</span>
                <button
                  type="button"
                  className="hero-match-preview__link"
                  onClick={() => onNavigate(activeTrack.route)}
                >
                  <span>{activeTrack.ctaLabel}</span>
                  <Icon name="arrow" size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="floating-card floating-card--top">
            <span className="floating-card__icon floating-card__icon--green">
              <Icon name="shield" size={16} />
            </span>
            <span>
              <b>Claim-Specific Verification</b>
              <small>Degrees &amp; credentials reviewed by admins</small>
            </span>
          </div>

          <div className="floating-card floating-card--bottom">
            <span className="floating-card__icon floating-card__icon--gold">
              <Icon name="spark" size={16} />
            </span>
            <span>
              <b>Explainable AI Concierge</b>
              <small>Transparent rationale behind every match</small>
            </span>
          </div>
        </div>
      </div>

      <div className="hero-section__footnote">
        <span>Vavuniya Civic &amp; Education Innovation Network</span>
        <span className="footnote-line" />
        <span className="footnote-label">01 / LUXURY CIVIC ECOSYSTEM</span>
      </div>
    </section>
  );
}
