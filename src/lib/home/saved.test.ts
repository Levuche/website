import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changeDemo, startDemo, type Demo } from './demo.ts';
import { isKnown } from './everyone.ts';
import { lookOf } from './looks.ts';
import { fromSaved, savedAs, toSave } from './saved.ts';

const mine = (): Demo => {
  let demo = startDemo('coach', 'book', 'Ana’s Gym');
  for (const [field, text] of [
    ['title', 'Six weeks'],
    ['tagline', 'Lift with me.'],
    ['body', 'Three days a week.'],
  ] as const)
    demo = changeDemo(demo, { type: 'type', field, text });
  demo = changeDemo(demo, { type: 'price', price: 45 });
  demo = changeDemo(demo, { type: 'layout', layout: 'poster' });
  demo = changeDemo(demo, { type: 'switch', section: 'video' });
  return changeDemo(demo, {
    type: 'yours',
    yours: { page: '#102030', button: '#ffb627', heading: 'anton' },
  });
};

test('a page comes back just as it was made', async () => {
  const demo = mine();
  assert.deepEqual(await fromSaved(toSave(demo)), demo);
});

test('whoever it began with and its look are fetched again', async () => {
  assert.equal(isKnown('dog-trainer'), false);
  // As a tab that was loaded again has it: nothing of theirs is here yet.
  const saved = JSON.stringify({
    v: 1,
    demo: { ...mine(), person: 'dog-trainer', look: 'matcha' },
  });
  const demo = await fromSaved(saved);
  assert.equal(demo?.person, 'dog-trainer');
  assert.equal(demo?.name, 'Ana’s Gym');
  assert.equal(lookOf('matcha').label, 'Matcha');
});

test('what can’t be read or made leaves the page it starts with', async () => {
  const saved = (change: object, v = 1) =>
    JSON.stringify({ v, demo: { ...mine(), ...change } });
  for (const text of [
    '',
    'null',
    '[]',
    '{"v":1}',
    saved({}, 0),
    saved({ person: 'nobody' }),
    saved({ person: 'constructor' }),
    saved({ layout: 'toString' }),
    saved({ want: 'nothing' }),
    saved({ price: '20' }),
    saved({ price: -1 }),
    saved({ sections: ['profile', 'gone'] }),
    saved({ sections: null }),
  ])
    assert.equal(await fromSaved(text), null, text);
  // Colors that aren't colors: the page comes back in its own look.
  const demo = await fromSaved(
    saved({ yours: { page: 'url(x)', button: '#fff', heading: 'anton' } })
  );
  assert.equal(demo?.look, 'own');
  assert.equal(demo?.yours, null);
});

test('each page and each ad has a place of its own', () => {
  const home = savedAs('/', '');
  // An ad's own marks change with every click, and say nothing about it.
  assert.equal(savedAs('/', '?utm_source=meta&fbclid=1'), home);
  const places = [
    home,
    savedAs('/', '?for=gym'),
    savedAs('/', '?for=barber'),
    savedAs('/', '?for=barber&layout=menu'),
    savedAs('/india', ''),
    savedAs('/india/hi', ''),
  ];
  assert.equal(new Set(places).size, places.length);
  assert.equal(
    savedAs('/', '?for=gym&utm_campaign=us20'),
    savedAs('/', '?for=gym')
  );
});
