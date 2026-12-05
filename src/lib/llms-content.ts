/**
 * The blog's and the docs' part of /llms.txt and the whole of
 * /llms-full.txt (llmstxt.org). The routes read the published posts with
 * getContentTree (src/lib/content.ts), which keeps only published,
 * non-archived entries and leaves out the legal folder, and pass them in
 * with the function that makes an address absolute.
 *
 * Type imports only, so the unit tests (src/lib/llms-content.test.ts) load
 * this file as it is.
 */
import type { ContentTree, EntryLink, FolderNode } from './content';

/** Makes a path on this site (`/blog/guides/x`) an absolute address. */
export type ToUrl = (path: string) => string;

/** One line of text: line breaks and runs of spaces made single spaces. */
function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

/** A title made safe inside a Markdown link's square brackets. */
function linkText(value: string): string {
  return oneLine(value).replace(/([[\]\\])/g, '\\$1');
}

/** `- [Title](url): description`, or without the colon when it has none. */
function entryLine(entry: EntryLink, base: string, url: ToUrl): string {
  const description = oneLine(entry.description);
  const link = `- [${linkText(entry.title)}](${url(`${base}/${entry.path}`)})`;
  return description ? `${link}: ${description}` : link;
}

/**
 * A `## <title>` section listing every published entry: those outside a
 * folder first, then each folder that holds some, under its name (a
 * sub-folder as `Parent / Child`), in the tree's order. Empty when there
 * is nothing published, so the section is left out.
 */
export function entryListLlms(
  title: string,
  tree: ContentTree,
  base: '/blog' | '/docs',
  url: ToUrl
): string {
  if (!tree.all.length) return '';
  const groups: string[] = [];
  if (tree.entries.length)
    groups.push(tree.entries.map((e) => entryLine(e, base, url)).join('\n'));
  const walk = (list: FolderNode[], parents: string[]) => {
    for (const folder of list) {
      const names = [...parents, oneLine(folder.name)];
      if (folder.entries.length)
        groups.push(
          [
            `### ${names.join(' / ')}`,
            '',
            ...folder.entries.map((e) => entryLine(e, base, url)),
          ].join('\n')
        );
      walk(folder.folders, names);
    }
  };
  walk(tree.folders, []);
  return [`## ${title}`, '', groups.join('\n\n'), ''].join('\n');
}

/**
 * Markdown headings moved `by` levels down (`## A` becomes `#### A`), never
 * past `######`, so a post's own headings sit under its title. Lines inside
 * fenced code are left alone.
 */
export function nestHeadings(markdown: string, by: number): string {
  let fence: string | null = null;
  return markdown
    .split('\n')
    .map((line) => {
      const open = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
      if (open) {
        if (fence === null) fence = open[1][0];
        else if (open[1][0] === fence) fence = null;
        return line;
      }
      if (fence !== null) return line;
      return line.replace(/^(\s{0,3})(#{1,6})(?=\s|$)/, (_, indent, marks) => {
        const level = Math.min(6, marks.length + by);
        return `${indent}${'#'.repeat(level)}`;
      });
    })
    .join('\n');
}

/**
 * Links and pictures to a path on this site (`](/pricing)`) made absolute,
 * so they still work when the text is read away from the page.
 */
export function absoluteLinks(markdown: string, url: ToUrl): string {
  return markdown.replace(
    /\]\((\/(?!\/)[^)\s]*)/g,
    (_, path: string) => `](${url(path)}`
  );
}

/** A date as YYYY-MM-DD, or null when the value isn't a date. */
export function isoDay(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
}

/** One published post or docs page, as /llms-full.txt gives it in full. */
export interface FullEntry {
  title: string;
  /** Its absolute address. */
  url: string;
  /** When it was last updated (or published), as the API gives it. */
  updated: string | null;
  /** Its short answer: the In short box on a post. */
  description: string;
  /** Its Markdown, as its page renders it. */
  body: string;
}

/**
 * One entry in full: its title as a heading, its address, the day it was
 * updated, its description, then its body with its headings nested under
 * the title and its own links made absolute.
 */
export function fullEntryMarkdown(entry: FullEntry, url: ToUrl): string {
  const updated = isoDay(entry.updated);
  const description = entry.description.trim();
  const body = entry.body.trim();
  return [
    `### ${oneLine(entry.title)}`,
    '',
    `URL: ${entry.url}`,
    ...(updated ? [`Updated: ${updated}`] : []),
    ...(description ? ['', description] : []),
    ...(body ? ['', absoluteLinks(nestHeadings(body, 2), url)] : []),
  ].join('\n');
}

/**
 * /llms-full.txt: the intro /llms.txt opens with, a line on what follows,
 * then every published blog post and docs page in full. With nothing
 * published it is the intro and that line alone.
 */
export function llmsFullTxt({
  intro,
  blog,
  docs,
  url,
}: {
  intro: string;
  blog: FullEntry[];
  docs: FullEntry[];
  url: ToUrl;
}): string {
  const section = (title: string, entries: FullEntry[]) =>
    entries.length
      ? [
          `## ${title}`,
          '',
          entries
            .map((entry) => fullEntryMarkdown(entry, url))
            .join('\n\n---\n\n'),
          '',
        ]
      : [];
  return [
    intro,
    '',
    `Every published blog post and help doc on this site, in full, as Markdown. The short map of the site is at ${url('/llms.txt')}.`,
    '',
    ...section('Blog', blog),
    ...section('Help docs', docs),
  ].join('\n');
}
