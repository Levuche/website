import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { NEWS_KINDS, newsCards } from './news.ts';

const seed = JSON.parse(
  readFileSync(
    new URL(
      '../../../content/buildbase/collections/home-news.json',
      import.meta.url
    ),
    'utf8'
  )
) as { records: Record<string, unknown>[] };

test('every drawing has its words in the seed, with a link to its guide', () => {
  const cards = newsCards(seed.records);
  assert.deepEqual(
    cards.map(({ kind }) => kind),
    [...NEWS_KINDS]
  );
  for (const { more } of cards) assert.match(more?.href ?? '', /^\/docs\//);
});

test('nothing in Buildbase draws nothing', () => {
  assert.deepEqual(newsCards([]), []);
});

test('a card needs a drawing, a title and a line, and comes once', () => {
  const good = { kind: 'team', title: 'A', body: 'B' };
  assert.equal(newsCards([good, good]).length, 1);
  assert.deepEqual(
    newsCards([
      { ...good, kind: 'other' },
      { ...good, title: ' ' },
      { ...good, body: undefined },
    ]),
    []
  );
});

test('a link only goes to a page of this site, with words on it', () => {
  const more = (link: unknown, link_text: unknown = 'Read more') =>
    newsCards([{ kind: 'team', title: 'A', body: 'B', link, link_text }])[0]
      .more;
  assert.deepEqual(more('/docs'), { href: '/docs', label: 'Read more' });
  assert.equal(more('//example.com'), null);
  assert.equal(more('https://example.com'), null);
  assert.equal(more('/docs', ''), null);
});
