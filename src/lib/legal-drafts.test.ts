import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { legalTextHash, readLegalDoc } from './legal-doc.ts';

/**
 * Each full legal text waiting in content/legal-drafts/ is the one listed in
 * content/legal-versions.json, so what is published matches the list, and
 * the app's SELLER_TERMS_VERSIONS row. The folder is deleted once its texts
 * are published, and then there's nothing to check.
 */
const root = fileURLToPath(new URL('../..', import.meta.url));
const folder = join(root, 'content', 'legal-drafts');
const texts = existsSync(folder)
  ? readdirSync(folder).filter(
      (name) => name.endsWith('.md') && name !== 'README.md'
    )
  : [];
const { versions } = JSON.parse(
  readFileSync(join(root, 'content', 'legal-versions.json'), 'utf8')
) as { versions: { slug: string; version: string; sha256: string }[] };

test('each legal version is listed once', () => {
  const names = versions.map((row) => `${row.slug} ${row.version}`);
  assert.deepEqual(names, [...new Set(names)]);
});

for (const name of texts) {
  test(`the waiting text ${name} is the version listed`, async () => {
    const doc = readLegalDoc(readFileSync(join(folder, name), 'utf8'));
    assert.ok(doc.version, 'it starts with its version and effective date');
    const slug = name.replace(/\.md$/, '');
    const row = versions.find(
      (one) => one.slug === slug && one.version === doc.version?.version
    );
    assert.equal(row?.sha256, await legalTextHash(doc.body));
  });
}
