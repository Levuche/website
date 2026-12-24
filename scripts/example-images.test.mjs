// The example pages' share pictures (scripts/share-images/examples.py).
// Run with `npm run test:unit`.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const folder = new URL('../public/og/examples/', import.meta.url);
const pictures = readdirSync(folder, { recursive: true })
  .map((file) => file.replaceAll('\\', '/'))
  .filter((file) => file.endsWith('.png'));

test('every example has a share picture of 1200 by 630, light enough to share', () => {
  assert.ok(pictures.length >= 240, String(pictures.length));
  for (const name of pictures) {
    const bytes = readFileSync(new URL(name, folder));
    assert.equal(bytes.toString('latin1', 1, 4), 'PNG', name);
    // The width and height in a PNG's first chunk.
    assert.equal(bytes.readUInt32BE(16), 1200, name);
    assert.equal(bytes.readUInt32BE(20), 630, name);
    assert.ok(bytes.length < 100_000, `${name}: ${bytes.length} bytes`);
  }
});
