/**
 * The front matter block at the very top of a Buildbase doc's Markdown:
 *
 *     ---
 *     order: 2
 *     kind: how-to
 *     reviewed: 2026-12-06
 *     ---
 *
 *     The text of the page...
 *
 * Buildbase docs have no fields of their own for these, so they travel with
 * the text. The block is always taken off before the text is drawn, counted
 * or searched. Legal docs keep `version` and `effective` here
 * (`legal-doc.ts`); help docs keep the lines in docs/DOCS.md (#204).
 *
 * Keep this file free of `@/` imports and Node-only APIs: it runs in the
 * Worker, and the e2e specs may import it.
 */

export interface FrontMatter {
  /** Each `name: value` line, names in lower case, quotes taken off. */
  fields: Map<string, string>;
  /** The Markdown without the block. */
  body: string;
}

const BLOCK =
  /^﻿?[ \t]*---[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*---[ \t]*(?:\r?\n|$)/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function unquote(value: string): string {
  const trimmed = value.trim();
  const quoted = /^(["'])(.*)\1$/.exec(trimmed);
  return quoted ? quoted[2].trim() : trimmed;
}

/** Splits Markdown into its front matter and body; no block, no fields. */
export function readFrontMatter(
  markdown: string | null | undefined
): FrontMatter {
  const source = markdown ?? '';
  const match = BLOCK.exec(source);
  const fields = new Map<string, string>();
  if (!match) return { fields, body: source };
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^\s*([A-Za-z_-]+)\s*:\s*(.*)$/.exec(line);
    if (pair) fields.set(pair[1].toLowerCase(), unquote(pair[2]));
  }
  return { fields, body: source.slice(match[0].length) };
}

/** The Markdown without its front matter block. */
export function withoutFrontMatter(markdown: string | null | undefined) {
  return readFrontMatter(markdown).body;
}

export function isRealDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export type DocKind = 'tutorial' | 'how-to' | 'reference' | 'explanation';
const KINDS: DocKind[] = ['tutorial', 'how-to', 'reference', 'explanation'];

/** A help doc's front matter lines (docs/DOCS.md), each null when unusable. */
export interface DocMeta {
  /** Its place in its folder: 1, 2, 3 … */
  order: number | null;
  kind: DocKind | null;
  /** `YYYY-MM-DD`: when every fact was last checked. */
  reviewed: string | null;
  owner: string | null;
  /** Section ids it covers, as in /components/<id>. */
  components: string[];
  /** The app `main` commit it was checked against. */
  appVersion: string | null;
}

/** `[links, video]`, `links, video` or `links` as a list of ids. */
function listOf(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map(unquote)
    .filter((id) => /^[a-z0-9][a-z0-9-]{0,63}$/.test(id));
}

export function docMeta(fields: Map<string, string>): DocMeta {
  const order = Number(fields.get('order'));
  const kind = (fields.get('kind') ?? '').toLowerCase() as DocKind;
  const reviewed = fields.get('reviewed') ?? '';
  const text = (name: string) => {
    const value = (fields.get(name) ?? '').trim();
    return value && value.length <= 64 ? value : null;
  };
  return {
    order:
      fields.has('order') && Number.isFinite(order) && order >= 0
        ? order
        : null,
    kind: KINDS.includes(kind) ? kind : null,
    reviewed: isRealDate(reviewed) ? reviewed : null,
    owner: text('owner'),
    components: listOf(fields.get('components')),
    appVersion: text('appversion'),
  };
}

/** Docs in their folder's order: by `order` (none last), then title. */
export function byOrder<T extends { order: number | null; title: string }>(
  a: T,
  b: T
): number {
  if (a.order !== b.order) {
    if (a.order === null) return 1;
    if (b.order === null) return -1;
    return a.order - b.order;
  }
  return a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
}
