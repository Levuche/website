#!/usr/bin/env node
/**
 * Tells the search engines that take IndexNow (indexnow.org) that pages on
 * levuche.com are new or changed, so they fetch them soon instead of at
 * their next visit. Google does not take IndexNow: asking it to index a page
 * stays a step in Search Console (docs/BLOG.md, "After publishing a post").
 *
 *   node scripts/submit-indexnow.mjs <address> [<address> ...]
 *   node scripts/submit-indexnow.mjs --since 2026-12-20
 *   node scripts/submit-indexnow.mjs --files changed.txt
 *
 * - Addresses: full https://levuche.com/... addresses. Anything else is
 *   left out with a warning; nothing is ever sent for another site.
 * - --since <date>: reads https://levuche.com/sitemap.xml and sends every
 *   entry whose date is on or after it. Posts, docs and showcases carry a
 *   date; the fixed pages don't, so they are never picked this way.
 * - --files <file>: a list of changed files, one per line (- reads it from
 *   the input). Sends the fixed pages whose own page file changed and that
 *   the sitemap lists. .github/workflows/indexnow.yml uses it after a
 *   production deploy.
 * - --dry-run with any of them: shows what would be sent and sends nothing.
 *
 * The key is public by design. It is the one file public/<key>.txt whose
 * only content is its own name, served at https://levuche.com/<key>.txt, and
 * it is how IndexNow knows the request comes from the site's owner. The blog
 * routine finds it by that same pattern, so don't rename or move it; to
 * change the key, replace the file.
 *
 * It prints the status code: 200 and 202 mean accepted. Any other answer,
 * a key file that isn't live yet and a network error are warnings, never a
 * failure: the exit code is 0. Only a wrong command line exits 2.
 */
import { appendFileSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HOST = 'levuche.com';
export const SITE = `https://${HOST}`;
export const ENDPOINT = 'https://api.indexnow.org/IndexNow';
/** IndexNow takes up to 10,000 addresses in one request. */
export const BATCH = 10000;

/** What IndexNow's status codes mean (indexnow.org/documentation). */
export const ANSWERS = {
  200: 'accepted',
  202: 'accepted, key check pending',
  400: 'bad request',
  403: 'key not valid (key file missing or different)',
  422: "addresses not on the key's host",
  429: 'too many requests, try later',
};

const KEY = /^[A-Za-z0-9-]{8,128}$/;
const PUBLIC_DIR = fileURLToPath(new URL('../public', import.meta.url));

/** The key: the file public/<key>.txt whose only content is <key>. */
export function findKey(dir = PUBLIC_DIR) {
  let names;
  try {
    names = readdirSync(dir).sort();
  } catch {
    return null;
  }
  for (const name of names) {
    if (!name.endsWith('.txt')) continue;
    const stem = name.slice(0, -'.txt'.length);
    if (!KEY.test(stem)) continue;
    if (readFileSync(resolve(dir, name), 'utf8').trim() === stem) return stem;
  }
  return null;
}

/**
 * Splits addresses into the ones on https://levuche.com (each once, in the
 * order given) and the ones that are refused.
 */
export function siteUrls(addresses) {
  const urls = [];
  const refused = [];
  for (const address of addresses) {
    let url;
    try {
      url = new URL(address);
    } catch {
      refused.push(address);
      continue;
    }
    const ours =
      url.protocol === 'https:' &&
      url.hostname === HOST &&
      !url.port &&
      !url.username &&
      !url.password;
    if (!ours) refused.push(address);
    else if (!urls.includes(url.href)) urls.push(url.href);
  }
  return { urls, refused };
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
function decode(text) {
  return text
    .trim()
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, name) => ENTITIES[name]);
}

/** The entries of a sitemap.xml: each address and its date, if it has one. */
export function parseSitemap(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].flatMap(([, entry]) => {
    const loc = entry.match(/<loc>([\s\S]*?)<\/loc>/)?.[1];
    if (!loc) return [];
    const lastmod = entry.match(/<lastmod>([\s\S]*?)<\/lastmod>/)?.[1];
    return [{ loc: decode(loc), lastmod: lastmod ? decode(lastmod) : null }];
  });
}

/** The addresses whose date is on or after `since` (a Date). */
export function changedSince(entries, since) {
  return entries
    .filter((entry) => {
      if (!entry.lastmod) return false;
      const time = Date.parse(entry.lastmod);
      return !Number.isNaN(time) && time >= since.getTime();
    })
    .map((entry) => entry.loc);
}

/**
 * The fixed pages whose own page file is in a list of changed files, as
 * paths: src/app/pricing/page.tsx gives /pricing. A route group, such as
 * (legal), is not part of the address. Pages with a [part] in their address
 * are templates for many pages, and shared code can touch any page, so
 * neither maps to an address.
 */
export function pagesForFiles(files) {
  const paths = [];
  for (const file of files) {
    const match = file
      .trim()
      .match(/^src\/app\/(?:(.+)\/)?page\.(?:tsx?|jsx?)$/);
    if (!match) continue;
    const parts = (match[1] ?? '')
      .split('/')
      .filter((part) => part && !/^\(.+\)$/.test(part));
    if (parts.some((part) => /[[\]@]/.test(part) || part.startsWith('_')))
      continue;
    const path = `/${parts.join('/')}`;
    if (!paths.includes(path)) paths.push(path);
  }
  return paths;
}

/** The request IndexNow expects for these addresses. */
export function payload(key, urls) {
  return {
    host: HOST,
    key,
    keyLocation: `${SITE}/${key}.txt`,
    urlList: urls,
  };
}

