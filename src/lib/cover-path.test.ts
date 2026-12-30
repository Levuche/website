import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coverPath, coverSource, pictureType } from './cover-path.ts';

const ORG = '0123456789abcdef01234567';
const FILE = 'file-89abcdef0123456789abcdef.png';
const STORED = `https://storage.googleapis.com/buildbase/orgs/${ORG}/assets/${FILE}`;

test('a Buildbase upload has an address on this site, and back', () => {
  assert.equal(coverPath(STORED, ORG), `/og/covers/${FILE}`);
  assert.equal(coverSource(FILE, ORG), STORED);
  // A development environment keeps its uploads in a folder of its own.
  const dev = `${ORG}-abcdefgh`;
  assert.equal(coverPath(STORED.replace(ORG, dev), dev), `/og/covers/${FILE}`);
  assert.equal(coverSource(FILE, dev), STORED.replace(ORG, dev));
});

test('any other picture keeps its own address', () => {
  for (const image of [
    'https://example.com/cover.png',
    STORED.replace('https:', 'http:'),
    STORED.replace(ORG, 'f'.repeat(24)),
    `${STORED}?x=1`,
    STORED.replace('.png', '.svg'),
    STORED.replace(FILE, `../${FILE}`),
  ])
    assert.equal(coverPath(image, ORG), null, image);
  assert.equal(coverPath(STORED, ''), null);
});

test('only an upload’s own file name is fetched', () => {
  for (const file of [
    '',
    'cover.png',
    '../secret.png',
    `${FILE}/..`,
    FILE.replace('.png', '.html'),
    FILE.toUpperCase(),
  ])
    assert.equal(coverSource(file, ORG), null, file);
  assert.equal(coverSource(FILE, ''), null);
});

test('a picture’s type comes from its name', () => {
  assert.equal(pictureType(FILE), 'image/png');
  assert.equal(pictureType('/og/covers/a.webp'), 'image/webp');
  assert.equal(pictureType('a.jpg'), 'image/jpeg');
  assert.equal(pictureType('a.svg'), null);
});
