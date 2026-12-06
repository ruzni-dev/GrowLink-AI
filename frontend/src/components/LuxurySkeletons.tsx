type GridSkeletonProps = {
  count?: number;
  columns?: 2 | 3;
  label?: string;
  variant?: 'talent' | 'directory' | 'mentor' | 'opportunity' | 'community' | 'learning';
};

export function FeaturedTalentsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="talent-grid" role="status" aria-label="Loading featured talents">
      {Array.from({ length: count }).map((_, idx) => (
        <article className="gl-skel-card gl-skel-card--talent" key={idx} aria-hidden="true">
          <div className="gl-skel gl-skel--dark gl-skel-banner" />
          <div className="gl-skel-card__body">
            <div className="gl-skel-row gl-skel-row--between">
              <div className="gl-skel-stack">
                <span className="gl-skel gl-skel-line gl-skel-line--title" />
                <span className="gl-skel gl-skel-line gl-skel-line--sm" />
              </div>
              <span className="gl-skel gl-skel-pill" />
            </div>
            <div className="gl-skel-chips">
              <span className="gl-skel gl-skel-chip" />
              <span className="gl-skel gl-skel-chip" />
              <span className="gl-skel gl-skel-chip gl-skel-chip--wide" />
            </div>
            <span className="gl-skel gl-skel-line gl-skel-line--sm" />
            <div className="gl-skel-stack">
              <span className="gl-skel gl-skel-line gl-skel-line--full" />
              <span className="gl-skel gl-skel-line gl-skel-line--lg" />
            </div>
            <span className="gl-skel gl-skel-btn" />
          </div>
        </article>
      ))}
    </div>
  );
}

export function DirectoryCardsSkeleton({
  count = 4,
  columns = 2,
  label = 'Loading directory items',
  variant = 'directory',
}: GridSkeletonProps) {
  const gridClass =
    columns === 3
      ? variant === 'community'
        ? 'community-grid'
        : variant === 'learning'
          ? 'learning-pathway-grid'
          : variant === 'mentor'
            ? 'mentor-home-grid'
            : 'home-live-opp-grid'
      : variant === 'mentor'
        ? 'mentorship-offer-grid'
        : variant === 'opportunity'
          ? 'opportunity-record-grid'
          : 'discovery-grid';

  return (
    <div className={gridClass} role="status" aria-label={label}>
      {Array.from({ length: count }).map((_, idx) => (
        <article className="gl-skel-card" key={idx} aria-hidden="true">
          <div className="gl-skel-row">
            {(variant === 'directory' || variant === 'mentor') && (
              <span className="gl-skel gl-skel-avatar" />
            )}
            <div className="gl-skel-stack gl-skel-stack--grow">
              <span className="gl-skel gl-skel-pill gl-skel-pill--sm" />
              <span className="gl-skel gl-skel-line gl-skel-line--title" />
              <span className="gl-skel gl-skel-line gl-skel-line--sm" />
            </div>
            {variant !== 'directory' && <span className="gl-skel gl-skel-pill" />}
          </div>

          <div className="gl-skel-stack">
            <span className="gl-skel gl-skel-line gl-skel-line--full" />
            <span className="gl-skel gl-skel-line gl-skel-line--lg" />
          </div>

          <div className="gl-skel-chips">
            <span className="gl-skel gl-skel-chip" />
            <span className="gl-skel gl-skel-chip gl-skel-chip--wide" />
            <span className="gl-skel gl-skel-chip" />
          </div>

          <div className="gl-skel-card__foot">
            <span className="gl-skel gl-skel-btn" />
          </div>
        </article>
      ))}
    </div>
  );
}

