import { isPlainLink, line } from '../start/own.ts';
import { writeRows } from './calculator.ts';
import {
  attribute,
  headOf,
  pieces,
  plain,
  readable,
  without,
} from './page-check.ts';

/*
 * Someone's own page of links, read so they can take the links with them (the
 * route is src/app/api/tools/link-import). Pure code: the page's HTML goes
 * in, its links by name come out.
 */

/** The fields of the tool's form that a page fills in. */
export type Imported = { links: string; about: string };

export const MOST_LINKS = 30;

/** A page's own small print and what its maker adds about itself. */
const NOT_THEIRS =
  /^(privacy|terms|cookies?|report|sign ?up|log ?in|sign ?in|join|get started|help|about|contact us|create your|make your|powered by|home|skip to|accept|manage cookies|learn more)\b/i;

/** The last two parts of a name: "a.example.com" belongs to "example.com". */
const familyOf = (host: string) => host.split('.').slice(-2).join('.');

export function importOf(html: string, page: string): Imported {
  const { meta } = headOf(html);
  const body = without(without(readable(html), 'head'), 'nav|footer');
  const home = familyOf(new URL(page).hostname);
  const seen = new Set<string>();
  const rows: { label: string; url: string }[] = [];
  for (const { tag, text } of pieces(body, 'a')) {
    let url: URL;
    try {
      url = new URL(attribute(tag, 'href') ?? '', page);
    } catch {
      continue;
    }
    if (url.protocol === 'http:') url.protocol = 'https:';
    // Links back to where the page is made aren't theirs to take along.
    if (familyOf(url.hostname) === home || !isPlainLink(url.href)) continue;
    const label = line(plain(text) || attribute(tag, 'aria-label'), 80);
    if (!label || NOT_THEIRS.test(label) || seen.has(url.href)) continue;
    seen.add(url.href);
    rows.push({ label, url: url.href });
    if (rows.length === MOST_LINKS) break;
  }
  return {
    links: writeRows(rows),
    about: line(meta('og:description') || meta('description'), 80),
  };
}
