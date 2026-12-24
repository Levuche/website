import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lowercaseRedirect } from './lowercase-redirect.ts';

const to = (address: string, init?: RequestInit) =>
  lowercaseRedirect(new Request(address, init))?.headers.get('location') ??
  null;

test('a page address with capitals goes to the lower-case one', () => {
  const response = lowercaseRedirect(
    new Request('https://levuche.com/PRICING')
  );
  assert.equal(response?.status, 308);
  assert.equal(to('https://levuche.com/PRICING'), '/pricing');
  assert.equal(
    to('https://levuche.com/Docs/Guides/Own-Domain'),
    '/docs/guides/own-domain'
  );
});

test('the query keeps its capitals', () => {
  assert.equal(to('https://levuche.com/Pricing?ref=ABC'), '/pricing?ref=ABC');
});

test('lower-case pages, files, APIs and other methods pass through', () => {
  for (const address of [
    'https://levuche.com/',
    'https://levuche.com/pricing',
    'https://levuche.com/pricing?ref=ABC',
    'https://levuche.com/_next/static/chunks/A1b2.js',
    'https://levuche.com/_next/Data',
    'https://levuche.com/og/Pricing.png',
    'https://levuche.com/api/Contact',
    'https://levuche.com/cdn-cgi/Trace',
    'https://levuche.com//Evil',
    'https://levuche.com/blog/%C3%89t%C3%A9',
  ])
    assert.equal(to(address), null, address);
  assert.equal(to('https://levuche.com/PRICING', { method: 'POST' }), null);
});
