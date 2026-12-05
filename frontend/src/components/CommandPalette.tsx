import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { Icon } from './Icon';

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
};

type CommandItem = {
  id: string;
  label: string;
  hint: string;
  path: string;
  group: 'Navigation' | 'Workspace' | 'Quick Action' | 'Governance';
  icon: string;
};

export function CommandPalette({ open, onClose, onNavigate }: CommandPaletteProps) {
  const { user } = useAuth();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const items = useMemo<CommandItem[]>(() => {
    const base: CommandItem[] = [
      { id: 'home', label: 'Home & Community Overview', hint: 'Landing page', path: '/', group: 'Navigation', icon: 'globe' },
      { id: 'talents', label: 'Talent Directory', hint: 'Search public profiles & verified skills', path: '/talents', group: 'Navigation', icon: 'search' },
      { id: 'mentors', label: 'Mentorship Network', hint: 'Explore mentors & 1-on-1 offers', path: '/mentors', group: 'Navigation', icon: 'users' },
      { id: 'opps', label: 'Opportunities Hub', hint: 'Jobs, internships, scholarships & volunteering', path: '/opportunities', group: 'Navigation', icon: 'briefcase' },
      { id: 'community', label: 'Community Services & Volunteering', hint: 'Join civic initiatives & track impact hours', path: '/community', group: 'Navigation', icon: 'heart' },
      { id: 'learning', label: 'Learning & Skill Pathways', hint: 'Skill gap radar & guided study tracks', path: '/learning', group: 'Navigation', icon: 'book' },
    ];

    if (user) {
      base.push(
        { id: 'dash', label: 'Member Workspace', hint: 'Activity telemetry & next steps', path: '/dashboard', group: 'Workspace', icon: 'chart' },
        { id: 'recs', label: 'AI Match Insights', hint: 'Explainable personalized matches', path: '/recommendations', group: 'Workspace', icon: 'spark' },
        { id: 'profile', label: 'My Profile & Verification', hint: 'Skills, education, experience & trust claims', path: '/profile', group: 'Workspace', icon: 'shield' },
        { id: 'my-mentorship', label: 'My Mentorship Hub', hint: 'Manage sent, received & active sessions', path: '/my-mentorship', group: 'Workspace', icon: 'award' },
        { id: 'saved', label: 'Saved Opportunities', hint: 'Your bookmarked opportunities', path: '/saved-opportunities', group: 'Workspace', icon: 'heart' },
        { id: 'tracker', label: 'Application Tracker', hint: 'Monitor submitted applications & notes', path: '/application-tracker', group: 'Workspace', icon: 'clock' },
        { id: 'my-opps', label: 'My Published Listings', hint: 'Manage drafts & active listings', path: '/my-opportunities', group: 'Workspace', icon: 'layers' },
        { id: 'new-opp', label: 'Post a New Opportunity', hint: 'Publish internship, scholarship, or volunteering', path: '/opportunities/create', group: 'Quick Action', icon: 'plus' },
        { id: 'new-offer', label: 'Offer Mentorship', hint: 'Share your expertise with learners', path: '/mentorship/create', group: 'Quick Action', icon: 'plus' },
      );
      if (user.role === 'ADMIN') {
        base.push(
          { id: 'admin', label: 'Admin Command Center', hint: 'Overview, KPIs & recent governance', path: '/admin', group: 'Governance', icon: 'shield' },
          { id: 'admin-users', label: 'Manage Users & Roles', hint: 'Search, suspend, or promote accounts', path: '/admin/users', group: 'Governance', icon: 'users' },
          { id: 'admin-verif', label: 'Review Verification Queue', hint: 'Approve or reject credential claims', path: '/admin/verifications', group: 'Governance', icon: 'shield' },
          { id: 'admin-reports', label: 'Content Moderation Queue', hint: 'Resolve community reports', path: '/admin/reports', group: 'Governance', icon: 'flag' },
        );
      }
    } else {
      base.push(
        { id: 'login', label: 'Sign In to GrowLink AI', hint: 'Access workspace & AI matching', path: '/login', group: 'Quick Action', icon: 'user' },
        { id: 'register', label: 'Create Free Account', hint: 'Join Vavuniya community network', path: '/register', group: 'Quick Action', icon: 'plus' },
      );
    }

    return base;
  }, [user]);

  const trimmed = query.trim();
  const filtered = useMemo(() => {
    const q = trimmed.toLowerCase();
    const matched = q
      ? items.filter((item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q))
      : items;

    if (!trimmed) return matched;

    return [
      ...matched,
      {
        id: 'search-talent-live',
        label: `Search Talent Directory for "${trimmed}"`,
        hint: 'Filter public profiles by skill or keyword',
        path: `/talents?skill=${encodeURIComponent(trimmed)}`,
        group: 'Quick Action' as const,
        icon: 'search',
      },
      {
        id: 'search-opp-live',
        label: `Search Opportunities for "${trimmed}"`,
        hint: 'Find internships, scholarships & events',
        path: `/opportunities?q=${encodeURIComponent(trimmed)}`,
        group: 'Quick Action' as const,
        icon: 'briefcase',
      },
    ];
  }, [items, trimmed]);

  if (!open) return null;

  function select(path: string) {
    setQuery('');
    onClose();
    onNavigate(path);
  }

  return (
    <div
      className="gl-cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Global command palette"
      onClick={onClose}
    >
      <div className="gl-cmd" onClick={(e) => e.stopPropagation()}>
        <div className="gl-cmd__input-wrap">
          <Icon name="search" size={18} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any module, search skills (e.g. Java, Vavuniya)..."
            aria-label="Command palette search"
          />
          <button type="button" className="gl-cmd__esc" onClick={onClose}>
            ESC
          </button>
        </div>

        <div className="gl-cmd__list">
          {filtered.map((item) => (
            <button key={item.id} type="button" className="gl-cmd__item" onClick={() => select(item.path)}>
              <span className="gl-cmd__icon">
                <Icon name={item.icon} size={16} />
              </span>
              <span className="gl-cmd__text">
                <b>{item.label}</b>
                <small>{item.hint}</small>
              </span>
              <span className="gl-cmd__group">{item.group}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
