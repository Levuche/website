import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DESCRIPTION_LIMIT,
  fitDescription,
  keepsSiteSuffix,
  TITLE_LIMIT,
} from './seo-fit.ts';

test('a description that fits stays as written', () => {
  assert.equal(
    fitDescription('  Short guides to your page.  '),
    'Short guides to your page.'
  );
});

test('a long description keeps its first whole sentences (website#520)', () => {
  const first =
    'Connect a domain you already own, like yourname.com, so your page opens there instead of on levuche.page.';
  const second =
    'It takes a few minutes at the company you bought the domain from, and your levuche.page address keeps working too.';
  const text = fitDescription(`${first} ${second} A third sentence.`);
  assert.equal(text, first);
  assert.ok(text.length <= DESCRIPTION_LIMIT);
});

test('one long sentence is cut at a word', () => {
  const text = fitDescription(`${'word '.repeat(60)}end.`);
  assert.ok(text.length <= 155);
  assert.ok(text.endsWith('…'));
});

test('a title keeps " | Levuche" only while it fits (website#519)', () => {
  assert.equal(keepsSiteSuffix('Pricing', 'Levuche'), true);
  const long = 'Website for yoga and fitness teachers: classes, bookings';
  assert.equal(`${long} | Levuche`.length > TITLE_LIMIT, true);
  assert.equal(keepsSiteSuffix(long, 'Levuche'), false);
});
