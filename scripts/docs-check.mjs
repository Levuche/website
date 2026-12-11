#!/usr/bin/env node
/**
 * The docs health check (#213). Help docs live in Buildbase, not in git, so
 * nothing in CI sees them drift; this reads them and reports:
 *
 * - error: a **bold** name in a section's doc (one whose front matter has
 *   `components:`) that isn't a section's name, one of its settings or
 *   choices, a look setting or one of a few editor words; a link to a page
 *   on this site that answers 404; a picture with no alt text; a section
 *   the site offers that no doc covers.
 * - warning: a `reviewed:` date more than six months old.
 *
 *   node scripts/docs-check.mjs                      against levuche.com
 *   node scripts/docs-check.mjs --site <base URL>    against another copy
 *   node scripts/docs-check.mjs --stand-in <file>    docs from a JSON file
 *                                                    (e2e/stand-in/docs.json)
 *
 * Docs come from Buildbase with BUILDBASE_API_TOKEN (`<orgId>:<secret>`,
 * the environment's one org key) unless --stand-in is given. The section list
 * comes from the site's /components.json, and links are checked against
 * the same site. Exits 1 on an error, 0 otherwise; warnings never fail it.
 * The scheduled workflow is .github/workflows/docs-check.yml.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { docMeta, readFrontMatter } from '../src/lib/front-matter.ts';

/** How old a `reviewed:` date may be before it is a warning, in months. */
export const REVIEW_MONTHS = 6;

/**
 * Words a section's doc may set in bold besides the section's own labels:
 * the editor's buttons a doc tells people to press. Keep it short; a new
 * one goes here only when the editor really shows it.
 */
export const EDITOR_WORDS = [
  'Add a section',
  'Paste a link',
  'Copy link',
  'Done',
  'Publish',
  'Settings',
  'Look',
];

const SITE_HOSTS = ['levuche.com', 'www.levuche.com'];

/** Each **bold** run in the text, outside code, as written. */
export function boldNames(markdown) {
  const text = withoutCode(markdown);
  return [...text.matchAll(/\*\*([^*\n]+?)\*\*/g)].map((match) =>
    match[1].trim()
  );
}

/** The text with fenced and inline code taken out. */
function withoutCode(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
}

/** A name to compare: lower case, curly quotes straight, spaces single. */
const key = (value) =>
  String(value)
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/** A setting's choices: `choices` when given, else the labels in `values`. */
function choicesOf(row) {
  if (Array.isArray(row.choices)) return row.choices;
  const values = typeof row.values === 'string' ? row.values : '';
  if (!/^(One|Any) of:/.test(values)) return [];
  return [...values.matchAll(/\(([^()]+)\)/g)].map((match) => match[1]);
}

/**
 * Every name a section's doc may bold, from /components.json: each
 * section's name, its settings' labels and choices, the look's, and the
 * editor words.
 */
export function allowedNames(catalog) {
  const rows = [
    ...(catalog.look?.settings ?? []),
    ...(catalog.sections ?? []).flatMap((section) => section.settings ?? []),
  ];
  return new Set(
    [
      ...(catalog.sections ?? []).map((section) => section.name),
      ...rows.flatMap((row) => [row.label, ...choicesOf(row)]),
      ...EDITOR_WORDS,
    ]
      .filter(Boolean)
      .map(key)
  );
}

/** Bold names in a section's doc that the editor doesn't show. */
export function unknownBold(markdown, allowed) {
  return [...new Set(boldNames(markdown))].filter(
    (name) => !allowed.has(key(name))
  );
}

/** Pictures with no alt text: `![](…)` or alt of spaces only. */
export function picturesWithoutAlt(markdown) {
  return [...withoutCode(markdown).matchAll(/!\[\s*\]\(([^)\s]*)/g)].map(
    (match) => match[1]
  );
}

/**
 * Links to pages on this site: `/path` or a levuche.com address, as paths
 * without their #fragment, each once.
 */
