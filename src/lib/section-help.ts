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
