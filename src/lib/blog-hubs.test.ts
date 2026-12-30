import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BLOG_HOME,
  BLOG_HUBS,
  hubWords,
  listDescription,
  newestPosts,
  postsBeside,
} from './blog-hubs.ts';

test('every hub has its own title and description, short enough for search', () => {
  const hubs = [BLOG_HOME, ...Object.values(BLOG_HUBS)];
  for (const { title, description, intro } of hubs) {
    assert.ok(title.length <= 50, title);
    assert.ok(description.length >= 100, description);
    assert.ok(description.length <= 155, description);
    assert.match(description, /\.$/);
    assert.match(intro, /\.$/);
  }
  assert.equal(new Set(hubs.map((hub) => hub.title)).size, hubs.length);
  assert.equal(new Set(hubs.map((hub) => hub.description)).size, hubs.length);
});

test('a folder with no words written has none', () => {
  assert.equal(hubWords('compare')?.title, 'Link in bio tools compared');
  assert.equal(hubWords('archive'), null);
  assert.equal(hubWords('constructor'), null);
});

test('a list’s own description names whole titles that fit', () => {
  assert.equal(listDescription('Archive', []), null);
  assert.equal(
    listDescription('Archive', ['One', 'Two']),
    'Archive: One; Two.'
  );
  const long = listDescription(
    'Archive',
    Array.from({ length: 20 }, (_, i) => `Archive note number ${i + 1}`)
  );
  assert.ok(long && long.length <= 155);
  assert.match(long, /note number \d+; and more\.$/);
  assert.equal(listDescription('Archive', ['x'.repeat(200)]), null);
});

test('the block of new posts shows the first three', () => {
  assert.deepEqual(newestPosts([1, 2, 3, 4]), [1, 2, 3]);
});

test('beside prices in another currency, no post names a dollar price', () => {
  const posts = [
    { title: 'Free and paid tools', description: 'Ours is $9 once.' },
    { title: 'Is a $29 plan too much?', description: null },
    { title: 'What to put on your page', description: 'In what order.' },
    { title: 'A post with no words yet' },
  ];
  assert.deepEqual(postsBeside(posts, 'usd'), posts);
  assert.deepEqual(postsBeside(posts, 'inr'), posts.slice(2));
});
