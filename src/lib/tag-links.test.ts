import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keepNumbersOutOfLinks, type Tagged } from './tag-links.ts';

const sent = (page: Tagged) =>
  (page.dataLayer ?? []).map((asked) => [...(asked as unknown[])]);

test('the ask to put a visitor’s numbers in links never reaches the tag', () => {
  const page: Tagged = {};
  keepNumbersOutOfLinks(page);
  // In the order the SDK asks (its tracking code, 1.18.0).
  page.gtag!('consent', 'default', { analytics_storage: 'denied' });
  page.gtag!('set', 'url_passthrough', true);
  page.gtag!('set', 'ads_data_redaction', true);
  page.gtag!('config', 'G-ABCD123456');
  assert.deepEqual(sent(page), [
    ['consent', 'default', { analytics_storage: 'denied' }],
    ['set', 'ads_data_redaction', true],
    ['config', 'G-ABCD123456'],
  ]);
  // Google's tag takes `arguments`, and passes over an array.
  assert.ok(page.dataLayer!.every((asked) => !Array.isArray(asked)));
});

test('it goes to the list the tag listens to by then', () => {
  const page: Tagged = { dataLayer: ['before'] };
  keepNumbersOutOfLinks(page);
  const heard: unknown[] = [];
  // As the tag does once it has loaded.
  page.dataLayer!.push = (...items) => heard.push(...items);
  page.gtag!('event', 'page_view');
  assert.equal(page.dataLayer![0], 'before');
  assert.equal(heard.length, 1);
});

test('a tag that is already there stays as it is', () => {
  const gtag = () => {};
  const page: Tagged = { gtag };
  keepNumbersOutOfLinks(page);
  assert.equal(page.gtag, gtag);
});
