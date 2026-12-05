import { Icon } from './Icon';

type FooterProps = {
  onNavigate: (path: string) => void;
  onNotify: (message: string) => void;
};

export function Footer({ onNavigate, onNotify }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <a
              className="brand brand--footer"
              href="/"
              onClick={(event) => {
                event.preventDefault();
                onNavigate('/');
              }}
            >
              <span className="brand__mark">
                <span>G</span>
              </span>
              <span className="brand__name">
                GrowLink <em>AI</em>
              </span>
            </a>
            <p>
              Smart Education, Skills &amp; Community Empowerment Network. Discover talent, connect knowledge,
              and grow together.
            </p>
            <div className="social-links">
              <button type="button" aria-label="LinkedIn" onClick={() => onNotify('GrowLink AI community channels launch with the Vavuniya pilot.')}>
                in
              </button>
              <button type="button" aria-label="Community portal" onClick={() => onNavigate('/talents')}>
                <Icon name="globe" size={13} />
              </button>
              <button type="button" aria-label="Mentors" onClick={() => onNavigate('/mentors')}>
                <Icon name="users" size={13} />
              </button>
            </div>
          </div>

          <div className="site-footer__links">
            <div>
              <b>Platform</b>
              <button type="button" onClick={() => onNavigate('/')}>Home Overview</button>
              <button type="button" onClick={() => onNavigate('/talents')}>Talent Directory</button>
              <button type="button" onClick={() => onNavigate('/mentors')}>Mentorship Network</button>
              <button type="button" onClick={() => onNavigate('/opportunities')}>Opportunities Hub</button>
              <button type="button" onClick={() => onNavigate('/community')}>Community Services</button>
              <button type="button" onClick={() => onNavigate('/learning')}>Learning Pathways</button>
            </div>
            <div>
              <b>Workspace</b>
              <button type="button" onClick={() => onNavigate('/dashboard')}>Member Dashboard</button>
              <button type="button" onClick={() => onNavigate('/profile')}>Profile &amp; Verification</button>
              <button type="button" onClick={() => onNavigate('/application-tracker')}>Application Tracker</button>
              <button type="button" onClick={() => onNavigate('/admin')}>Admin Console</button>
            </div>
            <div>
              <b>Governance</b>
              <button type="button" onClick={() => onNotify('Claim-specific verification keeps private evidence restricted to authorized reviewers.')}>
                Trust &amp; Verification
              </button>
              <button type="button" onClick={() => onNotify('Public discovery excludes emails, phone numbers, and private credentials.')}>
                Privacy Standards
              </button>
              <button type="button" onClick={() => onNotify('Initial pilot hub: Vavuniya, Northern Province, Sri Lanka.')}>
                Vavuniya Hub
              </button>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© 2026 GrowLink AI. Smart Education, Skills &amp; Community Empowerment Network.</span>
          <span className="site-footer__note">
            <Icon name="globe" size={14} /> Built for Vavuniya &amp; communities worldwide.
          </span>
        </div>
      </div>
    </footer>
  );
}
