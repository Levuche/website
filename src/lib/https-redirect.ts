/**
 * Sends plain http to https, in the Worker itself (worker.ts), so it doesn't
 * hang on a zone setting. Browsers that have been here before upgrade on
 * their own (the HSTS header in next.config.ts), so they never show the
 * difference; Googlebot doesn't, and got the page with 200 on http, which
 * left a second copy of every page in Search Console (#585).
 *
 * Local addresses stay on http, so `wrangler dev` and `cf:preview` work.
 * Pure, so it can be tested without a Worker.
 */

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/** The redirect to https for a plain http request, or null to go on. */
export function httpsRedirect(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.protocol !== 'http:') return null;
  if (LOCAL_HOSTS.has(url.hostname)) return null;
  url.protocol = 'https:';
  url.port = '';
  url.hash = '';
  // 301 for reads; 308 keeps the method and body of anything else.
  const status =
    request.method === 'GET' || request.method === 'HEAD' ? 301 : 308;
  return new Response(null, {
    status,
    headers: { location: url.toString() },
  });
}
