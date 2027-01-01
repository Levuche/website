/*
 * What the link in bio checker looks for on a page (the route is
 * src/app/api/tools/page-check). Pure code: an address and the page's HTML
 * go in, ten answers come out, and nothing of the page itself. The tests use
 * saved pages, never a real site.
 */

/** Each question, in order: the field's id in the tool's form. */
export const PAGE_CHECKS = [
  'safe',
  'name',
  'about',
  'few',
  'clear',
  'price',
  'reach',
  'share',
  'phone',
  'pictures',
] as const;
export type PageCheck = (typeof PAGE_CHECKS)[number];
/** `unsure` when a page doesn't say from outside. */
export type CheckAnswer = 'yes' | 'no' | 'unsure';
export type CheckAnswers = Record<PageCheck, CheckAnswer>;

/**
 * The address to read, or null when it isn't a public page's: https, a
 * normal name, no port, no sign-in and no number address. Someone may leave
 * out the https.
 */
export function pageAddress(typed: string): URL | null {
  const text = typed.trim();
  if (!text || text.length > 500 || /\s/.test(text)) return null;
  const whole = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  let url: URL;
  try {
    url = new URL(whole);
  } catch {
    return null;
  }
  if (url.protocol === 'http:') {
    if (url.port) return null;
    url.protocol = 'https:';
  }
  if (url.protocol !== 'https:' || url.port || url.username || url.password)
    return null;
  // A name with a dot that ends in letters: never 127.0.0.1, [::1] or a
  // machine's own name.
  if (
    !/^(?=.{4,253}$)([a-z0-9-]{1,63}\.)+(xn--[a-z0-9-]+|[a-z]{2,63})$/.test(
      url.hostname
    )
  )
    return null;
  if (
    /\.(local|localhost|internal|lan|home|corp|test|invalid|onion|arpa)$/.test(
      url.hostname
    )
  )
    return null;
  // Levuche's own site and app share an account with the Worker that asks, so
  // they aren't a stranger's page to it. Pages people make are levuche.page.
  if (/(^|\.)levuche\.com$/.test(url.hostname)) return null;
  url.hash = '';
  return url;
}

const NAMED: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  euro: '€',
  pound: '£',
};
export const plain = (html: string) =>
  html
    .replace(/<[^<>]*>/g, ' ')
    .replace(/&(#x?[0-9a-f]{1,6}|[a-z]{2,8});/gi, (all, name: string) => {
      if (name[0] !== '#') return NAMED[name.toLowerCase()] ?? all;
      const code = /^#x/i.test(name)
        ? parseInt(name.slice(2), 16)
        : Number(name.slice(1));
      return code > 31 && code < 0x110000 ? String.fromCodePoint(code) : ' ';
    })
    .replace(/\s+/g, ' ')
    .trim();

/** One attribute of a tag, or null when it isn't there. */
export function attribute(tag: string, name: string): string | null {
  const found = new RegExp(
    `\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`,
    'i'
  ).exec(tag);
  return found ? plain(found[1] ?? found[2] ?? found[3] ?? '') : null;
}

/** A tag, what is in it, and where both are. */
type Piece = { tag: string; text: string; start: number; end: number };

/**
 * Each of these tags with what is in it. It goes through the page once: a
 * page of a thousand tags that never end must not take a thousand times as
 * long. One inside another of its kind counts with the outer one.
 */
export function pieces(html: string, name: string): Piece[] {
  const opens = new RegExp(`<(${name})(?=[\\s>/])[^<>]*>`, 'gi');
  const lower = html.toLowerCase();
  const never = new Set<string>();
  const found: Piece[] = [];
  for (let open = opens.exec(html); open; open = opens.exec(html)) {
    const kind = open[1].toLowerCase();
    if (never.has(kind)) continue;
    const from = open.index + open[0].length;
    const close = lower.indexOf(`</${kind}`, from);
    if (close < 0) {
      never.add(kind);
      continue;
    }
    const after = lower.indexOf('>', close);
    const end = after < 0 ? html.length : after + 1;
    found.push({
      tag: open[0],
      text: html.slice(from, close),
      start: open.index,
      end,
    });
    opens.lastIndex = end;
  }
  return found;
}

/** The page without these tags and what is in them. */
export function without(html: string, name: string): string {
  let kept = '';
  let from = 0;
  for (const { start, end } of pieces(html, name)) {
    kept += `${html.slice(from, start)} `;
    from = end;
  }
  return kept + html.slice(from);
}

