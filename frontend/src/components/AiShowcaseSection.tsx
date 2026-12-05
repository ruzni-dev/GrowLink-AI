import { useState } from 'react';
import { Icon } from './Icon';
import { SectionHeading } from './SectionHeading';

type AiShowcaseSectionProps = {
  onNavigate: (path: string) => void;
};

const scenarios = [
  {
    id: 'student',
    tab: 'ICT Student → Mentor',
    persona: 'B.Sc. ICT Undergraduate · Vavuniya',
    profileTags: ['Java', 'React', 'Software Engineering', 'Vavuniya'],
    matchTitle: 'Production Java & Spring Boot Architecture Mentorship',
    matchOrg: 'Tharindu Jayasinghe · Principal Architect',
    score: 94,
    weights: [
      { label: 'Skills Compatibility (40%)', pct: 95 },
      { label: 'Category & Domain (15%)', pct: 92 },
      { label: 'Education Relevance (15%)', pct: 88 },
      { label: 'Experience & Location (20%)', pct: 90 },
      { label: 'Interests & Goals (10%)', pct: 96 },
    ],
    reasons: [
      'Direct skill match on Java and Spring Boot architecture.',
      'Online availability aligns with university semester schedule.',
      'Supports declared learning goal: secure backend engineering internship.',
    ],
  },
  {
    id: 'graduate',
    tab: 'Graduate → Internship',
    persona: 'Applied Science Graduate · Northern Province',
    profileTags: ['Data Analysis', 'Applied Mathematics', 'STEM'],
    matchTitle: 'Dry-Zone Smart Agriculture Field Innovation Grant',
    matchOrg: 'Northern Agronomy Collective · Vavuniya',
    score: 91,
    weights: [
      { label: 'Skills Compatibility (40%)', pct: 90 },
      { label: 'Category & Domain (15%)', pct: 94 },
      { label: 'Education Relevance (15%)', pct: 92 },
      { label: 'Experience & Location (20%)', pct: 95 },
      { label: 'Interests & Goals (10%)', pct: 86 },
    ],
    reasons: [
      'Strong overlap with Data Analysis and quantitative modeling.',
      'Located in Vavuniya — matches regional on-site eligibility.',
      'Aligns with Community Development & Entrepreneurship interests.',
    ],
  },
  {
    id: 'ngo',
    tab: 'Civic Hub → Volunteers',
    persona: 'Northern Youth Empowerment Network · Vavuniya',
    profileTags: ['Volunteering', 'English Communication', 'Java'],
    matchTitle: 'Vavuniya Digital Literacy & Coding Volunteers',
    matchOrg: 'Weekend Rural School Outreach · Vavuniya',
    score: 96,
    weights: [
      { label: 'Skills Compatibility (40%)', pct: 96 },
      { label: 'Category & Domain (15%)', pct: 98 },
      { label: 'Education Relevance (15%)', pct: 90 },
      { label: 'Experience & Location (20%)', pct: 98 },
      { label: 'Interests & Goals (10%)', pct: 94 },
    ],
    reasons: [
      'Bilingual communication + foundational programming match school outreach needs.',
      'Verified teaching credentials prioritized for rural classroom trust.',
      'High local proximity within Vavuniya District.',
    ],
  },
];

export function AiShowcaseSection({ onNavigate }: AiShowcaseSectionProps) {
  const [selectedId, setSelectedId] = useState(scenarios[0].id);
  const current = scenarios.find((s) => s.id === selectedId) || scenarios[0];

  return (
    <section className="section ai-showcase-section">
      <div className="shell">
        <div className="ai-showcase__grid">
          <div>
            <SectionHeading
              eyebrow="Explainable Intelligence"
              title="Every match shows the exact why behind it"
              description="GrowLink AI uses a transparent, weighted rule-based matching engine—no black boxes. Test how different community profiles are matched to mentors and opportunities."
            />

            <div className="ai-scenario-tabs" role="tablist" aria-label="AI matching scenarios">
              {scenarios.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedId === item.id}
                  className={`ai-scenario-tab ${selectedId === item.id ? 'is-active' : ''}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  {item.tab}
                </button>
              ))}
            </div>

            <div className="ai-persona-box">
              <small>ACTIVE PROFILE INPUT</small>
              <b>{current.persona}</b>
              <div className="ai-persona-box__tags">
                {current.profileTags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>

            <button
              className="button button--primary"
              style={{ marginTop: 22 }}
              type="button"
              onClick={() => onNavigate('/recommendations')}
            >
              <span>Open My AI Recommendations</span>
              <Icon name="spark" size={16} />
            </button>
          </div>

          <div className="ai-result-card">
            <div className="ai-result-card__head">
              <div>
                <span className="eyebrow eyebrow--light">TOP RECOMMENDED MATCH</span>
                <h3>{current.matchTitle}</h3>
                <p>{current.matchOrg}</p>
              </div>
              <div className="ai-result-card__gauge">
                <strong>{current.score}%</strong>
                <span>Match</span>
              </div>
            </div>

            <div className="ai-weight-list">
              {current.weights.map((w) => (
                <div key={w.label}>
                  <div className="ai-weight-list__row">
                    <span>{w.label}</span>
                    <b>{w.pct}%</b>
                  </div>
                  <div className="bar-track">
                    <i style={{ width: `${w.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="ai-reason-box">
              <small>EXPLANATION GENERATED BY ENGINE</small>
              <ul>
                {current.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
