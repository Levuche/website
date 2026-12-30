/**
 * A help guide's description is its first paragraph (the app's help files
 * keep it in both), so the page showed the same words twice: once as the
 * lead under the title and again at the top of the body (website#526).
 */

/**
 * Words only: no Markdown links' addresses, emphasis, HTML or spacing, and
 * straight quotes, since the description comes with curly ones and the body
 * with straight ones.
 */
function words(text: string): string {
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]+/g, '')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * The Markdown without its first paragraph when that paragraph says the
 * same as `description`. Anything else (a heading, a list or a different
 * opening) is left as it is.
 */
export function withoutRepeatedLead(
  markdown: string,
  description: string | undefined
): string {
  const lead = words(description ?? '');
  if (!lead) return markdown;
  const match = /^\s*((?:[^\n]+\n?)+?)(?:\n\s*\n|\s*$)/.exec(markdown);
  if (!match) return markdown;
  const first = match[1];
  // Only a plain paragraph: not a heading, list, quote, table, code or HTML.
  if (/^\s{0,3}([#>|<`-]|[*+]\s|\d+[.)]\s)/.test(first)) return markdown;
  if (words(first) !== lead) return markdown;
  return markdown.slice(match[0].length).replace(/^\s+/, '');
}
