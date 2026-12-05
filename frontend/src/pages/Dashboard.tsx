import { useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/useAuth';
import { mentorshipService } from '../services/mentorshipService';
import { opportunityService } from '../services/opportunityService';

type DashboardProps = { onNavigate: (path: string) => void };
type Snapshot = { applications?: number; saved?: number; mentorship?: number };

export function Dashboard({ onNavigate }: DashboardProps) {
  const { user, token, signOut } = useAuth();
  const [snapshot, setSnapshot] = useState<Snapshot>({});
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    void Promise.allSettled([
      opportunityService.applications(token), opportunityService.saved(token),
      mentorshipService.sentRequests(token), mentorshipService.receivedRequests(token),
    ]).then(([applications, saved, sent, received]) => {
      if (!active) return;
      const next: Snapshot = {};
      if (applications.status === 'fulfilled') next.applications = applications.value.totalElements;
      if (saved.status === 'fulfilled') next.saved = saved.value.totalElements;
      if (sent.status === 'fulfilled' || received.status === 'fulfilled') {
        next.mentorship = (sent.status === 'fulfilled' ? sent.value.totalElements : 0) + (received.status === 'fulfilled' ? received.value.totalElements : 0);
      }
      setSnapshot(next);
      setSummaryError(Object.keys(next).length < 3);
      setSummaryLoading(false);
    });
    return () => { active = false; };
  }, [token]);

  async function handleSignOut() {
    await signOut();
    onNavigate('/');
  }

  const firstName = user?.fullName.trim().split(/\s+/)[0] || 'there';
  const accountStatus = user?.status === 'PENDING_APPROVAL' ? 'Account review pending' : user?.status === 'SUSPENDED' ? 'Account suspended' : 'Account active';
  const actions = [
    { icon: '⌕', title: 'Discover talent', copy: 'Find people who can help you move forward.', path: '/talents', label: 'Explore people' },
    { icon: '✳', title: 'Find a mentor', copy: 'Connect with someone ready to share their experience.', path: '/mentors', label: 'Explore mentors' },
    { icon: '↗', title: 'Explore opportunities', copy: 'Browse jobs, learning, scholarships and volunteering.', path: '/opportunities', label: 'Browse opportunities' },
  ];

  return <main className="dashboard-page">
    <header className="dashboard-nav"><a className="brand" href="/" onClick={(event) => { event.preventDefault(); onNavigate('/'); }}><span className="brand__mark"><span>G</span></span><span className="brand__name">GrowLink <em>AI</em></span></a><nav className="dashboard-nav__links" aria-label="Member navigation"><button type="button" onClick={() => onNavigate('/talents')}>Discover</button><button type="button" onClick={() => onNavigate('/opportunities')}>Opportunities</button><button type="button" onClick={() => onNavigate('/recommendations')}>For you</button></nav><div className="dashboard-nav__user"><button className="dashboard-nav__profile" type="button" onClick={() => onNavigate('/profile')}>My profile</button><span className="dashboard-nav__avatar" aria-hidden="true">{user?.fullName.slice(0, 2).toUpperCase()}</span><span>{user?.fullName}</span><button type="button" onClick={() => void handleSignOut()}>Sign out</button></div></header>
    <div className="shell dashboard-content">
      <div className="dashboard-welcome"><div><p className="eyebrow">YOUR GROWLINK SPACE</p><h1>Welcome back, {firstName}.</h1><p>Pick up where you left off or find your next connection.</p></div><div className={`dashboard-welcome__badge dashboard-welcome__badge--${user?.status?.toLowerCase()}`}><span aria-hidden="true">●</span>{accountStatus}</div></div>
      {user?.status === 'SUSPENDED' && <div className="dashboard-notice" role="status">Your account is currently suspended. Contact the GrowLink team if you believe this is a mistake.</div>}
      <section className="dashboard-activity" aria-label="Your activity"><div className="dashboard-activity__heading"><div><p className="eyebrow">YOUR ACTIVITY</p><h2>Your progress, at a glance</h2></div>{summaryError && <span className="dashboard-activity__note">Some activity could not be loaded.</span>}</div><div className="dashboard-metrics">
        {[['Applications', snapshot.applications, '/application-tracker', 'Track submitted opportunities'], ['Saved opportunities', snapshot.saved, '/saved-opportunities', 'Pick up something you bookmarked'], ['Mentorship requests', snapshot.mentorship, '/my-mentorship', 'View requests and connections']].map(([label, value, path, hint]) => <button className="dashboard-metric" key={String(label)} type="button" onClick={() => onNavigate(String(path))}><span className="dashboard-metric__label">{label}</span><strong>{summaryLoading ? '–' : value ?? '—'}</strong><span className="dashboard-metric__hint">{summaryLoading ? 'Loading your activity' : hint}</span></button>)}
      </div></section>
      <section className="dashboard-next"><div className="dashboard-next__heading"><div><p className="eyebrow">A GOOD NEXT STEP</p><h2>Where would you like to start?</h2></div><button className="dashboard-text-link" type="button" onClick={() => onNavigate('/profile')}>Update your profile <Icon name="arrow" size={15} /></button></div><div className="dashboard-action-grid">{actions.map((action) => <article className="dashboard-action" key={action.path}><span className="dashboard-action__icon" aria-hidden="true">{action.icon}</span><h3>{action.title}</h3><p>{action.copy}</p><button type="button" onClick={() => onNavigate(action.path)}>{action.label}<Icon name="arrow" size={15} /></button></article>)}</div></section>
      <section className="dashboard-profile-strip"><div><p className="eyebrow">YOUR PROFILE</p><h2>Help the right people find you.</h2><p>Add your skills, experience and interests to make your public profile more useful.</p></div><button className="button button--primary" type="button" onClick={() => onNavigate('/profile')}>Edit my profile <Icon name="arrow" size={16} /></button></section>
    </div>
  </main>;
}
