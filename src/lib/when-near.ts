/**
 * Calls `go` once `node` is about a screen below the window or anywhere
 * above it, or at the first key press, whichever comes first. Heavy parts
 * far down a page load this way (useNear in src/components/home/home-demo.tsx).
 *
 * Above counts too: someone sent straight to a place further down (a link
 * to #features, a reload that keeps its place) gets the parts above it at
 * once, rather than each growing over the page as they scroll back up. A key
 * press may be Tab, and a list swapped while focus is in it loses the focus.
 *
 * Returns what stops the watch. A browser with no IntersectionObserver loads
 * at once.
 */
export const NEAR = '800px';

export function whenNear(node: Element, go: () => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    go();
    return () => {};
  }
  const stop = () => {
    observer.disconnect();
    window.removeEventListener('keydown', now);
  };
  const now = () => {
    stop();
    go();
  };
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) now();
    },
    { rootMargin: `1000000px 0px ${NEAR} 0px` }
  );
  observer.observe(node);
  window.addEventListener('keydown', now);
  return stop;
}