export function siteLinks(markdown) {
  const out = new Set();
  for (const match of withoutCode(markdown).matchAll(
    /(?<!!)\[[^\]]*\]\(([^)\s]+)/g
  )) {
    const href = match[1];
    let path = null;
    if (href.startsWith('/') && !href.startsWith('//')) path = href;
    else {
      try {
        const url = new URL(href);
        if (url.protocol === 'https:' && SITE_HOSTS.includes(url.hostname))
          path = `${url.pathname}${url.search}`;
      } catch {
        // Not an address: a relative link or a typo, left to the reader.
      }
    }
    if (path) out.add(path.split('#')[0] || '/');
  }
  return [...out];
}

/** Whole months from one day to another, both `YYYY-MM-DD`. */
export function monthsBetween(from, to) {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  return (ty - fy) * 12 + (tm - fm) - (td < fd ? 1 : 0);
}

/** Sections the site offers that no doc's `components:` covers. */
export function sectionsWithoutDoc(catalog, docs) {
  const covered = new Set(docs.flatMap((doc) => doc.meta.components));
  return (catalog.sections ?? [])
    .map((section) => section.type)
    .filter((type) => !covered.has(type));
}

/**
 * Checks docs that are already read: `{ title, path, content }` each.
 * `linkStatus(path)` answers a site path's HTTP status. Returns the errors
 * and warnings as lines.
 */
export async function checkDocs({ docs, catalog, linkStatus, today }) {
  const errors = [];
  const warnings = [];
  const allowed = allowedNames(catalog);
  const read = docs.map((doc) => {
    const { fields, body } = readFrontMatter(doc.content);
    return { ...doc, body, meta: docMeta(fields) };
  });
  const links = new Map();
  for (const doc of read) {
    const where = `/docs/${doc.path}`;
    if (doc.meta.components.length) {
      for (const name of unknownBold(doc.body, allowed))
        errors.push(
          `${where}: **${name}** isn't a section, setting or choice name in the editor`
        );
    }
    for (const src of picturesWithoutAlt(doc.body))
      errors.push(
        `${where}: the picture ${src || '(no address)'} has no alt text`
      );
    for (const path of siteLinks(doc.body)) {
      if (!links.has(path)) links.set(path, []);
      links.get(path).push(where);
    }
    if (
      doc.meta.reviewed &&
      monthsBetween(doc.meta.reviewed, today) >= REVIEW_MONTHS
    )
      warnings.push(
        `${where}: last reviewed ${doc.meta.reviewed}, over ${REVIEW_MONTHS} months ago`
      );
  }
  for (const [path, from] of links) {
    const status = await linkStatus(path);
    if (status === 404)
      errors.push(`${path} answers 404, linked from ${from.join(', ')}`);
  }
  for (const type of sectionsWithoutDoc(catalog, read))
    errors.push(
      `/components/${type}: no doc covers it (add it to a doc's components: line)`
    );
  return { errors, warnings };
}

/* ------------------------------------------------------------------ */
/* Reading the docs                                                    */
/* ------------------------------------------------------------------ */

