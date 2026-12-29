/*
 * The home page's "Know what happens" cards. Their words are the records of
 * the Buildbase collection `home-news`; each has a drawing here in code. The
 * whole part is left out while an environment has no records, so what the
 * live app doesn't do yet is never promised there (docs/BUILDBASE.md).
 */

/** The drawings there are (src/components/home/news.tsx). */
export const NEWS_KINDS = ['team', 'apps', 'week'] as const;
export type NewsKind = (typeof NEWS_KINDS)[number];

export interface NewsCard {
  kind: NewsKind;
  title: string;
  body: string;
  /** A page of this site to read more, and the words of its link. */
  more: { href: string; label: string } | null;
}

const text = (value: unknown) =>
  typeof value === 'string' ? value.trim() : '';

/** The cards to draw: known ones with their words, each kind once. */
export function newsCards(
  records: readonly Record<string, unknown>[]
): NewsCard[] {
  const seen = new Set<string>();
  return records.flatMap((record) => {
    const kind = NEWS_KINDS.find((one) => one === text(record.kind));
    const title = text(record.title);
    const body = text(record.body);
    if (!kind || !title || !body || seen.has(kind)) return [];
    seen.add(kind);
    const href = text(record.link);
    const label = text(record.link_text);
    return [
      {
        kind,
        title,
        body,
        more: /^\/(?![/\\])/.test(href) && label ? { href, label } : null,
      },
    ];
  });
}
