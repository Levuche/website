import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  PAGE_SIZE,
  pageHref,
  pageNumbers,
  pageOf,
  pagedTitle,
  readPage,
} from './paging.ts';

test('readPage: missing is page 1, ?page=1 is the bare address', () => {
  assert.deepEqual(readPage(undefined), { kind: 'page', page: 1 });
  assert.deepEqual(readPage('1'), { kind: 'first' });
  assert.deepEqual(readPage('2'), { kind: 'page', page: 2 });
  assert.deepEqual(readPage(['3', '4']), { kind: 'page', page: 3 });
  for (const bad of ['', '0', '-1', '2.5', 'two', '02', '1e3', '9999999']) {
    assert.deepEqual(readPage(bad), { kind: 'bad' }, bad);
  }
});

test('pageOf: 20 a page, null past the end', () => {
  const items = Array.from({ length: 45 }, (_, i) => i);
  assert.equal(PAGE_SIZE, 20);
  const first = pageOf(items, 1);
  assert.deepEqual(first?.items, items.slice(0, 20));
  assert.equal(first?.pages, 3);
  assert.equal(first?.total, 45);
  assert.deepEqual(pageOf(items, 3)?.items, items.slice(40));
  assert.equal(pageOf(items, 4), null);
  assert.equal(pageOf(items, 0), null);
  // An empty list still has its page 1, and nothing after it.
  assert.deepEqual(pageOf([], 1), { items: [], page: 1, pages: 1, total: 0 });
  assert.equal(pageOf([], 2), null);
});

test('pageHref keeps the search and drops page 1', () => {
  assert.equal(pageHref('/blog', 1), '/blog');
  assert.equal(pageHref('/blog', 2), '/blog?page=2');
  assert.equal(
    pageHref('/docs/search', 3, { q: 'a b', tag: undefined, in: 'guides' }),
    '/docs/search?in=guides&q=a+b&page=3'
  );
  assert.equal(
    pageHref('/docs/search', 1, { q: 'x', page: '4' }),
    '/docs/search?q=x'
  );
});

test('pageNumbers shows the ends and the neighbours', () => {
  assert.deepEqual(pageNumbers(1, 1), [1]);
  assert.deepEqual(pageNumbers(1, 3), [1, 2, 3]);
  assert.deepEqual(pageNumbers(1, 10), [1, 2, null, 10]);
  assert.deepEqual(pageNumbers(5, 10), [1, null, 4, 5, 6, null, 10]);
  // A gap of one page shows the page, not a gap.
  assert.deepEqual(pageNumbers(4, 10), [1, 2, 3, 4, 5, null, 10]);
  assert.deepEqual(pageNumbers(10, 10), [1, null, 9, 10]);
});

test('pagedTitle names page 2 and on', () => {
  assert.equal(pagedTitle('Blog', 1), 'Blog');
  assert.equal(pagedTitle('Blog', 2), 'Blog · Page 2');
});
