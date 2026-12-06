#!/usr/bin/env node
/**
 * Fails when this site's @levuche/ui differs from the Levuche app's on its
 * `main` branch (#213). The section pages describe the sections as the ui
 * version this site pins draws them, so a creator would read about
 * settings their editor doesn't have, or miss new ones.
 *
 *   node scripts/ui-pin-check.mjs
 *
 * Reads the app's package.json from GitHub (the app repository is public);
 * run in CI (.github/workflows/ci.yml). To fix a failure, move both to the
 * same tag, usually this site up to the app's (Levuche/ui releases).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const APP_PACKAGE =
  'https://raw.githubusercontent.com/Levuche/app/main/package.json';

/** A package.json's @levuche/ui pin, such as `github:Levuche/ui#v0.13.0`. */
export function uiPin(pkg) {
  return (
    pkg?.dependencies?.['@levuche/ui'] ??
    pkg?.devDependencies?.['@levuche/ui'] ??
    null
  );
}

/** The tag of a pin (`v0.13.0`), or the pin itself when it has none. */
export const pinTag = (pin) => (pin ? (pin.split('#')[1] ?? pin) : null);

/** A line saying how the two pins compare, and whether that's a failure. */
export function comparePins(site, app) {
  if (!site) return { ok: false, line: 'This site has no @levuche/ui.' };
  if (!app) return { ok: false, line: 'The app on main has no @levuche/ui.' };
  if (pinTag(site) === pinTag(app))
    return { ok: true, line: `Both use @levuche/ui ${pinTag(site)}.` };
  return {
    ok: false,
    line: `This site uses @levuche/ui ${pinTag(site)}, the app on main ${pinTag(app)}. Move both to the same tag.`,
  };
}

async function main() {
  const site = uiPin(JSON.parse(readFileSync('package.json', 'utf8')));
  const res = await fetch(APP_PACKAGE);
  if (!res.ok) throw new Error(`${APP_PACKAGE} answered ${res.status}`);
  const app = uiPin(await res.json());
  const { ok, line } = comparePins(site, app);
  console.log(ok ? line : `::error::${line}`);
  return ok ? 0 : 1;
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    }
  );
}
