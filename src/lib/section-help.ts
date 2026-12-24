/*
 * A section's written help (#211): one Buildbase doc per section, in the
 * docs folder `components`, with the section id as its slug. It's read live
 * at /docs/components/<id>, so an edit in Buildbase shows at once, and the
 * section's own page (/components/<id>, built ahead) links to it. Plain
 * functions only, so the unit tests can load this file.
 */

/** The docs folder that holds the section help. */
export const SECTION_HELP_FOLDER = 'components';

/**
 * Where a section's help link goes while its doc isn't published yet
 * (website#505): the general guide to adding and setting up sections, in
 * place of a 404.
 */
export const SECTION_HELP_FALLBACK = '/docs/guides/editing';

/** Where a section's help is read: /docs/components/<id>. */
export function sectionHelpPath(id: string): string {
  return `/docs/${SECTION_HELP_FOLDER}/${id}`;
}

/** What the folder's own page is about, its Markdown twin's title too. */
export const SECTION_HELP_WORDS = {
  title: 'How to set up every section of your page',
  intro:
    'Each section you can put on your Levuche page, grouped by what it’s for. Open one for how to add it, its settings and fixes for common problems.',
  about: [] as string[],
};

/**
 * A section help doc's title for search. Buildbase's own SEO title wins
 * only when it says more than the section's name or the doc's title: most
 * just say "Map", which tells a searcher nothing (website#340).
 */
export function sectionHelpTitle(
  seoTitle: string | undefined,
  section: string,
  docTitle: string
): string {
  const own = (seoTitle ?? '').trim();
  const bare = [section, docTitle].some(
    (name) => name.trim().toLowerCase() === own.toLowerCase()
  );
  return own && !bare
    ? own
    : `How to add the ${section} section to your link in bio`;
}

/**
 * Whether a section help doc's SEO description is the one sentence every
 * section shares ("Ways to set up Map, how it looks on phones and
 * computers…"), which gives way to one about the section (website#340).
 */
export function isSharedHelpDescription(description: string): boolean {
  return /^Ways to set up .+ on phones and computers, fixes for common problems/.test(
    description.trim()
  );
}

/**
 * The section id a docs path is the help for (`components/<id>` gives
 * `<id>`), or null for any other path. The caller checks that the section
 * exists.
 */
export function helpSectionId(path: string): string | null {
  const parts = path.split('/').filter(Boolean);
  return parts.length === 2 &&
    parts[0] === SECTION_HELP_FOLDER &&
    /^[a-z0-9-]+$/.test(parts[1]!)
    ? parts[1]!
    : null;
}
