import { cache } from 'react';
import { CONTENT, getCollectionRecords, getRichContent } from '@/lib/content';
import { orderShowcases, toShowcase, type Showcase } from '@/lib/showcase-data';
import { isIndexable } from '@/lib/site';
import { readStandIn, standInOn } from '@/lib/stand-in';

/**
 * The showcases (/showcases) from the Buildbase collection `showcases`
 * (fields and rules: src/lib/showcase-data.ts, docs/BUILDBASE.md).
 *
 * Only `status: published` entries are listed or opened, except in a
 * preview: `?preview=<key>` on any page of the section, where the key is
 * the Worker secret `SHOWCASE_PREVIEW_KEY`. On a host that isn't indexed
 * (dev.levuche.com, preview links, a local run) `?preview=1` works too, so
 * drafts can be read there before anyone sets a key. A preview is never
 * cached and sends noindex.
 */

/** Whether this request may see drafts. */
export function previewOn(preview: string | string[] | undefined): boolean {
  const asked = Array.isArray(preview) ? preview[0] : preview;
  if (!asked) return false;
  const key = process.env.SHOWCASE_PREVIEW_KEY?.trim() ?? '';
  if (key && asked === key) return true;
  return (!isIndexable || standInOn()) && asked === '1';
}

type RawRecord = {
  id: string;
  createdAt: string;
  data: Record<string, unknown>;
};

/** Every entry in the collection (drafts too), read once per request. */
const allShowcases = cache(async (): Promise<Showcase[]> => {
  let records: RawRecord[] | null = null;
  if (standInOn()) {
    const text = await readStandIn('showcases.json');
    records = text
      ? (JSON.parse(text) as { records: RawRecord[] }).records
      : [];
  } else {
    records = await getCollectionRecords(CONTENT.collections.showcases);
  }
  return orderShowcases(
    (records ?? []).flatMap((record) => {
      const item = toShowcase(record.data, record);
      return item ? [item] : [];
    })
  );
});

/** The entries a visitor may see: published ones, or all in a preview. */
export async function getShowcases(drafts = false): Promise<Showcase[]> {
  const all = await allShowcases();
  return drafts ? all : all.filter((item) => item.status === 'published');
}

export async function getShowcase(
  slug: string,
  drafts = false
): Promise<Showcase | null> {
  return (
    (await getShowcases(drafts)).find((item) => item.slug === slug) ?? null
  );
}

export interface ShowcasesIntro {
  title: string;
  /** One paragraph, MDX (usually plain text). */
  body: string;
}

export const DEFAULT_INTRO: ShowcasesIntro = {
  title: 'Showcases',
  body: 'Real Levuche pages we built with the Levuche MCP and an AI agent, each with the story of how we made it: the prompts, the settings and what we changed along the way.',
};

/**
 * The gallery's intro: the rich content `showcases-intro` (its title and
 * text), else the words above.
 */
export async function getShowcasesIntro(): Promise<ShowcasesIntro> {
  if (standInOn()) return DEFAULT_INTRO;
  const entry = await getRichContent(CONTENT.rich.showcasesIntro);
  const body = entry?.content?.trim();
  if (!entry || !body) return DEFAULT_INTRO;
  return { title: entry.title?.trim() || DEFAULT_INTRO.title, body };
}
