import {
  GALLERY,
  GALLERY_GROUPS,
  galleryInfo,
  type GalleryEntry,
} from '@/lib/gallery';
import { guideFor, goalTitle } from '@/lib/gallery-guide';

/*
 * What a section is found by, in one place (#207): the /components search in
 * the browser and the docs search on the server both read it, so they never
 * differ. A section is found when every word of the search is somewhere in
 * its name, id, group, summary, what it's good for, its tip, extra keywords
 * or goals.
 *
 * The section's written help (#206) is part of what it's found by: the tip
 * today; add any new written help to `sectionHaystack`, and both searches
 * find it.
 */

/** Everything a section can be found by, in lower case. */
export function sectionHaystack(entry: GalleryEntry): string {
  const guide = guideFor(entry.id);
  const group = GALLERY_GROUPS.find((item) => item.id === entry.group);
  return [
    entry.name,
    entry.title ?? '',
    entry.id.replace(/-/g, ' '),
    group?.title ?? '',
    galleryInfo(entry.id)?.summary ?? '',
    ...guide.goodFor,
    guide.tip,
    ...guide.keywords,
    ...guide.goals.map(goalTitle),
  ]
    .join(' ')
    .toLowerCase();
}

const HAYSTACK = new Map<string, string>(
  GALLERY.map((entry): [string, string] => [entry.id, sectionHaystack(entry)])
);

/** The words of a search, in lower case. */
export const sectionSearchWords = (query: string) =>
  query.toLowerCase().split(/\s+/).filter(Boolean);

/** True when every word (lower case) is in what the section is found by. */
export function sectionMatches(entry: GalleryEntry, words: string[]): boolean {
  const haystack = HAYSTACK.get(entry.id) ?? sectionHaystack(entry);
  return words.every((word) => haystack.includes(word));
}

/**
 * The sections every word (lower case) finds: those whose name has every word
 * first, then the rest, each in the gallery's order. None for no words.
 */
export function searchSections(words: string[]): GalleryEntry[] {
  if (words.length === 0) return [];
  const found = GALLERY.filter((entry) => sectionMatches(entry, words));
  const byName = (entry: GalleryEntry) => {
    const name =
      `${entry.name} ${entry.title ?? ''} ${entry.id.replace(/-/g, ' ')}`.toLowerCase();
    return words.every((word) => name.includes(word));
  };
  return [...found.filter(byName), ...found.filter((entry) => !byName(entry))];
}