const headers = { 'user-agent': 'levuche-indexnow' };

async function readSitemap(fetcher) {
  const answer = await fetcher(`${SITE}/sitemap.xml`, { headers });
  if (!answer.ok)
    throw new Error(`${SITE}/sitemap.xml answered ${answer.status}`);
  return parseSitemap(await answer.text());
}

/** True when https://levuche.com/<key>.txt answers 200 with the key. */
async function keyIsLive(key, fetcher) {
  const answer = await fetcher(`${SITE}/${key}.txt`, { headers });
  return {
    live: answer.ok && (await answer.text()).trim() === key,
    status: answer.status,
  };
}

/**
 * Sends the addresses and returns one line per request, such as
 * "IndexNow: 200 accepted (3 addresses)", with `ok` false when any answer
 * was not 200 or 202.
 */
export async function submit({ key, urls, fetcher = fetch }) {
  const lines = [];
  let ok = true;
  for (let start = 0; start < urls.length; start += BATCH) {
    const batch = urls.slice(start, start + BATCH);
    const answer = await fetcher(ENDPOINT, {
      method: 'POST',
      headers: {
        ...headers,
        'content-type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload(key, batch)),
    });
    const accepted = answer.status === 200 || answer.status === 202;
    if (!accepted) ok = false;
    const what =
      ANSWERS[answer.status] ??
      ((await answer.text()).slice(0, 120).replace(/\s+/g, ' ') || 'no answer');
    lines.push(`IndexNow: ${answer.status} ${what} (${count(batch.length)})`);
  }
  return { ok, lines };
}

function count(n) {
  return `${n} ${n === 1 ? 'address' : 'addresses'}`;
}

const USAGE = `Usage:
  node scripts/submit-indexnow.mjs <address> [<address> ...]
  node scripts/submit-indexnow.mjs --since <date>
  node scripts/submit-indexnow.mjs --files <file with changed files, or ->
Add --dry-run to send nothing. Only ${SITE}/ addresses are sent.`;

/** The command line, or null when it is wrong. */
export function parseArgs(args) {
  const options = { addresses: [], since: null, files: null, dryRun: false };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--since' || arg === '--files') {
      const value = args[(i += 1)];
      if (!value) return null;
      if (arg === '--files') options.files = value;
      else {
        const since = new Date(value);
        if (Number.isNaN(since.getTime())) return null;
        options.since = since;
      }
    } else if (arg.startsWith('--')) return null;
    else options.addresses.push(arg);
  }
  const modes = [
    options.addresses.length > 0,
    options.since !== null,
    options.files !== null,
  ].filter(Boolean).length;
  return modes === 1 ? options : null;
}

/** Shows a warning, as an annotation on the run in GitHub Actions. */
function warn(message) {
  console.log(
    process.env.GITHUB_ACTIONS ? `::warning::${message}` : `Warning: ${message}`
  );
}

/** Adds the result to the run's summary page in GitHub Actions. */
function summary(lines) {
  if (!process.env.GITHUB_STEP_SUMMARY) return;
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    ['### IndexNow', '', ...lines, ''].join('\n')
  );
}

export async function main(args, { fetcher = fetch, publicDir } = {}) {
  const options = parseArgs(args);
  if (!options) {
    console.error(USAGE);
    return 2;
  }

  let addresses = options.addresses;
  if (options.since) {
    addresses = changedSince(await readSitemap(fetcher), options.since);
    console.log(
      `Sitemap: ${count(addresses.length)} dated on or after ${options.since.toISOString()}.`
    );
  } else if (options.files) {
    const list = readFileSync(
      options.files === '-' ? 0 : options.files,
      'utf8'
    );
    const files = list.split('\n').filter((line) => line.trim());
    const pages = pagesForFiles(files).map((path) => new URL(path, SITE).href);
    // The sitemap writes the home page without its last slash, so compare
    // both sides in one form.
    const listed = new Set(
      siteUrls((await readSitemap(fetcher)).map((entry) => entry.loc)).urls
    );
    addresses = pages.filter((page) => listed.has(page));
    console.log(
      `Changed files: ${files.length}. Fixed pages among them that the sitemap lists: ${addresses.length}.`
    );
  }

  const { urls, refused } = siteUrls(addresses);
  for (const address of refused)
    warn(`Left out, not a ${SITE}/ address: ${address}`);
  if (!urls.length) {
    console.log('IndexNow: nothing to send.');
    summary(['Nothing to send.']);
    return 0;
  }
  for (const url of urls) console.log(`  ${url}`);

  const key = findKey(publicDir);
  if (!key) {
    warn('IndexNow: skipped (no key file public/<key>.txt in this copy).');
    return 0;
  }
  if (options.dryRun) {
    console.log(`IndexNow: dry run, nothing sent (${count(urls.length)}).`);
    return 0;
  }
  const { live, status } = await keyIsLive(key, fetcher);
  if (!live) {
    warn(
      `IndexNow: skipped (key file not live yet: ${SITE}/${key}.txt answered ${status}).`
    );
    summary([`Skipped: the key file answered ${status}.`]);
    return 0;
  }

  const { ok, lines } = await submit({ key, urls, fetcher });
  for (const line of lines) (ok ? console.log : warn)(line);
  summary([
    ...lines.map((line) => `- ${line}`),
    '',
    ...urls.map((u) => `- ${u}`),
  ]);
  return 0;
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (error) => {
      // A network error is a warning too: nothing here may fail a deploy.
      warn(
        `IndexNow: skipped (${error instanceof Error ? error.message : String(error)}).`
      );
      process.exit(0);
    }
  );
}
