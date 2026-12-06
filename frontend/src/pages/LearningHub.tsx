import { useEffect, useState } from 'react';
import { AppHeader } from '../components/AppHeader';
import { Icon } from '../components/Icon';
import { DirectoryCardsSkeleton } from '../components/LuxurySkeletons';
import { useAuth } from '../context/useAuth';
import { communityService, type LearningPathway } from '../services/communityService';
import { recommendationService, type LearningMatch } from '../services/recommendationService';

type LearningHubProps = {
  onNavigate: (path: string) => void;
};

export function LearningHub({ onNavigate }: LearningHubProps) {
  const { token, user } = useAuth();
  const [pathways, setPathways] = useState<LearningPathway[]>([]);
  const [skillGaps, setSkillGaps] = useState<LearningMatch[]>([]);
  const [domainFilter, setDomainFilter] = useState('');
  const [completedMilestones, setCompletedMilestones] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(window.localStorage.getItem('growlink.learning.milestones') || '{}');
    } catch {
      return {};
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      communityService.learningPathways(),
      token && user?.status === 'ACTIVE'
        ? recommendationService.dashboard(token).then((d) => d.learningAreas).catch(() => [])
        : Promise.resolve([]),
    ])
      .then(([paths, gaps]) => {
        if (!active) return;
        setPathways(paths);
        setSkillGaps(gaps);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, user]);

  function toggleMilestone(key: string) {
    const next = { ...completedMilestones, [key]: !completedMilestones[key] };
    setCompletedMilestones(next);
    try {
      window.localStorage.setItem('growlink.learning.milestones', JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  const visiblePathways = domainFilter ? pathways.filter((p) => p.domain === domainFilter) : pathways;

  return (
    <main className="learning-page">
      <AppHeader currentPath="/learning" onNavigate={onNavigate} />

      <section className="discovery-intro">
        <div className="shell">
          <p className="eyebrow">Module 10 · Skill Growth &amp; Pathways</p>
          <h1>
            Learning pathways &amp;
            <br />
            <span>guided skill growth.</span>
          </h1>
          <p>
            Move from discovering your strengths to closing real skill gaps—paired with active community mentors and
            live training cohorts.
          </p>
        </div>
      </section>

      <div className="shell learning-content">
        {skillGaps.length > 0 && (
          <section className="learning-gaps">
            <div className="learning-section-head">
              <div>
                <p className="eyebrow">PERSONALIZED SKILL GAP RADAR</p>
                <h2>High-demand skills missing from your profile</h2>
              </div>
              <button className="button button--outline" type="button" onClick={() => onNavigate('/recommendations')}>
                Open AI Match Dashboard
              </button>
            </div>

            <div className="learning-gap-grid">
              {skillGaps.map((gap) => (
                <article className="learning-gap-card" key={gap.skillArea}>
                  <div className="learning-gap-card__top">
                    <b>{gap.skillArea}</b>
                    <span>{gap.matchPercentage}% priority</span>
                  </div>
                  <small>Requested by {gap.requiredByOpportunities} active opportunities</small>
                  {gap.reasons[0] && <p>{gap.reasons[0]}</p>}
                  <div className="learning-gap-card__actions">
                    <button
                      className="button button--outline"
                      type="button"
                      onClick={() => onNavigate(`/mentors`)}
                    >
                      Find mentor
                    </button>
                    <button
                      className="button button--primary"
                      type="button"
                      onClick={() =>
                        onNavigate(`/opportunities?category=TRAINING&q=${encodeURIComponent(gap.skillArea)}`)
                      }
                    >
                      Find training
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="learning-pathways">
          <div className="learning-section-head">
            <div>
              <p className="eyebrow">CURATED SKILL TRACKS</p>
              <h2>Structured learning pathways</h2>
            </div>
            <div className="recommendation-tabs">
              {[
                ['', 'All Domains'],
                ['TECHNOLOGY_DIGITAL_SKILLS', 'Technology'],
                ['EDUCATION_LEARNING', 'STEM & Education'],
                ['CAREER_PROFESSIONAL_DEVELOPMENT', 'Career & English'],
                ['ENTREPRENEURSHIP', 'Agri-Tech & Ventures'],
              ].map(([value, label]) => (
                <button
                  key={label}
                  type="button"
                  className={`recommendation-tab ${domainFilter === value ? 'is-active' : ''}`}
                  onClick={() => setDomainFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <DirectoryCardsSkeleton
              count={3}
              columns={3}
              variant="learning"
              label="Loading learning pathways"
            />
          ) : (
            <div className="learning-pathway-grid">
              {visiblePathways.map((pathway) => {
                const doneCount = pathway.milestones.filter((_, idx) => completedMilestones[`${pathway.id}:${idx}`]).length;
                const progressPct = Math.round((doneCount / Math.max(1, pathway.milestones.length)) * 100);

                return (
                  <article className="learning-pathway-card" key={pathway.id}>
                    <div className="learning-pathway-card__top">
                      <span className="dashboard-rec-pill">{pathway.level}</span>
                      <span className="learning-hours">
                        <Icon name="clock" size={13} /> {pathway.estimatedHours} hrs
                      </span>
                    </div>

                    <h3>{pathway.title}</h3>
                    <p>{pathway.summary}</p>

                    <div className="talent-card__skills" style={{ marginTop: 0, marginBottom: 14 }}>
                      {pathway.coreSkills.map((skill) => (
                        <span key={skill}>{skill}</span>
                      ))}
                    </div>

                    <div className="learning-progress">
                      <div>
                        <small>Pathway progress</small>
                        <b>{progressPct}%</b>
                      </div>
                      <div className="profile-completion__bar" style={{ margin: '6px 0 12px' }}>
                        <span style={{ width: `${progressPct}%` }} />
                      </div>
                    </div>

                    <ul className="learning-milestones">
                      {pathway.milestones.map((step, idx) => {
                        const key = `${pathway.id}:${idx}`;
                        const checked = Boolean(completedMilestones[key]);
                        return (
                          <li key={key}>
                            <label>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleMilestone(key)}
                              />
                              <span className={checked ? 'is-done' : undefined}>{step}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="learning-pathway-card__foot">
                      <button
                        className="button button--outline"
                        type="button"
                        onClick={() => onNavigate('/mentors')}
                      >
                        <Icon name="users" size={14} /> {pathway.availableMentors}+ Mentors
                      </button>
                      <button
                        className="button button--primary"
                        type="button"
                        onClick={() => onNavigate('/opportunities')}
                      >
                        <Icon name="briefcase" size={14} /> {pathway.relatedOpportunities}+ Openings
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
