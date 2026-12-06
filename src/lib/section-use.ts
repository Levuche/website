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

/**
 * How a section gets onto a page, in plain sentences, for its Markdown twin
 * and /components.json. SectionUse (src/components/gallery/section-use.tsx)
 * says the same with bold words and links: keep the two in step.
 */
export function howToAdd(id: string, name: string): string[] {
  return isLinkSection(id)
    ? [
        `Paste its link anywhere in the Levuche editor, or under Add a section, and the ${name} section is added for you. It isn’t in the list of sections to pick from.`,
        'On your live page it shows its cover and a link out. What the other site shows inside a page (a player, a calendar or a booking form) appears in the editor only, because live pages run no scripts and load nothing from another site until a visitor chooses to go there.',
      ]
    : [
        `In the Levuche editor, choose Add a section, then pick ${name}. It goes at the end of your page and opens, ready to fill in.`,
      ];
}
