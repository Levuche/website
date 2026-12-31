import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addressFor,
  changeDemo,
  demoWords,
  dollars,
  saleOf,
  startDemo,
} from './demo.ts';
import { answerTo, ASKS, askFor } from './asks.ts';
import { piecesOf, placesInApp, tallIn, tallOf } from './blocks.ts';
import {
  GAP,
  LAYOUT_IDS,
  LAYOUTS,
  placesOf,
  ROW,
  startSections,
  type LayoutId,
} from './layouts.ts';
import { PEOPLE, PERSON_IDS, SWITCHES, WANT_IDS } from './people.ts';

test('a $20 sale leaves about $18.12', () => {
  const sale = saleOf(20);
  assert.equal(dollars(sale.levuche), '$1.00');
  assert.equal(dollars(sale.stripe), '$0.88');
  assert.equal(dollars(sale.kept), '$18.12');
});

test('a name becomes an address the app would give', () => {
  assert.equal(addressFor('Rise & Crumb'), 'rise-and-crumb.levuche.page');
  assert.equal(
    addressFor("Ana's Café & Bäckerei 24"),
    'anas-cafe-and-backerei-24.levuche.page'
  );
  // Letters with no accent to drop are written as people write them without.
  for (const [name, address] of [
    ['Bjørn Østergård', 'bjorn-ostergard'],
    ['Łukasz Żółty', 'lukasz-zolty'],
    ['Straße & Œuvre', 'strasse-and-oeuvre'],
    ['Þórður Æði', 'thordur-aedi'],
    ['Ilgın Işık', 'ilgin-isik'],
    ['Đorđe', 'dorde'],
    ['Studio ﬁne', 'studio-fine'],
  ])
    assert.equal(addressFor(name), `${address}.levuche.page`);
  assert.equal(addressFor('   '), 'yourname.levuche.page');
  assert.equal(addressFor('日本'), 'yourname.levuche.page');
  assert.ok(addressFor('a '.repeat(60)).length <= 30 + '.levuche.page'.length);
});

test('a typed name stays when they pick another person, and the rest starts again', () => {
  let demo = startDemo('baker', 'sell');
  demo = changeDemo(demo, { type: 'type', field: 'name', text: 'Ana' });
  demo = changeDemo(demo, { type: 'type', field: 'title', text: 'My cake' });
  demo = changeDemo(demo, { type: 'person', person: 'coach' });
  assert.equal(demoWords(demo).name, 'Ana');
  assert.equal(demoWords(demo).title, PEOPLE.coach.product.title);
  assert.equal(demo.price, PEOPLE.coach.product.price);
});

test('sections move, switch and land where they are dropped', () => {
  let demo = startDemo('baker', 'sell');
  assert.deepEqual(demo.sections, LAYOUTS.menu.sections);
  demo = changeDemo(demo, { type: 'layout', layout: 'classic' });
  demo = changeDemo(demo, { type: 'move', section: 'product', by: -1 });
  assert.deepEqual(demo.sections.slice(0, 2), ['product', 'profile']);
  // At the top there is nowhere further up.
  assert.equal(
    changeDemo(demo, { type: 'move', section: 'product', by: -1 }),
    demo
  );
  demo = changeDemo(demo, { type: 'place', section: 'product', beside: 'faq' });
  assert.equal(demo.sections.at(-1), 'product');
  demo = changeDemo(demo, { type: 'switch', section: 'faq' });
  assert.ok(!demo.sections.includes('faq'));
  demo = changeDemo(demo, { type: 'switch', section: 'faq' });
  assert.equal(demo.sections.at(-1), 'faq');
});

test('no two people start from the same layout', () => {
  const layouts = PERSON_IDS.map((id) => PEOPLE[id].layout);
  assert.equal(new Set(layouts).size, PERSON_IDS.length);
  // Nor does any layout open on the same three sections as another.
  const opens = LAYOUT_IDS.map((id) => LAYOUTS[id].sections.slice(0, 3).join());
  assert.equal(new Set(opens).size, LAYOUT_IDS.length);
});

