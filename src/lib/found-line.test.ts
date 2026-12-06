import assert from 'node:assert/strict';
import { test } from 'node:test';
import { foundLine } from './found-line.ts';

test('foundLine names only the kinds found', () => {
  assert.equal(
    foundLine({ section: 0, doc: 22, post: 0 }, 'doc'),
    '22 pages found.'
  );
  assert.equal(
    foundLine({ section: 1, doc: 0, post: 1 }, 'doc'),
    '1 section and 1 post found.'
  );
  assert.equal(
    foundLine({ section: 3, doc: 22, post: 1 }, 'doc'),
    '3 sections, 22 pages and 1 post found.'
  );
  assert.equal(
    foundLine({ section: 0, doc: 0, post: 0 }, 'post'),
    '0 posts found.'
  );
});
