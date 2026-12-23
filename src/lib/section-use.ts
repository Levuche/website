import { EXAMPLES, examplePath } from './examples';

/*
 * How a section gets onto a page and where it's used, for its
 * /components/<id> page (#206). Generated, never written in Buildbase.
 */

/**
 * The players a pasted link adds: the app's PLAYER_BLOCKS (Levuche/app
 * src/lib/blocks.ts). A live page runs no scripts, and since @levuche/ui
 * 0.30.0 a player plays on the page itself (Levuche/app#1223): it shows its
 * cover with a play button, and the player loads from its own site only
 * once a visitor presses it.
 */
export const PLAYER_SECTIONS = [
  'youtube-video',
  'spotify-embed',
  'soundcloud-embed',
  'apple-music-embed',
  'deezer-embed',
  'amazon-music-embed',
  'tiktok-video',
  'instagram-post',
  'link-embed',
] as const;

/**
 * The sections only a pasted link adds: the app's LINK_BLOCKS. Keep the two
 * lists the same. Beyond the players, a calendar, tickets and a booking
 * page need a script or a frame, so on a live page each shows as a link
 * out; what the other site shows inside the page is in the editor only.
 */
export const LINK_SECTIONS = [
  ...PLAYER_SECTIONS,
  'calendar-embed',
  'ticket-embed',
  'booking-embed',
] as const;

export const isLinkSection = (id: string) =>
  (LINK_SECTIONS as readonly string[]).includes(id);

export const isPlayerSection = (id: string) =>
  (PLAYER_SECTIONS as readonly string[]).includes(id);

/**
 * What a section only a pasted link adds does on a live page, in plain
 * sentences. SectionUse says the same: keep the two in step.
 */
export const LIVE_PAGE_PLAYS =
  'On your live page it shows its cover with a play button, and plays right on your page once a visitor presses it. Nothing loads from the other site until then, and the visitor may need to press play once more in the player itself.';
export const LIVE_PAGE_LINKS_OUT =
  'On your live page it shows as a link out. What the other site shows inside a page (a calendar or a booking form) appears in the editor only, because live pages run no scripts and load nothing from another site until a visitor chooses to go there.';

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

/**
 * A few of the example pages that use a section, from as many categories
 * as there are: the first of each category in turn, then the second. The
 * catalog starts with food, so its first six were all food (website#335).
 */
export function variedExamples(id: string, count: number): ExampleUse[] {
  const byCategory = new Map<string, ExampleUse[]>();
  for (const example of examplesUsing(id)) {
    const category = example.href.split('/')[2] ?? '';
    byCategory.set(category, [...(byCategory.get(category) ?? []), example]);
  }
  const lists = [...byCategory.values()];
  const longest = Math.max(0, ...lists.map((list) => list.length));
  const picked: ExampleUse[] = [];
  for (let i = 0; i < longest && picked.length < count; i += 1) {
    picked.push(...lists.flatMap((list) => list[i] ?? []));
  }
  return picked.slice(0, count);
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
        isPlayerSection(id) ? LIVE_PAGE_PLAYS : LIVE_PAGE_LINKS_OUT,
      ]
    : [
        `In the Levuche editor, choose Add a section, then pick ${name}. It goes at the end of your page and opens, ready to fill in.`,
      ];
}
