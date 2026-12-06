import { EXAMPLES, examplePath } from './examples';

/*
 * How a section gets onto a page and where it's used, for its
 * /components/<id> page (#206). Generated, never written in Buildbase.
 */

/**
 * The sections only a pasted link adds: the app's LINK_BLOCKS
 * (Levuche/app src/lib/blocks.ts). Keep the two lists the same. Live pages
 * run no scripts and load nothing from another site, so each of these shows
 * a cover and a link out there; what the other site shows inside the page
 * (a player, a calendar, a booking form) is in the editor only.
 */
export const LINK_SECTIONS = [
  'youtube-video',
  'spotify-embed',
  'soundcloud-embed',
  'apple-music-embed',
  'deezer-embed',
  'tiktok-video',
  'instagram-post',
  'link-embed',
  'calendar-embed',
  'ticket-embed',
  'booking-embed',
] as const;

export const isLinkSection = (id: string) =>
  (LINK_SECTIONS as readonly string[]).includes(id);

/** An example page that uses a section: its name and address. */
export interface ExampleUse {
  name: string;
  href: string;
}

/** The example pages with at least one of this section, in catalog order. */
export function examplesUsing(id: string): ExampleUse[] {
  return EXAMPLES.filter((example) =>
    example.blocks.some((block) => block.type === id)
  ).map((example) => ({ name: example.name, href: examplePath(example) }));
}

/** How many example pages there are in all. */
export const EXAMPLE_COUNT = EXAMPLES.length;
