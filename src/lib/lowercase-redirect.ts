/**
 * Sends a page's address typed with capitals (/PRICING, /Docs/Guides) to the
 * same address in lower case, in the Worker itself (worker.ts): every page
 * here has a lower-case address, and Next.js answered 404 (website#349).
 *
 * Pages only: files (anything with a dot, such as a script's hashed name),
 * the APIs and Next.js's and Cloudflare's own paths keep their case, and so
 * does the query, since codes in it (?ref=ABC) can hold capitals.
 * Pure, so it can be tested without a Worker.
 */

/** A page's path: letters, digits, hyphens and slashes only. */
const PAGE_PATH = /^\/[A-Za-z0-9/-]*$/;
/** First parts of a path that aren't pages. */
const NOT_PAGES = new Set(['_next', 'api', 'cdn-cgi']);

/** The redirect for a page address with capitals, or null to go on. */
export function lowercaseRedirect(request: Request): Response | null {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  const lower = url.pathname.toLowerCase();
  if (lower === url.pathname || !PAGE_PATH.test(url.pathname)) return null;
  // Two slashes at the start would name another host.
  if (lower.startsWith('//')) return null;
  if (NOT_PAGES.has(lower.split('/')[1] ?? '')) return null;
  return new Response(null, {
    status: 308,
    headers: { location: `${lower}${url.search}` },
  });
}
