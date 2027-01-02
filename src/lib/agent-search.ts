/**
 * Search for Agents: what /.well-known/search answers and how every page
 * says it's there (website#774). An AI agent asks
 * `GET /.well-known/search?q=own+domain` and gets the best matching public
 * pages as Markdown, in place of crawling the site. The address, the
 * `agent:` tags and the front matter block follow Cloudflare's Search for
 * Agents, which isitagentready.com checks. What can be found is gathered in
 * agent-search-pages.ts.
 *
 * No imports, so the unit tests (agent-search.test.ts) load this file as it
 * is.
 */

/** Where the search is. Scanners and agents look for it here. */
export const AGENT_SEARCH_PATH = '/.well-known/search';

/**
 * The heading every list of results opens with. Scanners tell search
 * results from an ordinary page by it: never reword it.
 */
export const AGENT_SEARCH_HEADING = '# Search results';

/** The most results one search gives. */
export const MAX_RESULTS = 10;
/** Of those, the most example pages: there are over 200, much alike. */
const MAX_EXAMPLES = 3;
/** The longest query looked at, and the most words; the rest is ignored. */
export const MAX_QUERY = 300;
const MAX_WORDS = 24;

/** What tells an agent how to search, by the name each tag and line has. */
export function agentSearchEntries(siteUrl: string) {
  return {
    instructions:
      'To find something on this site, use the search endpoint instead of crawling pages. Replace {query} with the URL-encoded words to look for. It answers with the best matching pages as Markdown.',
    endpoint: `${siteUrl}${AGENT_SEARCH_PATH}?q={query}`,
    method: 'GET',
    documentation: `${siteUrl}/llms.txt`,
  };
}

/** The `agent:` meta tags in every page's head, by name. */
export function agentSearchMeta(siteUrl: string): Record<string, string> {
  return Object.fromEntries(
    Object.entries(agentSearchEntries(siteUrl)).map(([name, value]) => [
      `agent:${name}`,
      value,
    ])
  );
}

/** The same as a front matter block, for the top of a Markdown page. */
export function agentSearchFrontMatter(siteUrl: string): string {
  return [
    '---',
    'agent:',
    // A JSON string is a YAML string too, with its quotes and braces safe.
    ...Object.entries(agentSearchEntries(siteUrl)).map(
      ([name, value]) => `  ${name}: ${JSON.stringify(value)}`
    ),
    '---',
    '',
    '',
  ].join('\n');
}

/** What a page is, as the results name it. */
export type PageKind =
  | 'Page'
  | 'Help doc'
  | 'Blog post'
  | 'Section'
  | 'Free tool'
  | 'Example page'
  | 'Showcase'
  | 'Policy';

/** One public page that can be found. */
export interface SearchPage {
  kind: PageKind;
  title: string;
  /** Its absolute address. */
  url: string;
  /** Its Markdown twin's address, when it has one. */
  markdown?: string;
  /** What it's about, in a sentence or two. */
  description: string;
  /** Other words it should be found by. */
  keywords?: string;
  /** Its words, with no markup. */
  text?: string;
  /** The day it was last changed, as YYYY-MM-DD. */
  updated?: string | null;
}

/** Words that say nothing about what is looked for. */
const STOP_WORDS = new Set(
  'a about am an and any are as at be been but by can could did do does for from had has have how i if in into is it its many me much my of on or our should so some than that the their them then there these they this to us was we were what when where which who whose why will with would you your'.split(
    ' '
  )
);

/**
 * A word without its ending, so "domains" finds "domain" and "selling"
 * finds "sell". The same rule cuts the pages and the query, so a word cut
 * oddly still finds itself.
 */
function stem(word: string): string {
  let out = word;
  if (/^[a-z]+$/.test(word)) {
    if (out.length > 4 && out.endsWith('ies')) out = `${out.slice(0, -3)}y`;
    else if (out.length > 3 && /[^s]s$/.test(out)) out = out.slice(0, -1);
    if (out.length > 5 && out.endsWith('ing')) out = out.slice(0, -3);
    else if (out.length > 4 && out.endsWith('ed')) out = out.slice(0, -2);
    if (out.length > 3 && out.endsWith('e')) out = out.slice(0, -1);
    if (out.length > 2 && /([b-df-hj-np-tv-z])\1$/.test(out))
      out = out.slice(0, -1);
  }
  return out;
}