export function TrackerListSkeleton({
  count = 3,
  variant = 'mentorship',
  label = 'Loading records',
}: {
  count?: number;
  variant?: 'mentorship' | 'opportunity';
  label?: string;
}) {
  const listClass = variant === 'opportunity' ? 'opportunity-application-list' : 'mentorship-request-list';
  return (
    <div className={listClass} role="status" aria-label={label}>
      {Array.from({ length: count }).map((_, idx) => (
        <article className="gl-skel-card gl-skel-card--compact" key={idx} aria-hidden="true">
          <div className="gl-skel-row gl-skel-row--between">
            <div className="gl-skel-stack">
              <span className="gl-skel gl-skel-line gl-skel-line--title" />
              <span className="gl-skel gl-skel-line gl-skel-line--sm" />
            </div>
            <span className="gl-skel gl-skel-pill" />
          </div>
          <div className="gl-skel-stack">
            <span className="gl-skel gl-skel-line gl-skel-line--full" />
            <span className="gl-skel gl-skel-line gl-skel-line--md" />
          </div>
        </article>
      ))}
    </div>
  );
}

export function DetailPageSkeleton({
  shellClass = 'opportunity-page',
  layoutClass = 'opportunity-detail-layout',
  label = 'Loading details',
}: {
  shellClass?: 'opportunity-page' | 'mentorship-page' | 'talent-profile';
  layoutClass?: 'opportunity-detail-layout' | 'mentor-details-layout' | 'talent-profile__content';
  label?: string;
}) {
  return (
    <main className={shellClass} role="status" aria-label={label}>
      <div className="gl-skel-topbar">
        <div className="shell gl-skel-row gl-skel-row--between">
          <span className="gl-skel gl-skel-pill" />
          <span className="gl-skel gl-skel-pill" />
        </div>
      </div>

      <div className={`shell ${layoutClass}`} style={{ paddingTop: 28 }}>
        <article className="gl-skel-card gl-skel-card--tall" aria-hidden="true">
          <div className="gl-skel-row">
            <span className="gl-skel gl-skel-avatar gl-skel-avatar--lg" />
            <div className="gl-skel-stack gl-skel-stack--grow">
              <span className="gl-skel gl-skel-pill gl-skel-pill--sm" />
              <span className="gl-skel gl-skel-line gl-skel-line--hero" />
              <span className="gl-skel gl-skel-line gl-skel-line--md" />
            </div>
          </div>

          <div className="gl-skel-divider" />

          <div className="gl-skel-stack">
            <span className="gl-skel gl-skel-line gl-skel-line--full" />
            <span className="gl-skel gl-skel-line gl-skel-line--full" />
            <span className="gl-skel gl-skel-line gl-skel-line--lg" />
          </div>

          <div className="gl-skel-chips">
            <span className="gl-skel gl-skel-chip gl-skel-chip--wide" />
            <span className="gl-skel gl-skel-chip" />
            <span className="gl-skel gl-skel-chip gl-skel-chip--wide" />
            <span className="gl-skel gl-skel-chip" />
          </div>

          <div className="gl-skel-stack">
            <span className="gl-skel gl-skel-line gl-skel-line--full" />
            <span className="gl-skel gl-skel-line gl-skel-line--md" />
          </div>
        </article>

        {layoutClass !== 'talent-profile__content' && (
          <aside className="gl-skel-card" aria-hidden="true">
            <span className="gl-skel gl-skel-pill gl-skel-pill--sm" />
            <span className="gl-skel gl-skel-line gl-skel-line--title" />
            <span className="gl-skel gl-skel-line gl-skel-line--full" />
            <span className="gl-skel gl-skel-line gl-skel-line--lg" />
            <span className="gl-skel gl-skel-btn" />
            <span className="gl-skel gl-skel-btn" />
          </aside>
        )}
      </div>
    </main>
  );
}

