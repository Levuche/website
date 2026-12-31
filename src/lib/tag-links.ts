/**
 * Buildbase's SDK asks Google's tag to put a visitor's numbers in the
 * addresses of our own links (`url_passthrough`, seen as `?_gl=…_ga…`) for as
 * long as they haven't said yes to cookies, and after a no as well. That
 * tells one visitor from another all the same, which the Cookies policy says
 * a no stops, and it hangs on the Keep this page link. The SDK has no setting
 * for it, but it uses a `gtag` that is already there. So this one is, and
 * it leaves that one ask out. After a yes the tag has its cookies, and needs
 * nothing in a link.
 *
 * Run it before the SDK has fetched the site's tags (saas-provider.tsx).
 */
export type Tagged = {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

export function keepNumbersOutOfLinks(page: Tagged) {
  if (typeof page.gtag === 'function') return;
  if (!Array.isArray(page.dataLayer)) page.dataLayer = [];
  page.gtag = function gtag() {
    // Google's tag reads `arguments` itself, never an array of them.
    // eslint-disable-next-line prefer-rest-params
    const asked = arguments;
    if (asked[0] === 'set' && asked[1] === 'url_passthrough') return;
    page.dataLayer!.push(asked);
  };
}
