// Showcase records from Buildbase (src/lib/showcase-data.ts). Run with
// `npm run test:unit`.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  allowedImage,
  expiringLevucheLink,
  orderShowcases,
  readList,
  readRelationship,
  readScreenshots,
  tagCounts,
  toShowcase,
  decodeText,
  splitBody,
  readLiveUrl,
  withUtm,
  wordCounts,
  searchShowcases,
} from './showcase-data.ts';

const STORED =
  'https://storage.googleapis.com/buildbase/orgs/x/assets/file-1.png';

const base = {
  title: 'A page',
  slug: 'a-page',
  summary: 'What it is.',
  brand_name: 'Brand',
  brand_url: 'https://example.com',
  relationship: 'our-product',
  cover_image: STORED,
  screenshots: JSON.stringify([
    { src: STORED, alt: 'Home', caption: 'Home', device: 'phone' },
  ]),
  tools_used: 'Claude, Levuche MCP',
  tags: 'food, booking',
  body: '## Hi',
  status: 'published',
  published_at: '2026-12-01',
  order: '',
};

describe('toShowcase', () => {
  test('reads every field', () => {
    const item = toShowcase(base, { id: 'r1', createdAt: '2026-12-01' })!;
    assert.equal(item.slug, 'a-page');
    assert.equal(item.relationship, 'our-product');
    assert.deepEqual(item.toolsUsed, ['Claude', 'Levuche MCP']);
    assert.deepEqual(item.tags, ['food', 'booking']);
    assert.equal(item.screenshots[0].device, 'phone');
    assert.equal(item.order, null);
    assert.equal(item.status, 'published');
  });

  test('drops a record a page cannot be made from', () => {
    assert.equal(toShowcase({ ...base, slug: 'Not OK' }), null);
    assert.equal(toShowcase({ ...base, slug: 'a--b' }), null);
    assert.equal(toShowcase({ ...base, title: ' ' }), null);
    assert.equal(toShowcase({ ...base, body: '' }), null);
    assert.equal(toShowcase({ ...base, relationship: 'partner' }), null);
  });

  test('anything but published is a draft', () => {
    assert.equal(toShowcase({ ...base, status: '' })!.status, 'draft');
    assert.equal(
      toShowcase({ ...base, status: 'Published!' })!.status,
      'draft'
    );
  });

  test('pictures from other sites are left out', () => {
    const item = toShowcase({
      ...base,
      cover_image: 'https://evil.example/x.png',
      screenshots: JSON.stringify([
        { src: 'https://evil.example/x.png', alt: 'x' },
        { src: STORED, alt: '' },
        { src: STORED, alt: 'ok', device: 'watch' },
      ]),
    })!;
    assert.equal(item.coverImage, '');
    assert.equal(item.screenshots.length, 1);
    assert.equal(item.screenshots[0].device, 'computer');
  });
});

test('allowedImage', () => {
  assert.ok(allowedImage(STORED));
  assert.ok(allowedImage('/gallery/desk.jpg'));
  assert.ok(!allowedImage('//evil.example/x.png'));
  assert.ok(!allowedImage('/a/../../x'));
  assert.ok(!allowedImage('http://storage.googleapis.com/buildbase/x.png'));
  assert.ok(!allowedImage('https://storage.googleapis.com/other/x.png'));
  assert.ok(!allowedImage('./images/x.png'));
  assert.ok(!allowedImage('javascript:alert(1)'));
});

test('readList and readRelationship take labels and JSON', () => {
  assert.deepEqual(readList('["a", "b"]'), ['a', 'b']);
  assert.deepEqual(readList(' a , ,b '), ['a', 'b']);
  assert.deepEqual(readList(undefined), []);
  assert.equal(
    readRelationship('demo built from public info'),
    'demo-public-info'
  );
  assert.equal(readRelationship('Our product'), 'our-product');
  assert.equal(readScreenshots('not json').length, 0);
});

test('order: manual order first, then newest, one per slug', () => {
  const make = (
    slug: string,
    extra: Record<string, unknown>,
    createdAt = '1'
  ) => toShowcase({ ...base, slug, ...extra }, { createdAt })!;
  const list = orderShowcases([
    make('old', { published_at: '2026-01-01' }),
    make('new', { published_at: '2026-06-01' }),
    make('pinned', { order: 1, published_at: '2025-01-01' }),
    make('new', { published_at: '2026-06-01', title: 'Newer record' }, '2'),
  ]);
  assert.deepEqual(
    list.map((i) => i.slug),
    ['pinned', 'new', 'old']
  );
  assert.equal(list[1].title, 'Newer record');
  assert.deepEqual(tagCounts(list)[0], { tag: 'booking', count: 3 });
});

