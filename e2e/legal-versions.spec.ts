import { test, expect } from './fixtures';
import { legalPages } from '../src/lib/legal';
import { readJson, standIn } from './stand-in-content';

/**
 * A legal text never changes under a version already published. Each legal
 * page's body carries the SHA-256 of its doc's text (data-legal-hash,
 * src/lib/legal-doc.ts) and its version (data-legal-version, from the doc's
 * front matter). Every (slug, version) shown must be listed in
 * content/legal-versions.json with that hash; in CI the placeholder docs
 * are checked against e2e/stand-in/legal-versions.json.
 *
 * Changing a doc's text without a new version changes its hash, and this
 * fails. Bump the doc's version in Buildbase, then add the new row the
 * failure prints. Never edit the hash of a row already listed.
 *
 * Against real Buildbase content (the preview run), a page is checked only
 * once its slug has a row in content/legal-versions.json, so docs gain their
 * version block one at a time without turning every preview red. With the
 * placeholders every page is checked.
 */
interface VersionRow {
  slug: string;
  version: string;
  sha256: string;
}

const LIST = standIn
  ? ['e2e', 'stand-in', 'legal-versions.json']
  : ['content', 'legal-versions.json'];
const rows = readJson<{ versions: VersionRow[] }>(...LIST).versions;
const listed = new Set(rows.map((row) => row.slug));

test('the versions list has one row per slug and version', () => {
  const keys = rows.map((row) => `${row.slug}@${row.version}`);
  expect(new Set(keys).size, LIST.join('/')).toBe(keys.length);
  for (const row of rows) {
    expect(row.sha256, `${row.slug}@${row.version}`).toMatch(/^[0-9a-f]{64}$/);
  }
});

for (const { slug } of legalPages) {
  test(`/${slug}: its text matches its version`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'The text is the same at every width.');
    const response = await page.goto(`/${slug}`);
    expect(response?.status()).toBe(200);
    test.skip(
      !standIn && !listed.has(slug),
      `/${slug} has no row in ${LIST.join('/')} yet: add one once its doc has a version`
    );
    const body = page.locator('[data-legal-body]');
    if ((await body.count()) === 0) return; // Not published here yet.

    const hash = await body.getAttribute('data-legal-hash');
    expect(hash, `/${slug} shows no text hash`).toMatch(/^[0-9a-f]{64}$/);
    const line = page.locator('[data-legal-version]');
    expect(
      await line.count(),
      `/${slug} has text but no version line: add version and effective front matter to its doc`
    ).toBe(1);
    const version = (await line.getAttribute('data-legal-version')) ?? '';

    const row = rows.find((r) => r.slug === slug && r.version === version);
    const add = JSON.stringify({ slug, version, sha256: hash });
    expect(
      row,
      `/${slug} version ${version} isn't in ${LIST.join('/')}. If this is a new version, add ${add}`
    ).toBeDefined();
    expect(
      hash,
      `/${slug} changed its text without a new version (still ${version}). Bump the version in its doc, then add the new row.`
    ).toBe(row?.sha256);
  });
}