/** Every word of a text, lower-cased, accents off, without its ending. */
export function searchWords(text: string): string[] {
  const plain = text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    // "don't" and "creator’s" stay one word.
    .replace(/(\p{L})['’](\p{L})/gu, '$1$2');
  return (plain.match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).map(stem);
}

const STOP_STEMS = new Set([...STOP_WORDS].map(stem));

/** The words of a query worth looking for, each once. */
export function queryTerms(query: string): string[] {
  const words = [...new Set(searchWords(query.slice(0, MAX_QUERY)))];
  const telling = words.filter((word) => !STOP_STEMS.has(word));
  return (telling.length ? telling : words).slice(0, MAX_WORDS);
}

/** How much a word counts by where it stands. */
const WEIGHTS = { title: 8, keywords: 3, description: 3, text: 1 } as const;

/** An example page counts for less: it shows, and the others explain. */
const EXAMPLE_WEIGHT = 0.6;

export interface SearchIndex {
  pages: SearchPage[];
  /** Each word: the pages it is on, by place, and how much it counts there. */
  words: Map<string, Map<number, number>>;
  /** Each page's length, in weighted words. */
  lengths: number[];
  averageLength: number;
}

/** Made once for a list of pages, then asked many times. */
export function buildSearchIndex(pages: SearchPage[]): SearchIndex {
  const words: SearchIndex['words'] = new Map();
  const lengths = pages.map((page, at) => {
    let length = 0;
    for (const [field, weight] of Object.entries(WEIGHTS)) {
      for (const word of searchWords(
        page[field as keyof typeof WEIGHTS] ?? ''
      )) {
        const on = words.get(word) ?? new Map<number, number>();
        on.set(at, (on.get(at) ?? 0) + weight);
        words.set(word, on);
        length += weight;
      }
    }
    return length;
  });
  const total = lengths.reduce((sum, length) => sum + length, 0);
  return {
    pages,
    words,
    lengths,
    averageLength: pages.length ? total / pages.length : 0,
  };
}

/** How telling a word is: rare words count for more. */
function rarity(index: SearchIndex, word: string): number {
  const on = index.words.get(word)?.size ?? 0;
  return Math.log(1 + (index.pages.length - on + 0.5) / (on + 0.5));
}

/**
 * The pages that match best, best first (BM25). A page needs only some of
 * the words, since agents ask in whole sentences, but one with more of them
 * comes first, and pages that match far less than the best are left out.
 */
export function searchPages(index: SearchIndex, query: string): SearchPage[] {
  const terms = queryTerms(query);
  const scores = new Map<number, { score: number; found: number }>();
  for (const term of terms) {
    const weight = rarity(index, term);
    for (const [at, count] of index.words.get(term) ?? []) {
      const length = index.lengths[at] / (index.averageLength || 1);
      const part =
        (weight * count * 2.2) / (count + 1.2 * (0.25 + 0.75 * length));
      const sum = scores.get(at) ?? { score: 0, found: 0 };
      scores.set(at, { score: sum.score + part, found: sum.found + 1 });
    }
  }
  const ranked = [...scores]
    .map(([at, { score, found }]) => {
      const page = index.pages[at];
      const title = new Set(searchWords(page.title));
      // All the words in its title, or nothing but them ("levuche").
      const named = !terms.every((term) => title.has(term))
        ? 1
        : title.size === terms.length
          ? 3
          : 1.5;
      return {
        page,
        score:
          score *
          (found / terms.length) *
          named *
          (page.kind === 'Example page' ? EXAMPLE_WEIGHT : 1),
      };
    })
    .sort((a, b) => b.score - a.score);
  const least = (ranked[0]?.score ?? 0) * 0.3;
  let examples = 0;
  return ranked
    .filter(({ score }) => score >= least)
    .filter(
      ({ page }) => page.kind !== 'Example page' || ++examples <= MAX_EXAMPLES
    )
    .slice(0, MAX_RESULTS)
    .map(({ page }) => page);
}

const EXCERPT_WORDS = 80;
const EXCERPT_STEP = 20;

/**
 * The part of a page's text that says most about the query, about 80 words,
 * or nothing when its text has none of the words.
 */
export function bestPassage(text: string, terms: string[]): string {
  const words = text.split(/\s+/).filter(Boolean);
  const wanted = new Set(terms);
  // Which of the wanted words each word of the text holds.
  const hits = words.map((word) =>
    searchWords(word).filter((part) => wanted.has(part))
  );
  let best = { from: 0, score: 0 };
  for (let from = 0; from < words.length; from += EXCERPT_STEP) {
    const inside = hits.slice(from, from + EXCERPT_WORDS).flat();
    // Different words first, then how often they're said.
    const score = new Set(inside).size * 100 + Math.min(inside.length, 99);
    if (inside.length && score > best.score) best = { from, score };
    if (from + EXCERPT_WORDS >= words.length) break;
  }
  if (!best.score) return '';
  const to = best.from + EXCERPT_WORDS;
  return `${best.from > 0 ? '… ' : ''}${words.slice(best.from, to).join(' ')}${to < words.length ? ' …' : ''}`;
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

/** One page in the results: its title, address, what it is and a passage. */
function resultMarkdown(page: SearchPage, terms: string[]): string {
  const description = oneLine(page.description);
  const passage = bestPassage(page.text ?? '', terms);
  return [
    `## ${oneLine(page.title)}`,
    [
      `URL: ${page.url}`,
      page.markdown && `Markdown: ${page.markdown}`,
      `Kind: ${page.kind}`,
      page.updated && `Updated: ${page.updated}`,
    ]
      .filter(Boolean)
      .join('\n'),
    // Many a text opens with its description: said once is enough.
    !passage.includes(description) && description,
    passage && `> ${passage}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}

/**
 * The whole answer. It never repeats the query: whoever made the link an
 * agent follows would be writing words onto levuche.com.
 */
export function searchResultsMarkdown(
  index: SearchIndex,
  query: string,
  siteUrl: string
): string {
  const found = searchPages(index, query);
  const terms = queryTerms(query);
  const host = new URL(siteUrl).host;
  const count = found.length === 1 ? '1 page' : `${found.length || 'No'} pages`;
  return `${[
    AGENT_SEARCH_HEADING,
    found.length
      ? `${count} on ${host}, best match first.`
      : `${count} on ${host} match. Try fewer or other words, or read the map of the site at ${siteUrl}/llms.txt.`,
    ...found.map((page) => resultMarkdown(page, terms)),
  ].join('\n\n')}\n`;
}

/** What a search with nothing to look for gets, with a 400. */
export function emptySearchMarkdown(siteUrl: string): string {
  return [
    '# Nothing to search for',
    '',
    `Add what you’re looking for as q, such as ${siteUrl}${AGENT_SEARCH_PATH}?q=own+domain. The map of the site is at ${siteUrl}/llms.txt.`,
    '',
  ].join('\n');
}