test('expiring Levuche links are caught', () => {
  assert.ok(expiringLevucheLink('https://app.levuche.com/showcase/abc'));
  assert.ok(expiringLevucheLink('https://app-dev.levuche.com/claim/abc'));
  assert.ok(expiringLevucheLink('https://maya.levuche.page/?preview=abc'));
  assert.ok(!expiringLevucheLink('https://maya.levuche.page/'));
  assert.ok(!expiringLevucheLink('https://levuche.com/showcases/a'));
  assert.ok(!expiringLevucheLink('https://example.com/showcase/x'));
  // The dev pages' host exactly, or under it; nothing that only ends alike.
  assert.ok(expiringLevucheLink('https://maya.sites-dev.levuche.com/share/a'));
  assert.ok(!expiringLevucheLink('https://evilsites-dev.levuche.com/share/a'));
});

test('stored text is decoded once, and story facts come off the body', () => {
  assert.equal(decodeText('a &amp; b &lt;c&gt; &amp;amp;'), 'a & b <c> &amp;');
  const body =
    '{/* levuche-story: {"niche":"Bakery","use_case":"Link in bio","live_url":"https://sugar.levuche.page","made_with":["Hero"]} */}\n\n## Hi &amp; bye\n\n&lt;Callout&gt;x&lt;/Callout&gt;';
  const item = toShowcase({
    slug: 'sugar',
    title: 'Sugar &amp; Loaf',
    relationship: 'our-product',
    body: body.replace(/</g, '&lt;'),
    tags: 'a&amp;b, c',
  });
  assert.ok(item);
  assert.equal(item.title, 'Sugar & Loaf');
  assert.deepEqual(item.tags, ['a&b', 'c']);
  assert.equal(item.body, '## Hi & bye\n\n<Callout>x</Callout>');
  assert.equal(item.niche, 'Bakery');
  assert.equal(item.useCase, 'Link in bio');
  assert.equal(item.liveUrl, 'https://sugar.levuche.page/');
  assert.deepEqual(item.madeWith, ['Hero']);
  assert.deepEqual(splitBody('no facts').facts, {});
});

test('the live page is a page address only, and gets UTM tags', () => {
  assert.equal(readLiveUrl('https://app.levuche.com/claim/x'), '');
  assert.equal(readLiveUrl('https://m.levuche.page/share/x'), '');
  assert.equal(readLiveUrl('https://m.levuche.page/?preview=1'), '');
  assert.equal(readLiveUrl('http://m.levuche.page'), '');
  assert.equal(readLiveUrl('https://example.com'), '');
  assert.equal(
    readLiveUrl('https://sites-dev.levuche.com/maya'),
    'https://sites-dev.levuche.com/maya'
  );
  const tagged = new URL(withUtm('https://m.levuche.page/', 'my-story'));
  assert.equal(tagged.searchParams.get('utm_campaign'), 'my-story');
  assert.equal(tagged.searchParams.get('utm_source'), 'levuche.com');
});

test('search needs every word; niches are counted by their key', () => {
  const make = (slug: string, niche: string, title: string) =>
    toShowcase({
      slug,
      title,
      relationship: 'our-product',
      body: 'x',
      status: 'published',
    })!;
  const a = { ...make('a', '', 'Warm bakery page'), niche: 'Bakery' };
  const b = { ...make('b', '', 'Gym page'), niche: 'bakery ' };
  assert.deepEqual(
    wordCounts([a, b], 'niche').map((n) => [n.key, n.count]),
    [['bakery', 2]]
  );
  assert.deepEqual(
    searchShowcases([a, b], 'warm BAKERY').map((s) => s.slug),
    ['a']
  );
  assert.equal(searchShowcases([a, b], '  ').length, 2);
});

test('without published_at, the newest saved comes first', () => {
  const at = (slug: string, createdAt: string) =>
    toShowcase(
      { slug, title: slug, relationship: 'our-product', body: 'x' },
      { createdAt }
    )!;
  assert.deepEqual(
    orderShowcases([
      at('old', '2026-12-01T00:00:00Z'),
      at('new', '2026-12-09T00:00:00Z'),
    ]).map((s) => s.slug),
    ['new', 'old']
  );
});
