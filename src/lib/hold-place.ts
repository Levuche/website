/** How long a page gets to settle after a jump. */
const SETTLES = 1500;

/**
 * For a press on a link to a place on the same page, where things are drawn
 * as they come near the screen (use-near.ts). The jump brings a new part of
 * the page near, it grows as it is drawn, and the place moves away. This
 * makes the jump at once, not with the site's smooth scroll, and brings the
 * place back each time the page changes height, until the page has settled
 * or the visitor does anything of their own.
 */
export function holdPlace(id: string) {
  const place = document.getElementById(id);
  if (!place || typeof ResizeObserver === 'undefined') return;
  const root = document.documentElement;
  const smooth = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  const back = () => place.scrollIntoView({ behavior: 'instant' });
  const observer = new ResizeObserver(back);
  observer.observe(document.body);
  const theirs = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  const stop = () => {
    clearTimeout(timer);
    observer.disconnect();
    root.style.scrollBehavior = smooth;
    for (const event of theirs) window.removeEventListener(event, stop);
  };
  const timer = setTimeout(stop, SETTLES);
  for (const event of theirs)
    window.addEventListener(event, stop, { passive: true });
}
