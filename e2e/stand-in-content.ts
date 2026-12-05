import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * True when the site under test reads the placeholder content in
 * e2e/stand-in/ (src/lib/stand-in.ts): a local `next start` with
 * `E2E_STAND_IN=1` and no Buildbase token, as the CI e2e job runs it. Against
 * a deployed site (E2E_BASE_URL) the real Buildbase content shows instead.
 */
export const standIn =
  process.env.E2E_STAND_IN === '1' &&
  !process.env.E2E_BASE_URL &&
  !process.env.BUILDBASE_API_TOKEN?.trim();

/** A JSON file by its path from the repository's root (Playwright's cwd). */
export function readJson<T>(...path: string[]): T {
  return JSON.parse(readFileSync(join(process.cwd(), ...path), 'utf8')) as T;
}