test('another layout keeps the words they typed', () => {
  let demo = startDemo('baker', 'sell', 'Ana');
  demo = changeDemo(demo, { type: 'type', field: 'title', text: 'My cake' });
  demo = changeDemo(demo, { type: 'layout', layout: 'poster' });
  assert.equal(demo.layout, 'poster');
  assert.deepEqual(demo.sections, LAYOUTS.poster.sections);
  assert.equal(demoWords(demo).title, 'My cake');
});

test('what they want is near the top of every layout, once', () => {
  for (const layout of LAYOUT_IDS)
    for (const want of WANT_IDS) {
      const sections = startSections(layout, want);
      assert.equal(new Set(sections).size, sections.length);
      if (want === 'book') assert.ok(sections.indexOf('booking') <= 1);
      if (want === 'grow') assert.ok(sections.indexOf('form') <= 1);
    }
});

test('on a computer no two sections overlap or have a hole between them', () => {
  const all = ['profile' as const, ...SWITCHES.map((one) => one.id)];
  for (const layout of LAYOUT_IDS)
    for (const sections of [LAYOUTS[layout].sections, all, all.slice(0, 1)]) {
      const demo = {
        ...startDemo('baker', 'sell'),
        layout,
        sections: [...sections],
      };
      const places = placesOf(layout, sections, tallIn(piecesOf(demo)));
      assert.deepEqual(
        places.map((place) => place.id),
        sections
      );
      const cells = new Set<string>();
      for (const { x, w, y, h } of places)
        for (let i = x; i < x + w; i++)
          for (let j = y; j < y + h; j++) {
            assert.ok(!cells.has(`${i},${j}`), `${layout} overlaps`);
            cells.add(`${i},${j}`);
          }
      // A column can end early, but only where a new row starts for all.
      for (const { x, y, w } of places) {
        const starts = !places.some((one) => one.y < y && one.y + one.h > y);
        for (let i = x; i < x + w; i++)
          assert.ok(
            starts || cells.has(`${i},${y - 1}`),
            `${layout} has a hole`
          );
      }
    }
});

test('on a computer short sections stand under one another beside a tall one', () => {
  const at = (layout: LayoutId) => {
    const demo = { ...startDemo('baker', 'sell'), layout };
    const sections = [...LAYOUTS[layout].sections];
    return Object.fromEntries(
      placesOf(layout, sections, tallIn(piecesOf({ ...demo, sections }))).map(
        (place) => [place.id, place]
      )
    );
  };
  const { product, note, links } = at('magazine');
  assert.ok(product.x === 0 && note.x === 6 && links.x === 6);
  assert.equal(note.y, product.y);
  assert.equal(links.y, note.y + note.h);
  // Nothing stands under a picture that goes from top to bottom.
  const { profile, ...others } = at('poster');
  assert.ok(Object.values(others).every(({ x, y }) => x > 0 || y >= profile.h));
});

test('their accounts are right under their name on a computer', () => {
  for (const layout of ['classic', 'visits', 'listen'] as const) {
    const demo = changeDemo(startDemo('baker', 'sell'), {
      type: 'layout',
      layout,
    });
    const pieces = piecesOf(demo);
    const under = pieces.findIndex((piece) => piece.under);
    const places = placesInApp(demo);
    const name = places[under - 1];
    assert.equal(places[under].y, name.y + name.h);
    // No taller than the name needs, or there would be a gap between them.
    assert.ok((name.h - 1) * ROW < tallOf(pieces[under - 1], name.w) + GAP);
  }
});

test('each thing to ask for changes the page, and can be undone', () => {
  const demo = startDemo('coach', 'sell', 'Ana');
  for (const ask of ASKS) {
    const after = askFor(demo, ask);
    assert.notDeepEqual(after, demo, ask.id);
    assert.equal(after.name, 'Ana');
    assert.equal(changeDemo(after, { type: 'back', to: demo }), demo);
  }
});

test('the sample chat puts any price up, and says the new one', () => {
  const ask = ASKS.find(({ id }) => id === 'price')!;
  for (const price of [3, 20, 89, 99]) {
    const demo = { ...startDemo('baker', 'sell'), price };
    assert.equal(askFor(demo, ask).price, price + 5);
    assert.equal(answerTo(demo, ask), `It’s $${price + 5} now.`);
  }
  // Nothing is left to fill in, in any of them.
  for (const one of ASKS)
    assert.doesNotMatch(answerTo(startDemo('coach', 'sell'), one), /[{}]/);
});
