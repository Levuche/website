import { EXAMPLES, examplePath } from './examples';
import { isLinkSection, isPlayerSection } from './link-sections';

/*
 * How a section gets onto a page and where it's used, for its
 * /components/<id> page (#206). Generated, never written in Buildbase.
 */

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

/**
 * Where a section's example pages are said to use it: every one, some, or
 * none, when nothing is said about how many (website#444).
 */
export function exampleUse(id: string): 'all' | 'some' | 'none' {
  const { length } = examplesUsing(id);
  if (length === 0) return 'none';
  return length === EXAMPLE_COUNT ? 'all' : 'some';
}

/** The sections that send visitors' answers to the page's owner. */
const ANSWER_SECTIONS = ['contact-form', 'form-section', 'newsletter-band'];
/** The ones with the box only bots fill (SpamTrap in @levuche/ui). */
const SPAM_TRAP_SECTIONS = ['contact-form', 'form-section'];

/**
 * Where a form's answers go and what keeps spam out, in plain sentences
 * (website#443), or null for a section that collects nothing. The same as
 * the Answers guide and the section's help say.
 */
export function answersNote(id: string): string[] | null {
  if (!ANSWER_SECTIONS.includes(id)) return null;
  return [
    'What visitors send lands on your page’s Answers tab in Levuche, and the page’s owner and admins also get it by email.',
    ...(SPAM_TRAP_SECTIONS.includes(id)
      ? [
          'To keep spam out, a hidden box that only bots fill in catches automated messages, and a page takes only a few sends a minute from one visitor.',
        ]
      : []),
  ];
}