function withoutNotes(html: string): string {
  let kept = '';
  let from = 0;
  for (;;) {
    const start = html.indexOf('<!--', from);
    const end = start < 0 ? -1 : html.indexOf('-->', start);
    if (end < 0) return kept + html.slice(from);
    kept += html.slice(from, start);
    from = end + 3;
  }
}

const NO_NAME =
  /^(home|homepage|index|untitled|page|website|link in bio|links?)$/i;
export const EMPTY_WORDS =
  /^(click here|here|click|link|links|read more|more|learn more|this)$/i;
const BARE = /^(https?:\/\/|www\.)\S+$/i;
export const PRICE =
  /(?:[$€£₹¥]|\b(?:rs\.?|inr|usd|eur|gbp|cad|aud))\s?\d|\d\s?(?:[€£₹]|(?:usd|eur|gbp|inr|kr|zł)\b)/i;
export const REACH =
  /\b(book|contact|message|e-?mail|call|whatsapp|write to|chat|get in touch|enquire|inquire)\b/i;

export const readable = (html: string) =>
  without(withoutNotes(html), 'script|style|noscript|template|svg');

/** What a page says of itself: its title, and each meta tag by name. */
export function headOf(html: string) {
  const page = readable(html);
  const metas = [...page.matchAll(/<meta\b[^<>]*>/gi)].map(([tag]) => tag);
  const meta = (name: string) => {
    const tag = metas.find(
      (one) =>
        (
          attribute(one, 'property') ??
          attribute(one, 'name') ??
          ''
        ).toLowerCase() === name
    );
    return tag ? (attribute(tag, 'content') ?? '') : '';
  };
  return { title: plain(pieces(page, 'title')[0]?.text ?? ''), meta };
}

export function checkPage(html: string): CheckAnswers {
  const page = readable(html);
  const { title, meta } = headOf(html);
  const body = without(page, 'head|title');
  const said = plain(body);
  const first = pieces(body, 'h1')[0];
  const heading = plain(first?.text ?? '');
  const main = without(body, 'nav|footer');
  const links = pieces(main, 'a')
    .map(({ tag, text }) => ({
      href: attribute(tag, 'href') ?? '',
      label: attribute(tag, 'aria-label') || plain(text),
    }))
    .filter(({ href }) => href && !href.startsWith('#'));

  const answer = (yes: boolean): CheckAnswer => (yes ? 'yes' : 'no');
  const about = meta('description') || meta('og:description');
  const share = answer(Boolean(meta('og:image')) && Boolean(about));
  const phone = answer(/width\s*=\s*device-width/i.test(meta('viewport')));
  const named = (words: string) => words.length > 1 && !NO_NAME.test(words);
  const name = answer(named(heading) || named(title));

  // Drawn by a script: from outside there is nothing to read but its head.
  if (said.length < 80 && links.length < 2)
    return {
      safe: 'yes',
      name: name === 'yes' ? 'yes' : 'unsure',
      about: 'unsure',
      few: 'unsure',
      clear: 'unsure',
      price: 'unsure',
      reach: 'unsure',
      share,
      phone,
      pictures: 'unsure',
    };

  const after = first ? plain(body.slice(first.end, first.end + 4000)) : '';
  const groups = pieces(main, 'h2|h3').length;
  const pictures = [...body.matchAll(/<img\b[^<>]*>/gi)]
    .map(([tag]) => attribute(tag, 'alt'))
    // An empty one says that the picture is only there to look nice.
    .filter((alt) => alt !== '');
  const described = pictures.filter((alt) => alt && alt.length > 2).length;
  const words = links.filter(({ label }) => label);

  return {
    safe: 'yes',
    name,
    // A line of its own under the name, or at least one for search.
    about: answer(
      pieces(main, 'p').some(({ text }) => plain(text).length >= 15) ||
        (after.length >= 15 && about.length >= 20)
    ),
    few: answer(
      links.length <= 8 || (groups >= 2 && links.length / groups <= 8)
    ),
    clear: answer(
      !words.some(({ label }) => EMPTY_WORDS.test(label) || BARE.test(label))
    ),
    price: answer(PRICE.test(said)),
    reach: answer(
      links.some(
        ({ href, label }) =>
          /^(mailto|tel|sms):/i.test(href) ||
          /^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href) ||
          REACH.test(label)
      ) || /<(input|textarea)\b/i.test(main)
    ),
    share,
    phone,
    pictures: answer(!pictures.length || described / pictures.length >= 0.8),
  };
}
