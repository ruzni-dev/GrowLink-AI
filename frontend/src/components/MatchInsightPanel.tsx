import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { recommendationService, type RecommendationMatchDetail } from '../services/recommendationService';
import { Icon } from './Icon';

type MatchInsightPanelProps = {
  targetType: 'opportunity' | 'mentor' | 'talent';
  targetId: number;
};

export function MatchInsightPanel({ targetType, targetId }: MatchInsightPanelProps) {
  const { token, user } = useAuth();
  const [match, setMatch] = useState<RecommendationMatchDetail | null>(null);

  useEffect(() => {
    if (!token || !user || user.status !== 'ACTIVE') return;
    let active = true;
    const loader: Promise<RecommendationMatchDetail | null> =
      targetType === 'opportunity'
        ? recommendationService.matchOpportunity(token, targetId)
        : targetType === 'talent'
          ? recommendationService.matchTalent(token, targetId)
          : recommendationService.dashboard(token).then((dashboard) => {
              const found = dashboard.mentors.find((item) => item.offerId === targetId);
              if (!found) return null;
              return {
                targetType: 'MENTOR',
                targetId,
                matchPercentage: found.matchPercentage,
                matchedSkills: found.matchedSkills,
                reasons: found.reasons,
              };
            });

    loader
      .then((res) => {
        if (active) setMatch(res);
      })
      .catch(() => {
        if (active) setMatch(null);
      });
    return () => {
      active = false;
    };
  }, [targetId, targetType, token, user]);

  if (!match) return null;

  return (
    <aside className="gl-match-insight" aria-label="AI match analysis">
      <div className="gl-match-insight__top">
        <div className="gl-match-insight__label">
          <Icon name="spark" size={16} />
          <span>GrowLink AI Match Analysis</span>
        </div>
        <div className="gl-match-insight__score">
          <strong>{match.matchPercentage}%</strong>
          <span>compatibility</span>
        </div>
      </div>

      <div className="gl-match-insight__bar" aria-hidden="true">
        <span style={{ width: `${Math.min(100, Math.max(4, match.matchPercentage))}%` }} />
      </div>

      {match.matchedSkills.length > 0 && (
        <div className="gl-match-insight__skills">
          {match.matchedSkills.map((skill) => (
            <span key={skill}>{skill}</span>
          ))}
        </div>
      )}

      {match.reasons.length > 0 && (
        <ul className="gl-match-insight__reasons">
          {match.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      )}
    </aside>
  );
}
