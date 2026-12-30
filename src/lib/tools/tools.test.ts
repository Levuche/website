import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blocksOf } from '../home/blocks.ts';
import { keepHref, madePage } from '../home/hand-off.ts';
import { fetchPage } from '../home/niches/load.ts';
import { answerTo, type Calculator, type Once } from './calculator.ts';
import { CALCULATORS, type ToolSlug } from './calculators/index.ts';
import { demoOf } from './keep.ts';
import {
  amountIn,
  TOOL_CURRENCIES,
  toolCurrency,
  upTo,
  writeMoney,
  type ToolCurrency,
} from './money.ts';

const ONCE: Once = { amount: 9, text: '$9', currency: 'usd' };
const RUPEES: Once = { amount: 900, text: '₹900', currency: 'inr' };

const ask = (
  slug: ToolSlug,
  typed: Record<string, string> = {},
  currency: ToolCurrency = 'usd',
  once = ONCE
) => answerTo(CALCULATORS[slug] as Calculator, typed, currency, once);

const valueOf = (lines: { label: string; value: string }[], label: string) =>
  lines.find((line) => line.label === label)?.value;

test('what someone types becomes a number, or 0', () => {
  for (const [text, number] of [
    ['14', 14],
    ['$ 14.50', 14.5],
    ['1,284', 1284],
    ['1,28,400', 128400],
    ['2,5', 2.5],
    ['1,284.50', 1284.5],
    ['', 0],
    ['abc', 0],
    ['-5', 0],
    ['.', 0],
    ['9'.repeat(40), 1e9],
  ] as const)
    assert.equal(amountIn(text), number, text);
});

test('money reads as each currency writes it', () => {
  assert.equal(writeMoney(68, 'usd'), '$68');
  assert.equal(writeMoney(5.666, 'usd'), '$5.67');
  assert.equal(writeMoney(128400, 'inr'), '₹1,28,400');
  assert.equal(writeMoney(1284, 'inr'), '₹1,284');
  assert.equal(writeMoney(12.5, 'eur'), '€12.50');
  assert.equal(writeMoney(1524157875, 'usd'), '$1.52B');
  assert.equal(upTo(67.8), 68);
  assert.equal(upTo(0.1 + 0.2, 0.3), 0.3);
  assert.equal(upTo(93.75, 5), 95);
  assert.equal(toolCurrency('inr'), 'inr');
  assert.equal(toolCurrency('jpy'), 'usd');
});

test('a cake: what goes in, the hours and the profit', () => {
  const answer = ask('cake-price-calculator');
  assert.equal(answer.big, '$68');
  assert.equal(answer.under, 'About $5.67 a serving');
  assert.equal(valueOf(answer.parts!, 'Profit'), '$11.30');
  assert.match(answer.steps[2].how, /\$56\.50/);
  assert.match(answer.note, /\$22\.80/);
  const rupees = ask('cake-price-calculator', {}, 'inr');
  assert.equal(rupees.big, '₹1,284');
  assert.equal(rupees.under, 'About ₹107 a serving');
});

test('a tattoo: the price, the deposit and what the artist keeps', () => {
  const answer = ask('tattoo-price-calculator');
  assert.equal(answer.big, '$375');
  assert.match(answer.under, /\$95/);
  assert.equal(valueOf(answer.parts!, 'You keep'), '$210');
  assert.match(answer.note, /\$70 for each hour/);
  // A quarter of an hour in all: the smallest price they take.
  const small = ask('tattoo-price-calculator', { drawing: '0', inking: '.25' });
  assert.equal(small.big, '$80');
  // A deposit is never more than the price.
  const all = ask('tattoo-price-calculator', { deposit: '900' });
  assert.match(all.under, /\$375/);
});

