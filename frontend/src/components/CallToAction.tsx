import { Icon } from './Icon';

type CallToActionProps = {
  onNavigate: (path: string) => void;
};

export function CallToAction({ onNavigate }: CallToActionProps) {
  return (
    <section className="cta-section" id="community">
      <div className="shell cta-section__inner">
        <div>
          <p className="eyebrow">Your Next Connection Starts Here</p>
          <h2>
            Your talent can make
            <br />
            <span>a lasting difference.</span>
          </h2>
          <p>
            Join a trusted network where knowledge is shared, credentials are verified, and local potential
            connects directly to real opportunities.
          </p>
        </div>

        <div className="cta-section__actions">
          <button className="button button--primary button--large" type="button" onClick={() => onNavigate('/register')}>
            <span>Create Free Account</span>
            <Icon name="arrow" size={18} />
          </button>
          <button className="button button--outline button--large" type="button" onClick={() => onNavigate('/talents')}>
            <span>Explore Talent Directory</span>
          </button>
        </div>
      </div>
    </section>
  );
}
