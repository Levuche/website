import { SITE_DESCRIPTION } from './hero-copy';

/**
 * Site identity and addresses. One place for the name, the canonical host
 * and the ownership lines, so pages, metadata and JSON-LD agree.
 */

/** The production host. Only this host is indexed by search engines. */
export const PRODUCTION_URL = 'https://levuche.com';

/** The site's own address, without a trailing slash. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || PRODUCTION_URL
).replace(/\/+$/, '');

/**
 * Only the production host is indexed. The dev site (dev.levuche.com) and any
 * other host send noindex (see next.config.ts).
 */
export const isIndexable = siteUrl === PRODUCTION_URL;

/**
 * The dashboard (the Levuche app), where signed-in people go:
 * https://app.levuche.com in production, https://app-dev.levuche.com for dev.
 */
export const appUrl = (
  process.env.NEXT_PUBLIC_APP_URL?.trim() || 'https://app.levuche.com'
).replace(/\/+$/, '');

/**
 * The public status page (Better Stack): is levuche.com, the app or the
 * creator pages up right now. The only place its address is written (the
 * footer reads it).
 *
 * It must be the page's own address at Better Stack, which doesn't go
 * through our DNS, so it can still be read when levuche.com's DNS fails
 * (Levuche/app#1537). TODO(Levuche/app#1537): status.levuche.com is a CNAME
 * in our own DNS; put the status page's own Better Stack address here once
 * the owner gives it, and the same in the app's `STATUS_URL`.
 */
export const statusUrl = 'https://status.levuche.com';

/**
 * Levuche's YouTube channel (@levuche), with the Product Hunt launch video.
 * Linked from the footer and listed in the Organization JSON-LD `sameAs`.
 */
export const youtubeUrl = 'https://www.youtube.com/@levuche';

export const site = {
  name: 'Levuche',
  wordmark: 'levuche',
  description: SITE_DESCRIPTION,
  owner: {
    name: 'Jagodana LLC',
    url: 'https://jagodana.com',
    founder: 'Dharmendra Jagodana',
    address: '1021 E Lincolnway #7463, Cheyenne, WY 82001, USA',
  },
  themeColor: '#24257A',
} as const;

/** Absolute URL on this site for a path such as `/pricing`. */
export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path;
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return suffix === '/' ? siteUrl : `${siteUrl}${suffix}`;
}
