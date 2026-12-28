import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addressFor,
  changeDemo,
  demoWords,
  dollars,
  saleOf,
  startDemo,
  startHref,
} from './demo.ts';
import { PEOPLE, PERSON_IDS, WANTS } from './people.ts';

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
  assert.deepEqual(demo.sections, WANTS.sell.sections);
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

test('every person starts from an example /dashboard lets through', () => {
  // These are pages on levuche.page: one that isn't there copies nothing.
  assert.deepEqual(
    PERSON_IDS.map((id) => Object.values(PEOPLE[id].startFrom)[0]),
    [
      'example-baker',
      'example-coach',
      'coaching/maths-made-kind',
      'example-music',
      'example-prints',
      'example-templates',
      'example-hair',
    ]
  );
  for (const id of PERSON_IDS) {
    const query = new URL(startHref(id), 'https://levuche.com').searchParams;
    const showcase = query.get('showcase');
    if (showcase) assert.match(showcase, /^example-[a-z]{1,30}$/);
    else assert.match(query.get('example') ?? '', /^[a-z]+\/[a-z0-9-]{1,80}$/);
  }
});
