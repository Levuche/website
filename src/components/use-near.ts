'use client';

import { startTransition, useEffect, useRef, useState } from 'react';

/**
 * A ref for an element, and true once it has come within about a screen of
 * being seen; it stays true after that. For the small drawn pages and
 * sections, which a gallery shows by the dozen, so only the ones a visitor
 * gets to are drawn. (Whole parts of a page load with `whenNear` in
 * src/lib/when-near.ts instead.) A browser with no IntersectionObserver
 * gets everything at once. What comes near is drawn as a transition: in small
 * pieces, so a press or a scroll isn't kept waiting for it.
 */
export function useNear<T extends Element>(margin = '600px') {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || near) return;
    if (typeof IntersectionObserver === 'undefined') {
      const frame = requestAnimationFrame(() =>
        startTransition(() => setNear(true))
      );
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startTransition(() => setNear(true));
          observer.disconnect();
        }
      },
      { rootMargin: margin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [near, margin]);
  return [ref, near] as const;
}