test('art: three prices, and more for a business', () => {
  const answer = ask('art-commission-price-calculator');
  assert.equal(answer.big, '$210');
  assert.equal(valueOf(answer.rows!, 'A sketch'), '$84');
  assert.equal(valueOf(answer.rows!, 'Lines and flat color'), '$147');
  assert.equal(
    ask('art-commission-price-calculator', { business: 'yes' }).big,
    '$315'
  );
});

test('something handmade: the fees are in the price', () => {
  const answer = ask('handmade-price-calculator');
  assert.equal(answer.big, '$41');
  assert.equal(answer.under, '$36.90 is left after $4.10 in fees');
  assert.equal(valueOf(answer.rows!, 'For a shop that sells it on'), '$37');
  assert.match(answer.steps[0].how, /1\.25 hours at \$16/);
  assert.equal(answer.steps[0].value, '$29.50');
  // Fees of everything are left out, and the note says so.
  const silly = ask('handmade-price-calculator', { fees: '100' });
  assert.equal(silly.big, '$37');
  assert.match(silly.note, /smaller number/);
});

test('each month beside once', () => {
  const answer = ask('monthly-or-pay-once');
  assert.equal(answer.big, '$144');
  assert.equal(answer.under, '$135 more than $9 once');
  assert.match(answer.note, /from month 1/);
  const five = ask('monthly-or-pay-once', { monthly: '5', months: '6' });
  assert.equal(five.under, '$21 more than $9 once');
  assert.match(five.note, /from month 2/);
  const rupees = ask('monthly-or-pay-once', {}, 'inr', RUPEES);
  assert.equal(rupees.big, '₹11,988');
  assert.equal(rupees.under, '₹11,088 more than ₹900 once');
  const free = ask('monthly-or-pay-once', { monthly: '0' });
  assert.match(free.note, /nothing to save/);
  const short = ask('monthly-or-pay-once', { monthly: '3', months: '1' });
  assert.equal(short.under, '$6 less than $9 once');
  assert.match(short.note, /each month costs less/);
});

const ODD = ['', '0', 'abc', '-3', '1,284', '9'.repeat(30), '٣', '100'];

for (const slug of Object.keys(CALCULATORS) as ToolSlug[])
  test(`${slug}: any input gives a calm answer in every currency`, () => {
    const { fields } = CALCULATORS[slug] as Calculator;
    for (const currency of Object.keys(TOOL_CURRENCIES) as ToolCurrency[])
      for (const typed of ODD) {
        const everywhere = Object.fromEntries(
          fields
            .filter(({ kind }) => kind !== 'choice' && kind !== 'tick')
            .map(({ id }) => [id, typed])
        );
        const each = fields.map(({ id }) => ({ [id]: typed }));
        for (const one of [everywhere, ...each]) {
          const answer = ask(slug, one, currency);
          const said = JSON.stringify(answer);
          assert.doesNotMatch(said, /NaN|Infinity|undefined|-[$€£₹]|[$€£₹]-/);
          for (const { amount } of [
            ...(answer.parts ?? []),
            ...(answer.bars ?? []),
          ])
            assert.ok(amount >= 0, `${slug} ${said}`);
        }
      }
  });

for (const slug of Object.keys(CALCULATORS) as ToolSlug[])
  test(`${slug}: the page it becomes says the answer`, async () => {
    const { page, big } = ask(slug, {}, 'inr', RUPEES);
    if (page.group) await fetchPage(page.group, page.person);
    const demo = demoOf(page, 'Asha');
    const said = JSON.stringify(blocksOf(demo));
    if (slug !== 'monthly-or-pay-once') assert.ok(said.includes(big), said);
    assert.ok(said.includes('Asha'));
    // Nothing on it is still in the made-up person's dollars.
    assert.doesNotMatch(said, /\$\d/);
    assert.equal(madePage(demo).named, true);
    assert.equal(madePage(demo).address, 'asha');
    // The app takes at most this many letters (its src/lib/home-start.ts).
    assert.ok(keepHref(demo).length < 24000);
  });
