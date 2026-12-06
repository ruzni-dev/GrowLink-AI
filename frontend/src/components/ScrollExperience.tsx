import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

type ScrollExperienceProps = {
  routeKey: string;
};

const REVEAL_SELECTOR = [
  '.section-heading',
  '.talent-search__panel',
  '.category-card',
  '.opportunity-card',
  '.step',
  '.impact-stat',
  '.cta-section__inner',
  '.ai-persona-box',
  '.ai-result-card',
  '.site-footer__top',
].join(', ');

export function ScrollExperience({ routeKey }: ScrollExperienceProps) {
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const scrollBtnRef = useRef<HTMLButtonElement>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const updateScrollHud = () => {
      rafId = 0;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));

      document.documentElement.dataset.scrolled = scrollTop > 24 ? 'true' : 'false';

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (scrollBtnRef.current) {
        scrollBtnRef.current.style.setProperty('--scroll-pct', `${Math.round(ratio * 100)}%`);
      }
      setShowTop((prev) => {
        const next = scrollTop > 420;
        return prev === next ? prev : next;
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScrollHud);
    };

    updateScrollHud();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [routeKey]);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') return;

    const targets = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 },
    );

    const viewportH = window.innerHeight || 800;
    targets.forEach((el) => {
      const parent = el.parentElement;
      const siblingIndex = parent ? Array.from(parent.children).indexOf(el) : 0;
      el.style.setProperty('--gl-stagger', `${Math.min(siblingIndex, 7) * 45}ms`);

      const rect = el.getBoundingClientRect();
      if (rect.top < viewportH * 0.94) {
        el.classList.add('gl-reveal', 'is-revealed');
      } else {
        el.classList.add('gl-reveal');
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [routeKey]);

  return (
    <>
      <div className="gl-scroll-progress" aria-hidden="true">
        <span ref={progressBarRef} />
      </div>

      <button
        ref={scrollBtnRef}
        type="button"
        aria-label="Scroll back to top"
        className={`gl-scroll-top ${showTop ? 'is-visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <Icon name="chevron" size={18} className="gl-scroll-top__icon" />
      </button>
    </>
  );
}
