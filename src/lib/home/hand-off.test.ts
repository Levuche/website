import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changeDemo, startDemo } from './demo.ts';
import { blocksOf } from './blocks.ts';
import { appFont, keepHref } from './hand-off.ts';
import { LAYOUT_IDS } from './layouts.ts';
import { PEOPLE, PERSON_IDS, SWITCHES } from './people.ts';
import { existsSync, readFileSync } from 'node:fs';

type Sent = {
  name: string;
  named: boolean;
  address: string;
  look?: string;
  theme?: { colors: { bg: string }; headingFont: string };
  blocks: { type: string; props: Record<string, unknown> }[];
  places: { x: number; w: number }[];
};

/** What the app reads after the link's `#`. */
function sent(href: string) {
  const url = new URL(href, 'https://levuche.com');
  const made = new URLSearchParams(url.hash.slice(1)).get('made') ?? '';
  assert.match(made, /^[\w-]+$/);
  return {
    made,
    query: url.searchParams,
    page: JSON.parse(Buffer.from(made, 'base64url').toString()) as Sent,
  };
}

test('what they typed, picked and put in order goes to the app', () => {
  let demo = startDemo('baker', 'sell');
  for (const [field, text] of [
    ['name', 'Ana’s Café'],
    ['title', 'My cake book'],
    ['tagline', 'Cakes for birthdays.'],
  ] as const)
    demo = changeDemo(demo, { type: 'type', field, text });
  demo = changeDemo(demo, { type: 'price', price: 35 });
  demo = changeDemo(demo, { type: 'look', look: 'night' });
  demo = changeDemo(demo, { type: 'layout', layout: 'classic' });
  demo = changeDemo(demo, { type: 'switch', section: 'video' });
  demo = changeDemo(demo, { type: 'switch', section: 'tips' });
  demo = changeDemo(demo, { type: 'move', section: 'product', by: -1 });
  const { query, page } = sent(keepHref(demo));
  assert.equal(query.get('made'), '1');
  assert.equal(page.name, 'Ana’s Café');
  assert.equal(page.named, true);
  assert.equal(page.address, 'anas-cafe');
  assert.equal(page.look, 'night');
  assert.deepEqual(
    page.blocks.map((one) => one.type),
    [
      'featured-link',
      'creator-header',
      // Their accounts, under the name.
      'social-icons',
      'link-list',
      'faq-list',
      'action-card',
    ]
  );
  const [product, profile] = page.blocks;
  assert.equal(profile.props.tagline, 'Cakes for birthdays.');
  assert.equal(product.props.title, 'My cake book');
  assert.equal(product.props.detail, PEOPLE.baker.product.body);
  assert.deepEqual(product.props.price, { value: '$35', size: 'lg' });
  assert.equal(page.places.length, page.blocks.length);
});

test('nothing they typed is in the part of the link a server sees', () => {
  const demo = startDemo('coach', 'book', 'Private Person');
  assert.doesNotMatch(keepHref(demo).split('#')[0], /private|person/i);
});

test('without a look of the editor’s, their colours and type go along', () => {
  const { page } = sent(keepHref(startDemo('teacher', 'sell')));
  assert.equal(page.named, false);
  assert.equal(page.name, 'Room Twelve');
  assert.equal(page.look, undefined);
  assert.equal(page.theme?.colors.bg, PEOPLE.teacher.theme.background);
  assert.equal(page.theme?.headingFont, 'g:outfit');
});

test('the same words in another layout are other sections', () => {
  const start = startDemo('baker', 'sell');
  const types = LAYOUT_IDS.map((layout) =>
    sent(keepHref(changeDemo(start, { type: 'layout', layout })))
      .page.blocks.map(({ type, props }) => type + JSON.stringify(props))
      .join()
  );
  assert.equal(new Set(types).size, LAYOUT_IDS.length);
});

test('every page fits what the app reads, with pictures that are there', () => {
  for (const id of PERSON_IDS) {
    const { theme } = PEOPLE[id];
    assert.ok(appFont(theme.headingFont), theme.headingFont);
    assert.ok(appFont(theme.bodyFont), theme.bodyFont);
    for (const layout of LAYOUT_IDS) {
      const { made, page } = sent(
        keepHref({
          ...startDemo(id, 'sell', 'é'.repeat(80)),
          layout,
          tagline: 'é'.repeat(80),
          title: 'é'.repeat(80),
          body: 'é'.repeat(80),
          sections: ['profile', ...SWITCHES.map((one) => one.id)],
        })
      );
      // HOME_START_MAX and MAX_SECTIONS in the app's home-start.ts.
      assert.ok(made.length <= 24_000);
      assert.ok(page.blocks.length <= 24);
      assert.equal(page.places.length, page.blocks.length);
      for (const [, name] of JSON.stringify(page).matchAll(
        /levuche\.com\/home\/pages\/([^"]+)/g
      ))
        assert.ok(existsSync(`public/home/pages/${name}`), name);
      // No setting is left empty for someone who can't see the picture.
      assert.doesNotMatch(JSON.stringify(page), /"alt":""/);
    }
  }
});

test('every link is a made-up one, which the app tells its owner to change', () => {
  for (const layout of LAYOUT_IDS) {
    const { page } = sent(keepHref({ ...startDemo('music', 'book'), layout }));
    for (const [, href] of JSON.stringify(page.blocks).matchAll(
      /"href":"([^"]+)"/g
    ))
      assert.match(
        href,
        /^(https:\/\/example\.com\/your-link|https:\/\/(instagram|youtube|tiktok)\.com\/@?example|mailto:you@example\.com)$/
      );
  }
});

// Read as text: Node runs no TypeScript from node_modules.
test('the home page draws each section as the editor counts it', () => {
  const registry = readFileSync(
    'node_modules/@levuche/ui/src/system/registry.ts',
    'utf8'
  );
  const drawn = readFileSync('src/components/home/real-page.tsx', 'utf8');
  const kinds = new Map(
    [...drawn.matchAll(/^  '?([a-z-]+)'?: \[\w+, '(\w+)'\],$/gm)].map(
      ([, type, kind]) => [type, kind]
    )
  );
  const sized: string[] = [];
  for (const [type, kind] of kinds) {
    const from = registry.indexOf(`    id: '${type}',`);
    assert.notEqual(from, -1, type);
    const section = registry.slice(from, registry.indexOf("\n    id: '", from));
    assert.equal(/\n    kind: '(\w+)'/.exec(section)?.[1], kind, type);
    if (/\n    grid: \{/.test(section)) sized.push(type);
  }
  assert.deepEqual(sized, ['text-block']);
  // Every section any layout uses can be drawn.
  for (const layout of LAYOUT_IDS)
    for (const { type } of blocksOf({
      ...startDemo('baker', 'sell'),
      layout,
      sections: ['profile', ...SWITCHES.map((one) => one.id)],
    }))
      assert.ok(kinds.has(type), type);
});
