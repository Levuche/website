/**
 * The order door: levuche.com/order, the address printed in every receipt.
 * It draws nothing. It sends the buyer on to where the order page stands
 * today (worker.ts asks it before anything else but https).
 *
 * A receipt is kept for years, so its address has to work for years: if the
 * order page ever moves, ORDER_PAGE changes (docs/DEPLOY.md, "The order
 * door") and every receipt ever sent still opens. Nothing here is logged,
 * and only the parameters below go on, to ORDER_PAGE's address and no other.
 * Pure, so it can be tested without a Worker.
 */

/** Where the order page stands when ORDER_PAGE is missing or wrong. */
const DEFAULT_PAGE = 'https://levuche.page/order';

/** /order, and one word behind it (/order/late), as emails link them. */
const DOOR = /^\/order(\/[a-z-]{1,30})?\/?$/;

/** What is passed on. Anything else in the address is dropped. */
const PARAMS = [
  'order',
  'token',
  'gift',
  'do',
  'promised',
  'request',
  'confirm',
  'stop',
  'kind',
  'to',
];
/** Ids and tokens have no fixed shape, only these letters and this length. */
const VALUE = /^[A-Za-z0-9_.:-]{1,200}$/;

const HEADERS = {
  'cache-control': 'no-store',
  'referrer-policy': 'no-referrer',
  'x-robots-tag': 'noindex, nofollow',
  // As every other page (next.config.ts), which this answer never reaches.
  'strict-transport-security': 'max-age=63072000; includeSubDomains',
};

/** ORDER_PAGE when it is a plain https address ending in /order. */
export function orderPage(setting: unknown): string {
  if (typeof setting !== 'string') return DEFAULT_PAGE;
  try {
    const url = new URL(setting);
    const plain =
      !url.search && !url.hash && !url.username && !url.password && !url.port;
    if (url.protocol === 'https:' && plain && url.pathname.endsWith('/order'))
      return `${url.origin}${url.pathname}`;
  } catch {
    // Not an address: the page we know.
  }
  return DEFAULT_PAGE;
}

/** The answer for an address of the door, or null to go on. */
export function orderDoor(
  request: Request,
  setting?: unknown
): Response | null {
  const url = new URL(request.url);
  const found = DOOR.exec(url.pathname);
  if (!found) return null;
  if (request.method !== 'GET' && request.method !== 'HEAD')
    return new Response(null, {
      status: 405,
      headers: { ...HEADERS, allow: 'GET, HEAD' },
    });
  const to = new URL(`${orderPage(setting)}${found[1] ?? ''}`);
  for (const name of PARAMS) {
    const value = url.searchParams.get(name);
    if (value && VALUE.test(value)) to.searchParams.set(name, value);
  }
  return new Response(null, {
    status: 302,
    headers: { ...HEADERS, location: to.href },
  });
}
