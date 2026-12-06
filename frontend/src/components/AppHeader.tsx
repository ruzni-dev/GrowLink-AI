import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { prefetchRoute } from '../utils/routePrefetch';
import { CommandPalette } from './CommandPalette';
import { Icon } from './Icon';

type AppHeaderProps = {
  currentPath: string;
  onNavigate: (path: string) => void;
};

type DropdownKey = 'discover' | 'workspace' | 'account' | null;

export function AppHeader({ currentPath, onNavigate }: AppHeaderProps) {
  const { user, isLoading, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setMenuOpen(false);
        setOpenDropdown(null);
        setPaletteOpen((prev) => !prev);
      } else if (event.key === 'Escape') {
        setMenuOpen(false);
        setOpenDropdown(null);
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  function go(path: string) {
    setMenuOpen(false);
    setOpenDropdown(null);
    onNavigate(path);
  }

  async function handleSignOut() {
    setMenuOpen(false);
    setOpenDropdown(null);
    await signOut();
    onNavigate('/');
  }

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const initials = user?.fullName
    ? user.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
    : 'GL';

  return (
    <>
      <header className="gl-nav" ref={headerRef}>
        <div className="shell gl-nav__inner">
          <a
            className="brand"
            href="/"
            onClick={(event) => {
              event.preventDefault();
              go('/');
            }}
            aria-label="GrowLink AI home"
          >
            <span className="brand__mark">
              <span>G</span>
            </span>
            <span className="brand__name">
              GrowLink <em>AI</em>
            </span>
          </a>

          <nav className={`gl-nav__links ${menuOpen ? 'gl-nav__links--open' : ''}`} aria-label="Primary navigation">
            <a
              href="/"
              className={isActive('/') ? 'is-active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                go('/');
              }}
            >
              Home
            </a>

            {user && (
              <a
                href="/dashboard"
                className={isActive('/dashboard') ? 'is-active' : undefined}
                onMouseEnter={() => prefetchRoute('/dashboard')}
                onFocus={() => prefetchRoute('/dashboard')}
                onClick={(e) => {
                  e.preventDefault();
                  go('/dashboard');
                }}
              >
                Workspace
              </a>
            )}

            <div className="gl-nav__dropdown">
              <button
                type="button"
                className={`gl-nav__trigger ${
                  isActive('/talents') ||
                  isActive('/mentors') ||
                  isActive('/opportunities') ||
                  isActive('/community') ||
                  isActive('/learning')
                    ? 'is-active'
                    : ''
                }`}
                aria-expanded={openDropdown === 'discover'}
                onMouseEnter={() => {
                  prefetchRoute('/talents');
                  prefetchRoute('/mentors');
                  prefetchRoute('/opportunities');
                }}
                onClick={() => {
                  prefetchRoute('/community');
                  prefetchRoute('/learning');
                  setOpenDropdown(openDropdown === 'discover' ? null : 'discover');
                }}
              >
                <span>Services</span>
                <Icon name="chevron" size={14} />
              </button>
              {openDropdown === 'discover' && (
                <div className="gl-nav__menu-panel" role="menu">
                  <button type="button" onClick={() => go('/talents')}>
                    <Icon name="search" size={16} />
                    <span>
                      <b>Talent Directory</b>
                      <small>Verified skills, educators &amp; community experts</small>
                    </span>
                  </button>
                  <button type="button" onClick={() => go('/mentors')}>
                    <Icon name="users" size={16} />
                    <span>
                      <b>Mentorship Network</b>
                      <small>1-on-1 mentors across STEM, tech, career &amp; sports</small>
                    </span>
                  </button>
                  <button type="button" onClick={() => go('/opportunities')}>
                    <Icon name="briefcase" size={16} />
                    <span>
                      <b>Opportunities Hub</b>
                      <small>Internships, scholarships, training &amp; jobs</small>
                    </span>
                  </button>
                  <button type="button" onClick={() => go('/community')}>
                    <Icon name="heart" size={16} />
                    <span>
                      <b>Community &amp; Volunteering</b>
                      <small>Join local civic drives &amp; log impact hours</small>
                    </span>
                  </button>
                  <button type="button" onClick={() => go('/learning')}>
                    <Icon name="book" size={16} />
                    <span>
                      <b>Learning Pathways</b>
                      <small>Skill-gap radar, tracks &amp; study milestones</small>
                    </span>
                  </button>
                </div>
              )}
            </div>

            {user ? (
              <>
                <a
                  href="/recommendations"
                  className={isActive('/recommendations') ? 'is-active' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    go('/recommendations');
                  }}
                >
                  AI Match
                </a>

                <div className="gl-nav__dropdown">
                  <button
                    type="button"
                    className={`gl-nav__trigger ${
                      isActive('/my-mentorship') ||
                      isActive('/saved-opportunities') ||
                      isActive('/application-tracker') ||
                      isActive('/my-opportunities')
                        ? 'is-active'
                        : ''
                    }`}
                    aria-expanded={openDropdown === 'workspace'}
                    onClick={() => setOpenDropdown(openDropdown === 'workspace' ? null : 'workspace')}
                  >
                    <span>My Growth</span>
                    <Icon name="chevron" size={14} />
                  </button>
                  {openDropdown === 'workspace' && (
                    <div className="gl-nav__menu-panel" role="menu">
                      <button type="button" onClick={() => go('/my-mentorship')}>
                        <Icon name="award" size={16} />
                        <span>
                          <b>My Mentorship</b>
                          <small>Sent, received &amp; active mentorships</small>
                        </span>
                      </button>
                      <button type="button" onClick={() => go('/saved-opportunities')}>
                        <Icon name="heart" size={16} />
                        <span>
                          <b>Saved Opportunities</b>
                          <small>Your bookmarked opportunities</small>
                        </span>
                      </button>
                      <button type="button" onClick={() => go('/application-tracker')}>
                        <Icon name="clock" size={16} />
                        <span>
                          <b>Application Tracker</b>
                          <small>Progress notes &amp; pipeline statuses</small>
                        </span>
                      </button>
                      <button type="button" onClick={() => go('/my-opportunities')}>
                        <Icon name="layers" size={16} />
                        <span>
                          <b>My Listings</b>
                          <small>Publish or manage opportunities</small>
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <a
                  href="/community"
                  className={isActive('/community') ? 'is-active' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    go('/community');
                  }}
                >
                  Community
                </a>
                <a
                  href="/learning"
                  className={isActive('/learning') ? 'is-active' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    go('/learning');
                  }}
                >
                  Learning
                </a>
              </>
            )}

            {user?.role === 'ADMIN' && (
              <a
                href="/admin"
                className={`gl-nav__admin-link ${isActive('/admin') ? 'is-active' : ''}`}
                onClick={(event) => {
                  event.preventDefault();
                  go('/admin');
                }}
              >
                <Icon name="shield" size={14} /> Admin
              </a>
            )}

            <div className="gl-nav__mobile-actions">
              <button
                className="button button--outline"
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setOpenDropdown(null);
                  setPaletteOpen(true);
                }}
              >
                <Icon name="search" size={15} /> Quick Search
              </button>
              {user ? (
                <>
                  <button className="button button--outline" type="button" onClick={() => go('/profile')}>
                    My Profile
                  </button>
                  <button className="button button--dark" type="button" onClick={() => void handleSignOut()}>
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <button className="button button--ghost" type="button" onClick={() => go('/login')}>
                    Log In
                  </button>
                  <button className="button button--primary" type="button" onClick={() => go('/register')}>
                    Get Started <Icon name="arrow" size={16} />
                  </button>
                </>
              )}
            </div>
          </nav>

          <div className="gl-nav__actions">
            <button
              className="gl-nav__cmd-btn"
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open quick command search"
            >
              <Icon name="search" size={14} />
              <span>Quick jump</span>
              <kbd>Ctrl K</kbd>
            </button>

            {!isLoading &&
              (user ? (
                <div className="gl-nav__dropdown">
                  <button
                    className={`gl-nav__profile-pill ${openDropdown === 'account' ? 'is-active' : ''}`}
                    type="button"
                    aria-expanded={openDropdown === 'account'}
                    onClick={() => setOpenDropdown(openDropdown === 'account' ? null : 'account')}
                  >
                    <span className="gl-nav__avatar" aria-hidden="true">
                      {initials}
                    </span>
                    <span>{user.fullName.split(/\s+/)[0]}</span>
                    <Icon name="chevron" size={13} />
                  </button>

                  {openDropdown === 'account' && (
                    <div className="gl-nav__menu-panel gl-nav__menu-panel--right" role="menu">
                      <div className="gl-nav__account-meta">
                        <b>{user.fullName}</b>
                        <small>
                          {user.role} · {user.location}
                        </small>
                      </div>
                      <button type="button" onClick={() => go('/profile')}>
                        <Icon name="shield" size={16} />
                        <span>
                          <b>Profile &amp; Verification</b>
                          <small>Manage skills, bio &amp; trust claims</small>
                        </span>
                      </button>
                      <button type="button" onClick={() => go(`/talents/${user.id}`)}>
                        <Icon name="external" size={16} />
                        <span>
                          <b>Public Profile View</b>
                          <small>See how the network views you</small>
                        </span>
                      </button>
                      <button type="button" onClick={() => go('/opportunities/create')}>
                        <Icon name="plus" size={16} />
                        <span>
                          <b>Post Opportunity</b>
                          <small>Share jobs, scholarships or events</small>
                        </span>
                      </button>
                      {user.role === 'ADMIN' && (
                        <button type="button" onClick={() => go('/admin')}>
                          <Icon name="lock" size={16} />
                          <span>
                            <b>Admin Command Center</b>
                            <small>Moderation, verifications &amp; audit logs</small>
                          </span>
                        </button>
                      )}
                      <button type="button" className="gl-nav__danger" onClick={() => void handleSignOut()}>
                        <Icon name="logout" size={16} />
                        <span>
                          <b>Sign out</b>
                          <small>End current browser session</small>
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <button className="button button--ghost" type="button" onClick={() => go('/login')}>
                    Log In
                  </button>
                  <button className="button button--dark" type="button" onClick={() => go('/register')}>
                    Get Started <Icon name="arrow" size={16} />
                  </button>
                </>
              ))}
          </div>

          <div className="gl-nav__mobile-bar">
            <button
              className="gl-nav__menu"
              type="button"
              aria-label="Open quick search"
              onClick={() => {
                setMenuOpen(false);
                setOpenDropdown(null);
                setPaletteOpen(true);
              }}
            >
              <Icon name="search" size={18} />
            </button>
            <button
              className="gl-nav__menu"
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
            </button>
          </div>
        </div>
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onNavigate={onNavigate} />
    </>
  );
}
