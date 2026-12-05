import { useEffect, useState } from 'react';
import { talentService, type PublicPlatformStats } from '../services/talentService';
import { Icon } from './Icon';

type HeroProps = {
  onNavigate: (path: string) => void;
};

export function Hero({ onNavigate }: HeroProps) {
  const [stats, setStats] = useState<PublicPlatformStats | null>(null);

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

  return (
    <section className="hero-section" id="home">
      <div className="hero-section__backdrop" aria-hidden="true" />
      <div className="shell hero-section__grid">
        <div className="hero-copy reveal-up">
          <div className="hero-badge">
            <span className="pulse-dot" />
            <span>Vavuniya-First · AI-Powered Community Empowerment</span>
          </div>

          <h1>
            Discover talent.
            <br />
            <em>Connect knowledge.</em>
            <br />
            Grow together.
          </h1>

          <p className="hero-copy__description">
            GrowLink AI transforms hidden local expertise into measurable community progress—connecting
            students, educators, mentors, sports coaches, and organizations in one intelligent network.
          </p>

          <div className="hero-copy__actions">
            <button
              className="button button--primary button--large"
              type="button"
              onClick={() => onNavigate('/talents')}
            >
              <span>Explore Talent</span>
              <Icon name="arrow" size={18} />
            </button>
            <button
              className="button button--outline button--large"
              type="button"
              onClick={() => onNavigate('/opportunities')}
            >
              <span>Browse Opportunities</span>
            </button>
            <button
              className="button button--ghost button--large"
              type="button"
              onClick={() => onNavigate('/register')}
            >
              <span>Join Network</span>
            </button>
          </div>

          <div className="hero-trust">
            <span className="hero-trust__signal" aria-hidden="true">
              <Icon name="shield" size={18} />
            </span>
            <span>
              <strong>Claim-verified profiles &amp; explainable AI matching.</strong>
              <br />
              Built in Vavuniya, Sri Lanka — designed for resilient communities everywhere.
            </span>
          </div>
        </div>

        <div className="hero-showcase reveal-up" aria-label="GrowLink AI live network preview">
          <div className="hero-showcase__card hero-showcase__card--main">
            <div className="hero-showcase__top">
              <div>
                <span className="eyebrow eyebrow--light">LIVE INTELLIGENCE ENGINE</span>
                <h2>Vavuniya Talent &amp; Opportunity Graph</h2>
              </div>
              <span className="hero-showcase__pill">
                <span className="pulse-dot" /> Active
              </span>
            </div>

            <div className="hero-showcase__metrics">
              <div>
                <strong>{stats ? stats.publicProfiles : '6+'}</strong>
                <span>Public Profiles</span>
              </div>
              <div>
                <strong>{stats ? stats.activeMentorshipOffers : '4+'}</strong>
                <span>Mentorship Offers</span>
              </div>
              <div>
                <strong>{stats ? stats.publishedOpportunities : '5+'}</strong>
                <span>Open Opportunities</span>
              </div>
              <div>
                <strong>{stats ? stats.verifiedClaims : '3+'}</strong>
                <span>Verified Claims</span>
              </div>
            </div>

            <div className="hero-match-preview">
              <div className="hero-match-preview__head">
                <div>
                  <span className="hero-match-preview__tag">AI MATCH EXPLANATION</span>
                  <h3>Java &amp; Spring Boot Engineering Track</h3>
                </div>
                <span className="hero-match-preview__score">94%</span>
              </div>

              <div className="hero-match-preview__bars">
                <div>
                  <span>Skills compatibility</span>
                  <div className="bar-track"><i style={{ width: '92%' }} /></div>
                  <b>40%</b>
                </div>
                <div>
                  <span>Education &amp; domain</span>
                  <div className="bar-track"><i style={{ width: '85%' }} /></div>
                  <b>30%</b>
                </div>
                <div>
                  <span>Location &amp; goals</span>
                  <div className="bar-track"><i style={{ width: '88%' }} /></div>
                  <b>30%</b>
                </div>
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
            <span className="floating-card__icon floating-card__icon--orange">
              <Icon name="spark" size={16} />
            </span>
            <span>
              <b>Transparent Recommendations</b>
              <small>Every match explains why it fits your profile</small>
            </span>
          </div>
        </div>
      </div>

      <div className="hero-section__footnote">
        <span>Vavuniya Civic &amp; Education Innovation Network</span>
        <span className="footnote-line" />
        <span className="footnote-label">01 / ECOSYSTEM</span>
      </div>
    </section>
  );
}
