/*
 * Fitting titles and descriptions to what search results show: about 60
 * characters of title and 160 of description (website#339, #508, #519,
 * #520). Plain functions only, so the unit tests can load this file.
 */

/** How long a whole title may be, " | Levuche" included. */
export const TITLE_LIMIT = 60;

/** How long a description may be before search cuts it. */
export const DESCRIPTION_LIMIT = 160;

/** A description for a meta tag: whole words, at most `max` characters. */
export function trimDescription(text: string, max = DESCRIPTION_LIMIT): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.]$/, '')}…`;
}

/**
 * Whole sentences, in order, for as long as they fit in `max` characters:
 * a description that never stops mid-sentence (website#339). The first is
 * cut to whole words only when it alone is too long.
 */
export function fitSentences(sentences: string[], max = 155): string {
  const [first = '', ...rest] = sentences;
  let text = trimDescription(first, max);
  // A first sentence that had to be cut ends there.
  if (text !== first) return text;
  for (const next of rest) {
    if (`${text} ${next}`.length > max) break;
    text = `${text} ${next}`;
  }
  return text;
}

/**
 * A description that search shows whole: unchanged when it fits, else its
 * first sentences that fit in 155 characters (website#520). Docs guides
 * use their opening paragraph, which often runs to 200 or more.
 */
export function fitDescription(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= DESCRIPTION_LIMIT) return clean;
  return fitSentences(clean.split(/(?<=[.!?])\s+(?=\S)/));
}

/**
 * Whether a page's title keeps " | <site>" after it: only while the whole
 * title still fits in TITLE_LIMIT. A longer title drops the suffix, so
 * search shows the words that say what the page is (website#519).
 */
export function keepsSiteSuffix(title: string, siteName: string): boolean {
  return `${title} | ${siteName}`.length <= TITLE_LIMIT;
}
