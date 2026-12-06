import { useEffect, useState } from 'react';
import { AppHeader } from '../components/AppHeader';
import { Icon } from '../components/Icon';
import { DirectoryCardsSkeleton } from '../components/LuxurySkeletons';
import { useAuth } from '../context/useAuth';
import { mentorshipService } from '../services/mentorshipService';
import { opportunityService } from '../services/opportunityService';
import { recommendationService, type RecommendationDashboard } from '../services/recommendationService';
import { verificationService } from '../services/verificationService';

type DashboardProps = { onNavigate: (path: string) => void };
type Snapshot = { applications?: number; saved?: number; mentorship?: number; verifications?: number };

export function Dashboard({ onNavigate }: DashboardProps) {
  const { user, token } = useAuth();
  const [snapshot, setSnapshot] = useState<Snapshot>({});
  const [recs, setRecs] = useState<RecommendationDashboard | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    void Promise.allSettled([
      opportunityService.applications(token),
      opportunityService.saved(token),
      mentorshipService.sentRequests(token),
      mentorshipService.receivedRequests(token),
      verificationService.myVerifications(token),
      recommendationService.dashboard(token),
    ]).then(([applications, saved, sent, received, verifications, recDash]) => {
      if (!active) return;
      const next: Snapshot = {};
      if (applications.status === 'fulfilled') next.applications = applications.value.totalElements;
      if (saved.status === 'fulfilled') next.saved = saved.value.totalElements;
      if (sent.status === 'fulfilled' || received.status === 'fulfilled') {
        next.mentorship =
          (sent.status === 'fulfilled' ? sent.value.totalElements : 0) +
          (received.status === 'fulfilled' ? received.value.totalElements : 0);
      }
      if (verifications.status === 'fulfilled') next.verifications = verifications.value.length;
      if (recDash.status === 'fulfilled') setRecs(recDash.value);

      setSnapshot(next);
      setSummaryError(applications.status === 'rejected' && saved.status === 'rejected');
      setSummaryLoading(false);
    });
    return () => {
      active = false;
    };
  }, [token]);

  const firstName = user?.fullName.trim().split(/\s+/)[0] || 'there';
  const accountStatus =
    user?.status === 'PENDING_APPROVAL'
      ? 'Account review pending'
      : user?.status === 'SUSPENDED'
        ? 'Account suspended'
        : 'Account active';

  const actions = [
    {
      icon: 'search',
      title: 'Discover Talent',
      copy: 'Find verified educators, technologists, coaches, and peers across the network.',
      path: '/talents',
      label: 'Explore people',
    },
    {
      icon: 'users',
      title: 'Mentorship Hub',
      copy: 'Request 1-on-1 mentorship or publish your own expertise offer for learners.',
      path: '/mentors',
      label: 'Explore mentors',
    },
    {
      icon: 'briefcase',
      title: 'Opportunities & Civic Work',
      copy: 'Apply for internships, scholarships, trainings, hackathons, and volunteering.',
      path: '/opportunities',
      label: 'Browse opportunities',
    },
    {
      icon: 'spark',
      title: 'AI Match Insights',
      copy: 'View explainable matches and skill gaps tailored to your skills and goals.',
      path: '/recommendations',
      label: 'Open AI recommendations',
    },
    {
      icon: 'award',
      title: 'Manage My Mentorship',
      copy: 'Review incoming learner requests, sent requests, and active mentorship offers.',
      path: '/my-mentorship',
      label: 'Open mentorship space',
    },
    {
      icon: 'heart',
      title: 'Community & Volunteering',
      copy: 'Join Vavuniya civic initiatives, teach skills locally, and track volunteer hours.',
      path: '/community',
      label: 'Explore civic drives',
    },
    {
      icon: 'book',
      title: 'Learning Pathways',
      copy: 'Close high-demand skill gaps with guided milestones and matched mentors.',
      path: '/learning',
      label: 'Open learning hub',
    },
    {
      icon: 'layers',
      title: 'My Listings & Tracker',
      copy: 'Manage opportunities you published or track your personal application progress.',
      path: '/my-opportunities',
      label: 'Manage listings',
    },
  ];

  return (
    <main className="dashboard-page">
      <AppHeader currentPath="/dashboard" onNavigate={onNavigate} />

      <div className="shell dashboard-content">
        <div className="dashboard-welcome">
          <div>
            <p className="eyebrow">YOUR GROWLINK WORKSPACE</p>
            <h1>Welcome back, {firstName}.</h1>
            <p>
              {user?.location ? `${user.location} · ` : ''}
              Pick up your applications, mentorship connections, and AI-matched opportunities.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div className={`dashboard-welcome__badge dashboard-welcome__badge--${user?.status?.toLowerCase()}`}>
              <span aria-hidden="true">●</span>
              {accountStatus}
            </div>
            {user?.role === 'ADMIN' && (
              <button className="button button--dark" type="button" onClick={() => onNavigate('/admin')}>
                <Icon name="shield" size={16} />
                <span>Admin Console</span>
              </button>
            )}
          </div>
        </div>

        {user?.status === 'SUSPENDED' && (
          <div className="dashboard-notice" role="status">
            Your account is currently suspended. Contact the GrowLink administration team if you believe this is a mistake.
          </div>
        )}

        <section className="dashboard-activity" aria-label="Your activity">
          <div className="dashboard-activity__heading">
            <div>
              <p className="eyebrow">LIVE TELEMETRY</p>
              <h2>Your activity, at a glance</h2>
            </div>
            {summaryError && <span className="dashboard-activity__note">Some activity could not be loaded.</span>}
          </div>

          <div className="dashboard-metrics dashboard-metrics--four">
            {[
              ['Tracked applications', snapshot.applications, '/application-tracker', 'Manage submitted pipelines'],
              ['Saved opportunities', snapshot.saved, '/saved-opportunities', 'Bookmarked listings'],
              ['Mentorship connections', snapshot.mentorship, '/my-mentorship', 'Sent & received requests'],
              ['Verification claims', snapshot.verifications, '/profile', 'Trust & credential status'],
            ].map(([label, value, path, hint]) => (
              <button className="dashboard-metric" key={String(label)} type="button" onClick={() => onNavigate(String(path))}>
                <span className="dashboard-metric__label">{label}</span>
                {summaryLoading ? (
                  <span className="gl-skel gl-skel-line gl-skel-line--metric" aria-hidden="true" />
                ) : (
                  <strong>{value ?? '—'}</strong>
                )}
                <span className="dashboard-metric__hint">{summaryLoading ? 'Syncing live telemetry...' : hint}</span>
              </button>
            ))}
          </div>
        </section>

        {summaryLoading ? (
          <section className="dashboard-recs" aria-label="Loading recommendations">
            <div className="dashboard-next__heading">
              <div>
                <p className="eyebrow">EXPLAINABLE AI RECOMMENDATIONS</p>
                <h2>Curating top matches for your profile...</h2>
              </div>
            </div>
            <DirectoryCardsSkeleton count={3} columns={3} variant="opportunity" label="Loading AI recommendations" />
          </section>
        ) : recs && (recs.opportunities.length > 0 || recs.mentors.length > 0) && (
          <section className="dashboard-recs" aria-label="Recommended for you">
            <div className="dashboard-next__heading">
              <div>
                <p className="eyebrow">EXPLAINABLE AI RECOMMENDATIONS</p>
                <h2>Top matches for your profile</h2>
              </div>
              <button className="dashboard-text-link" type="button" onClick={() => onNavigate('/recommendations')}>
                <span>View full AI dashboard</span>
                <Icon name="arrow" size={15} />
              </button>
            </div>

            <div className="dashboard-rec-grid">
              {recs.opportunities.slice(0, 2).map((item) => (
                <article className="dashboard-rec-card" key={`opp-${item.opportunity.id}`}>
                  <div className="dashboard-rec-card__top">
                    <span className="dashboard-rec-pill">{item.opportunity.category}</span>
                    <span className="dashboard-rec-score">{item.matchPercentage}% match</span>
                  </div>
                  <h3>{item.opportunity.title}</h3>
                  <p>{item.opportunity.organizationName} · {item.opportunity.remote ? 'Remote' : item.opportunity.location || 'On-site'}</p>
                  {item.reasons[0] && <small>{item.reasons[0]}</small>}
                  <button className="button button--outline" type="button" onClick={() => onNavigate(`/opportunities/${item.opportunity.id}`)}>
                    View opportunity <Icon name="arrow" size={14} />
                  </button>
                </article>
              ))}
              {recs.mentors.slice(0, 1).map((item) => (
                <article className="dashboard-rec-card" key={`men-${item.offerId}`}>
                  <div className="dashboard-rec-card__top">
                    <span className="dashboard-rec-pill">MENTORSHIP</span>
                    <span className="dashboard-rec-score">{item.matchPercentage}% match</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.mentorName} · {item.location || 'Community Mentor'}</p>
                  {item.reasons[0] && <small>{item.reasons[0]}</small>}
                  <button className="button button--outline" type="button" onClick={() => onNavigate(`/mentors/${item.offerId}`)}>
                    Connect with mentor <Icon name="arrow" size={14} />
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="dashboard-next">
          <div className="dashboard-next__heading">
            <div>
              <p className="eyebrow">ECOSYSTEM MODULES</p>
              <h2>Where would you like to go?</h2>
            </div>
            <button className="dashboard-text-link" type="button" onClick={() => onNavigate('/profile')}>
              <span>Edit profile &amp; verification</span>
              <Icon name="arrow" size={15} />
            </button>
          </div>

          <div className="dashboard-action-grid">
            {actions.map((action) => (
              <article className="dashboard-action" key={action.path}>
                <span className="dashboard-action__icon" aria-hidden="true">
                  <Icon name={action.icon} size={20} />
                </span>
                <h3>{action.title}</h3>
                <p>{action.copy}</p>
                <button type="button" onClick={() => onNavigate(action.path)}>
                  <span>{action.label}</span>
                  <Icon name="arrow" size={15} />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-profile-strip">
          <div>
            <p className="eyebrow">TRUST &amp; DISCOVERABILITY</p>
            <h2>Build a verified public profile.</h2>
            <p>
              Add your skills, education, and claim-specific verifications so mentors and local organizations can discover you faster.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {user?.id && (
              <button className="button button--outline" type="button" onClick={() => onNavigate(`/talents/${user.id}`)}>
                Preview public view
              </button>
            )}
            <button className="button button--primary" type="button" onClick={() => onNavigate('/profile')}>
              <span>Edit my profile</span>
              <Icon name="arrow" size={16} />
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
