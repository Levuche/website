/*
 * The docs home, /docs (#205): its cards and Start here list from the
 * Buildbase collection `docs-home` (docs/BUILDBASE.md), and an index of
 * every doc's "If something goes wrong" section, linked, not copied.
 *
 * Keep this file free of `@/` imports and Node-only APIs, so `node --test`
 * runs it (docs-home.test.ts).
 */

/** One `docs-home` record, as the console stores it. */
export interface DocsHomeRecord {
  title?: unknown;
  text?: unknown;
  link?: unknown;
  /** `card` for the main cards, `start-here` for the Start here list. */
  place?: unknown;
  order?: unknown;
}

export interface HomeLink {
  title: string;
  text: string;
  /** A path on this site, such as `/docs/guides/publishing`. */
  href: string;
}

/** A path on this site: one leading slash, no scheme, no `//` or `\`. */
const SITE_PATH = /^\/(?![/\\])[A-Za-z0-9._~/#?=&%-]*$/;

/** The website's own hosts, production and dev. */
export const SITE_HOSTS = ['levuche.com', 'www.levuche.com', 'dev.levuche.com'];

/**
 * The site path a record's link points to: a path as it is, or the path of
 * an https address on one of `hosts` (the console's Link field takes only
 * full addresses). Null for anything else, so a typo in the console can't
 * send people off the site.
 */
export function sitePath(
  link: string,
  hosts: readonly string[] = SITE_HOSTS
): string | null {
  if (SITE_PATH.test(link)) return link;
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port)
    return null;
  if (!hosts.includes(url.hostname.toLowerCase())) return null;
  const path = `${url.pathname}${url.search}${url.hash}`;
  return SITE_PATH.test(path) ? path : null;
}

/**
 * The records in one place, in `order`, as links. A record without a title
 * or a link on this site is left out.
 */
export function homeLinks(
  records: readonly DocsHomeRecord[],
  place: 'card' | 'start-here',
  hosts: readonly string[] = SITE_HOSTS
): HomeLink[] {
  return records
    .filter((record) => String(record.place ?? '').trim() === place)
    .map((record) => ({
      title: String(record.title ?? '').trim(),
      text: String(record.text ?? '').trim(),
      href: sitePath(String(record.link ?? '').trim(), hosts),
      order: Number(record.order ?? 0) || 0,
    }))
    .filter(
      (link): link is typeof link & { href: string } =>
        Boolean(link.title) && link.href !== null
    )
    .sort((a, b) => a.order - b.order)
    .map(({ title, text, href }) => ({ title, text, href }));
}

/**
 * The links that lead somewhere: a link under /docs/ is kept only when it
 * names a doc or folder in `known` (paths such as `/docs/guides/sites`), so
 * a card never points at a guide that isn't in Buildbase yet. /docs itself
 * and links elsewhere on the site are kept as they are.
 */
export function liveLinks(
  links: readonly HomeLink[],
  known: ReadonlySet<string>
): HomeLink[] {
  return links.filter((link) => {
    const path = link.href.split(/[?#]/)[0].replace(/\/+$/, '');
    if (!path.startsWith('/docs/')) return true;
    return known.has(path);
  });
}

/** The heading the index is built from, as every guide writes it. */
export const TROUBLE_HEADING = 'If something goes wrong';

/** Its id on a doc's page (`md-` from the site's Markdown, #204). */
export const TROUBLE_ID = 'md-if-something-goes-wrong';

const FENCE = /^ {0,3}(```+|~~~+)/;

/**
 * The problems a doc's "If something goes wrong" section names: the bold
 * words that open each item of its list, as plain text. Empty when the doc
 * has no such section.
 */
export function troubleItems(markdown: string): string[] {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const items: string[] = [];
  let inside = false;
  let inFence = false;
  for (const line of lines) {
    if (FENCE.test(line)) inFence = !inFence;
    if (inFence) continue;
    const heading = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (heading) {
      if (heading[1].length <= 2) {
        inside =
          heading[1].length === 2 &&
          heading[2].toLowerCase() === TROUBLE_HEADING.toLowerCase();
      }
      continue;
    }
    if (!inside) continue;
    const item = /^ {0,3}[-*+]\s+\*\*(.+?)\*\*/.exec(line);
    if (item) {
      const words = item[1]
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[`*_]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (words) items.push(words);
    }
  }
  return items;
}
