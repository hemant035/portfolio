import { useEffect } from 'react';

/**
 * Progressive-enhancement fallback for CSS Scroll-Driven View Timelines.
 * Browsers supporting `(animation-timeline: view()) and (animation-range: entry)`
 * animate `.reveal` purely on the compositor via CSS.
 */
export function useScrollReveal() {
  useEffect(() => {
    const supportsViewTimeline =
      window.CSS?.supports?.('(animation-timeline: view()) and (animation-range: entry)');
    const prefersMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

    if (supportsViewTimeline || !prefersMotion) return;

    const elements = Array.from(document.querySelectorAll('.reveal'));
    if (!elements.length) return;

    for (const el of elements) {
      el.classList.add('reveal--fallback');
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);
}
