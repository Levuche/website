import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arrive } from './arrive.ts';
import { changeDemo, demoWords, startDemo } from './demo.ts';

const open = async (search: string) =>
  (await arrive(search)).reduce(changeDemo, startDemo('baker', 'sell'));

test('an ad opens the page of the business it is about', async () => {
  const gym = await open('?for=gym&utm_source=meta&utm_campaign=us20');
  assert.equal(gym.person, 'gym');
  assert.equal(gym.layout, 'visit');
  assert.equal(demoWords(gym).name, 'Back Lot Gym');
});

test('an address can ask for a layout, and opens its own page in it', async () => {
  for (const [search, person, layout] of [
    ['?for=barber&layout=menu', 'barber', 'menu'],
    ['?for=house-cleaner&layout=menu', 'house-cleaner', 'menu'],
    ['?for=cafe', 'cafe', 'menu'],
    ['?for=candles&layout=menu', 'candles', 'menu'],
  ]) {
    const demo = await open(search);
    assert.equal(demo.person, person);
    assert.equal(demo.layout, layout);
    assert.ok(demo.sections.includes('list'), person);
  }
});

test('anything else changes nothing', async () => {
  for (const search of [
    '',
    '?for=',
    '?for=nobody',
    '?for=constructor',
    '?layout=menu',
    '?for=%3Cscript%3E',
  ])
    assert.deepEqual(await arrive(search), [], search);
  // A layout there isn't leaves the page in its own.
  assert.equal((await open('?for=gym&layout=toString')).layout, 'visit');
});