/** A doc's path under /docs: its folder's path, then its slug. */
function docPath(item, folders) {
  const folder =
    item.folder && typeof item.folder === 'object'
      ? item.folder
      : folders.get(item.folder);
  const folderPath = folder
    ? (folder.url ?? '').replace(/^\/?docs\//, '').replace(/\/+$/, '') ||
      [folder.path, folder.slug].filter(Boolean).join('/')
    : '';
  return [folderPath, item.slug].filter(Boolean).join('/');
}

const isLegal = (item, folders) => {
  const folder =
    item.folder && typeof item.folder === 'object'
      ? item.folder
      : folders.get(item.folder);
  return folder?.slug === 'legal';
};

/** Published help docs from a stand-in file shaped like e2e/stand-in. */
export function docsFromStandIn(json) {
  const folders = new Map((json.folders ?? []).map((f) => [f._id, f]));
  return (json.posts ?? [])
    .filter((item) => item.published === true && item.archived !== true)
    .filter((item) => !isLegal(item, folders))
    .map((item) => ({
      title: item.title,
      path: docPath(item, folders),
      content: item.content ?? '',
    }));
}

/**
 * The docs' folder tree, or none when Buildbase can't give it. Each listed
 * doc already carries its folder (name, slug and url), so the paths come
 * out the same without the tree; it only helps a doc that names its folder
 * by id. Buildbase's folder tree route answered 500 in December 2026, and
 * the check shouldn't fail on that.
 */
export async function folderTree(load, log = console.warn) {
  try {
    const tree = await load();
    return Array.isArray(tree) ? tree : [];
  } catch (error) {
    log(
      `note  Buildbase's docs folder tree didn't load (${
        error instanceof Error ? error.message : String(error)
      }), so each doc's own folder is used.`
    );
    return [];
  }
}

async function docsFromBuildbase() {
  const token = process.env.BUILDBASE_API_TOKEN?.trim() ?? '';
  if (!token.includes(':')) {
    throw new Error(
      "Set BUILDBASE_API_TOKEN to the environment's Buildbase API key (<orgId>:<secret>), or pass --stand-in <file>."
    );
  }
  const { createServerClient } = await import('@buildbase/sdk/server');
  const client = createServerClient({
    serverUrl:
      process.env.BUILDBASE_SERVER_URL?.trim() ||
      'https://api.console.buildbase.app',
    apiToken: token,
    source: 'levuche-docs-check',
  });
  const [page, tree] = await Promise.all([
    client.docs.list({ limit: 100, sort: { title: 1 } }),
    folderTree(() => client.docs.tree()),
  ]);
  // The tree's folders, flat, so a doc that names its folder by id still
  // gets its path (src/lib/content.ts reads the same two lists).
  const folders = [];
  const walk = (nodes) => {
    for (const node of Array.isArray(nodes) ? nodes : []) {
      if (!node || typeof node !== 'object') continue;
      folders.push(node);
      walk([
        ...(node.subfolders ?? []),
        ...(node.children ?? []),
        ...(node.subFolders ?? []),
      ]);
    }
  };
  walk(tree);
  return docsFromStandIn({ folders, posts: page?.docs ?? [] });
}

function argValue(args, name) {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : undefined;
}

async function main(args) {
  const site = (argValue(args, '--site') ?? 'https://levuche.com').replace(
    /\/+$/,
    ''
  );
  const standIn = argValue(args, '--stand-in');
  const docs = standIn
    ? docsFromStandIn(JSON.parse(readFileSync(resolve(standIn), 'utf8')))
    : await docsFromBuildbase();
  const res = await fetch(`${site}/components.json`);
  if (!res.ok)
    throw new Error(`${site}/components.json answered ${res.status}`);
  const catalog = await res.json();
  const linkStatus = async (path) => {
    try {
      const answer = await fetch(`${site}${path}`, {
        method: 'HEAD',
        redirect: 'follow',
        headers: { 'user-agent': 'levuche-docs-check' },
      });
      return answer.status;
    } catch {
      return 0;
    }
  };
  const { errors, warnings } = await checkDocs({
    docs,
    catalog,
    linkStatus,
    today: new Date().toISOString().slice(0, 10),
  });
  console.log(`Checked ${docs.length} docs against ${site}.`);
  for (const line of warnings) console.log(`warn  ${line}`);
  for (const line of errors) console.log(`ERROR ${line}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const { appendFileSync } = await import('node:fs');
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      [
        `### Docs check: ${errors.length} errors, ${warnings.length} warnings`,
        '',
        ...errors.map((line) => `- Error: ${line}`),
        ...warnings.map((line) => `- Warning: ${line}`),
        '',
      ].join('\n')
    );
  }
  return errors.length ? 1 : 0;
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  );
}