export function ProfilePageSkeleton() {
  return (
    <main className="profile-page" role="status" aria-label="Loading your profile">
      <div className="gl-skel-topbar">
        <div className="shell gl-skel-row gl-skel-row--between">
          <span className="gl-skel gl-skel-pill" />
          <span className="gl-skel gl-skel-pill" />
        </div>
      </div>

      <div className="shell profile-content">
        <div className="gl-skel-row" style={{ marginBottom: 32 }} aria-hidden="true">
          <span className="gl-skel gl-skel-avatar gl-skel-avatar--lg" />
          <div className="gl-skel-stack gl-skel-stack--grow">
            <span className="gl-skel gl-skel-line gl-skel-line--hero" />
            <span className="gl-skel gl-skel-line gl-skel-line--md" />
          </div>
        </div>

        <div className="profile-layout" aria-hidden="true">
          <aside className="gl-skel-card">
            <div className="gl-skel-row gl-skel-row--between">
              <span className="gl-skel gl-skel-line gl-skel-line--md" />
              <span className="gl-skel gl-skel-avatar" />
            </div>
            <span className="gl-skel gl-skel-line gl-skel-line--full" />
            <span className="gl-skel gl-skel-line gl-skel-line--lg" />
          </aside>

          <div className="profile-sections">
            {[0, 1, 2].map((idx) => (
              <section className="gl-skel-card" key={idx}>
                <div className="gl-skel-row gl-skel-row--between">
                  <span className="gl-skel gl-skel-line gl-skel-line--title" />
                  <span className="gl-skel gl-skel-pill gl-skel-pill--sm" />
                </div>
                <span className="gl-skel gl-skel-line gl-skel-line--full" />
                <span className="gl-skel gl-skel-line gl-skel-line--lg" />
              </section>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export function RecommendationPageSkeleton() {
  return (
    <main className="recommendation-page" role="status" aria-label="Building AI recommendations">
      <div className="recommendation-hero">
        <div className="shell gl-skel-stack" aria-hidden="true">
          <span className="gl-skel gl-skel--dark gl-skel-pill" />
          <span className="gl-skel gl-skel--dark gl-skel-line gl-skel-line--hero" />
          <span className="gl-skel gl-skel--dark gl-skel-line gl-skel-line--lg" />
        </div>
      </div>
      <div className="shell recommendation-content" aria-hidden="true">
        <DirectoryCardsSkeleton count={3} columns={3} variant="opportunity" label="Loading matched cards" />
      </div>
    </main>
  );
}

export function AdminViewSkeleton() {
  return (
    <div className="gl-skel-stack" role="status" aria-label="Loading administration data" style={{ gap: 20 }}>
      <div className="admin-stat-grid" aria-hidden="true">
        {[0, 1, 2, 3].map((idx) => (
          <article className="gl-skel-card gl-skel-card--compact" key={idx}>
            <span className="gl-skel gl-skel-line gl-skel-line--sm" />
            <span className="gl-skel gl-skel-line gl-skel-line--title" />
          </article>
        ))}
      </div>
      <div className="admin-overview-grid" aria-hidden="true">
        {[0, 1].map((idx) => (
          <article className="gl-skel-card" key={idx}>
            <span className="gl-skel gl-skel-line gl-skel-line--title" />
            <span className="gl-skel gl-skel-line gl-skel-line--full" />
            <span className="gl-skel gl-skel-line gl-skel-line--lg" />
            <span className="gl-skel gl-skel-line gl-skel-line--full" />
          </article>
        ))}
      </div>
    </div>
  );
}

export function AuthLoadingSkeleton({ label = 'Loading your community space...' }: { label?: string }) {
  return (
    <main className="auth-loading auth-loading--luxury" role="status" aria-label={label}>
      <div className="gl-skel-auth-card" aria-hidden="true">
        <span className="gl-skel-auth-orb" />
        <span className="gl-skel gl-skel--dark gl-skel-pill" />
        <span className="gl-skel gl-skel--dark gl-skel-line gl-skel-line--title" />
        <span className="gl-skel gl-skel--dark gl-skel-line gl-skel-line--md" />
      </div>
      <span className="gl-skel-auth-label">{label}</span>
    </main>
  );
}
