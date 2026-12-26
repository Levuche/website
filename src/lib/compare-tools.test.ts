import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareTools } from './compare-tools.ts';

const record = {
  name: 'Example Tool',
  price: '$5 a month',
  free: 'Yes, with links only',
  fee: '3%',
  domain: 'On the paid plan',
  checked: '1 Jan 2027',
  link: 'https://levuche.com/blog/compare/example-tool',
  order: 1,
};

test('a record becomes a row, with a link on this site', () => {
  assert.deepEqual(compareTools([record]), [
    {
      name: 'Example Tool',
      price: '$5 a month',
      free: 'Yes, with links only',
      fee: '3%',
      domain: 'On the paid plan',
      checked: '1 Jan 2027',
      href: '/blog/compare/example-tool',
    },
  ]);
});

test('a price with no check date is left out', () => {
  assert.deepEqual(compareTools([{ ...record, checked: ' ' }]), []);
  assert.deepEqual(compareTools([{ ...record, name: undefined }]), []);
});

test('a link off this site is dropped, and the row stays', () => {
  const [row] = compareTools([{ ...record, link: 'https://example.com/x' }]);
  assert.equal(row?.href, null);
  assert.equal(compareTools([{ ...record, link: '' }])[0]?.href, null);
});
