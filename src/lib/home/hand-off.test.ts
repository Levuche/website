import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changeDemo, startDemo } from './demo.ts';
import { appFont, keepHref, madePage } from './hand-off.ts';
import { PEOPLE, PERSON_IDS, SWITCHES, WANT_IDS } from './people.ts';

/** What the app reads after the link's `#`. */
function sent(href: string) {
  const url = new URL(href, 'https://levuche.com');
  const made = new URLSearchParams(url.hash.slice(1)).get('made') ?? '';
  assert.match(made, /^[\w-]+$/);
  return {
    made,
    query: url.searchParams,
    page: JSON.parse(Buffer.from(made, 'base64url').toString()),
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
  demo = changeDemo(demo, { type: 'switch', section: 'video' });
  demo = changeDemo(demo, { type: 'switch', section: 'tips' });
  demo = changeDemo(demo, { type: 'move', section: 'product', by: -1 });
  const { query, page } = sent(keepHref(demo));
  assert.equal(query.get('showcase'), 'example-baker');
  assert.equal(query.get('made'), '1');
  assert.equal(page.name, 'Ana’s Café');
  assert.equal(page.named, true);
  assert.equal(page.address, 'anas-cafe');
  assert.equal(page.tagline, 'Cakes for birthdays.');
  assert.equal(page.look, 'night');
  assert.deepEqual(
    page.sections.map((one: { id: string }) => one.id),
    ['product', 'profile', 'links', 'faq', 'tips']
  );
  assert.equal(page.sections[0].title, 'My cake book');
  assert.equal(page.sections[0].text, PEOPLE.baker.product.body);
  assert.equal(page.sections[0].price, '$35');
});

test('nothing they typed is in the part of the link a server sees', () => {
  const demo = startDemo('coach', 'book', 'Private Person');
  assert.doesNotMatch(keepHref(demo).split('#')[0], /private|person/i);
});

test('a kind of page with no example page takes its words and colours along', () => {
  const { query, page } = sent(keepHref(startDemo('teacher', 'sell')));
  assert.equal(query.get('showcase'), null);
  assert.equal(page.named, false);
  assert.equal(page.name, 'Room Twelve');
  assert.equal(page.theme.colors.bg, PEOPLE.teacher.theme.background);
  assert.equal(page.theme.headingFont, 'g:outfit');
});

test('every page fits what the app reads, in type the app has', () => {
  for (const id of PERSON_IDS) {
    const { theme } = PEOPLE[id];
    assert.ok(appFont(theme.headingFont), theme.headingFont);
    assert.ok(appFont(theme.bodyFont), theme.bodyFont);
    for (const want of WANT_IDS) {
      const demo = startDemo(id, want, 'é'.repeat(80));
      const full = {
        ...demo,
        tagline: 'é'.repeat(80),
        title: 'é'.repeat(80),
        body: 'é'.repeat(80),
        sections: ['profile' as const, ...SWITCHES.map((one) => one.id)],
      };
      assert.equal(madePage(full).sections.length, 10);
      // HOME_START_MAX in the app's home-start.ts.
      assert.ok(sent(keepHref(full)).made.length <= 6000);
    }
  }
});
