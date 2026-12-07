/*
 * The line above search results that says how many were found (#207).
 * Keep this file free of `@/` imports, so `node --test` runs it
 * (found-line.test.ts).
 */

export type SearchKind = 'section' | 'doc' | 'post';

const NOUNS: Record<SearchKind, [one: string, many: string]> = {
  section: ['section', 'sections'],
  doc: ['page', 'pages'],
  post: ['post', 'posts'],
};

/**
 * "3 sections, 22 pages and 1 post found.", naming only the kinds found, or
 * "0 posts found." with `none`'s noun when there are none.
 */
export function foundLine(
  counts: Record<SearchKind, number>,
  none: SearchKind
): string {
  const parts = (['section', 'doc', 'post'] as const)
    .filter((kind) => counts[kind] > 0)
    .map(
      (kind) => `${counts[kind]} ${NOUNS[kind][counts[kind] === 1 ? 0 : 1]}`
    );
  if (parts.length === 0) return `0 ${NOUNS[none][1]} found.`;
  const list =
    parts.length > 1
      ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
      : parts[0];
  return `${list} found.`;
}
