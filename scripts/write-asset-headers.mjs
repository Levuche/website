// Runs before every `next build` (npm's prebuild hook; OpenNext's build runs
// `npm run build` too).
//
// Files in public/ and the build files under /_next/static are served by
// Cloudflare's static assets straight from the edge, without the Worker, so
// headers from next.config.ts never reach them. This writes public/_headers,
// which Cloudflare applies to those files:
//
// - every build: /_next/static files are kept by browsers for a year. Their
//   names carry a content hash, so a new build gets new names. Without this
//   rule Cloudflare sends max-age=0 and each visit re-checks every file.
// - every build: the pictures in public/ are kept for a day. Their names stay
//   the same when a picture changes, so never longer (asset-headers.mjs).
// - every build that is not levuche.com (the dev site and preview links):
//   X-Robots-Tag noindex on everything, to keep them out of search results.
//
// public/_headers is generated: it is in .gitignore, never commit it.

import { writeFile } from 'node:fs/promises';
import {
  assetHeaders,
  isProduction,
  PRODUCTION_URL,
} from './asset-headers.mjs';

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || PRODUCTION_URL
).replace(/\/+$/, '');
const file = new URL('../public/_headers', import.meta.url);

await writeFile(file, assetHeaders(siteUrl));
const rules = isProduction(siteUrl)
  ? 'immutable build files, pictures for a day'
  : 'immutable build files, pictures for a day, noindex';
console.log(`public/_headers: ${rules} (${siteUrl} build)`);
