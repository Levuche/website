import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { blocksOf } from '../home/blocks.ts';
import { keepHref, madePage } from '../home/hand-off.ts';
import { GROUPS } from '../home/niches/index.ts';
import { fetchPage } from '../home/niches/load.ts';
import { PEOPLE } from '../home/people.ts';
import {
  answerTo,
  currencyFor,
  currencyIn,
  startOf,
  withFacts,
  writeRows,
  type Calculator,
  type Once,
} from './calculator.ts';
import { reviewLink } from './calculators/google-review.ts';
import { STYLES } from './calculators/bio-fonts.ts';
import { CALCULATORS, type ToolSlug } from './calculators/index.ts';
import { SYMBOLS } from './calculators/bio-symbols.ts';
import { signs } from './calculators/character-count.ts';
import { onceCodes } from './calculators/coupon-codes.ts';
import { asTag } from './calculators/hashtag-ideas.ts';
import { WORK_OPTIONS } from './calculators/trades.ts';
import { SALES_CHECKS } from './sales-check.ts';
import { mainColors, partOf, type Seen } from './pictures.ts';
import { contrast } from '../home/color.ts';
import { kindle } from './calculators/ebook-royalty.ts';
import { formatPost } from './calculators/post-formatter.ts';
import { APPS } from './calculators/safe-zones.ts';
import { chatName } from './calculators/chat-links.ts';
import { channelOf, videoOf } from './calculators/youtube-links.ts';
import { moment } from './calculators/calendar-link.ts';
import { COUNTRIES } from './calculators/whatsapp-link.ts';
import { roughly } from './calculators/followers-needed.ts';
import { countIn, shortCount } from './calculators/media-kit.ts';
import { TOOLS_ABOUT, toolsAbout } from './about.ts';
import { askFor, feeOf } from './calculators/company-fees.ts';
import { asTitle } from './calculators/podcast-names.ts';
import { lasting } from './calculators/words-to-minutes.ts';
import {
  companyFees,
  etsyCountries,
  isOld,
  NO_FACTS,
  oldest,
  sellingSites,
  type Facts,
} from './facts.ts';
import { demoOf } from './keep.ts';
import { PAGE_CHECKS } from './page-check.ts';
import { TOOL_NAMES } from './names.ts';
import { relatedTools, TOOLS, toolsForExample } from './pages/index.ts';
import { TITLE_LIMIT } from '../seo-fit.ts';
import { COMPANY_TOOLS } from './company-tools.ts';
import { shortAddress, webAddress } from './web-address.ts';
import {
  amountIn,
  TOOL_CURRENCIES,
  toolCurrency,
  upTo,
  writeMoney,
  type ToolCurrency,
} from './money.ts';

const ONCE: Once = {
  amount: 9,
  text: '$9',
  currency: 'usd',
  dollars: '$9',
};
const RUPEES: Once = {
  amount: 900,
  text: '₹900',
  currency: 'inr',
  dollars: '$9',
};

const ask = (
  slug: ToolSlug,
  typed: Record<string, string> = {},
  currency: ToolCurrency = 'usd',
  once = ONCE,
  name = '',
  facts = NO_FACTS
) => {
  const calculator = withFacts(CALCULATORS[slug], facts);
  return answerTo(
    calculator,
    typed,
    currencyIn(calculator, typed, currencyFor(calculator, currency, once)),
    once,
    name,
    facts
  );
};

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
  // No fees: nothing is said about any.
  const free = ask('handmade-price-calculator', { fees: '0' });
  assert.equal(free.big, '$37');
  assert.doesNotMatch(JSON.stringify(free), /\$0 in fees|has to grow/);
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

test('a price list: as typed, to copy and on the page', () => {
  const items = writeRows([
    { name: 'Gel manicure', price: '700' },
    { name: ' Nail art ', price: '150', note: 'for each nail' },
    { name: '', price: '99' },
    { name: 'Bridal mehendi', price: '5000', from: 'yes' },
  ]);
  const answer = ask(
    'price-list-maker',
    { items },
    'inr',
    RUPEES,
    'Asha Nails'
  );
  assert.equal(
    answer.copy,
    [
      '*Asha Nails*',
      'Gel manicure: ₹700',
      'Nail art: ₹150 (for each nail)',
      'Bridal mehendi: From ₹5,000',
    ].join('\n')
  );
  assert.equal(answer.big, '3 prices');
  assert.equal(answer.under, '₹150 to ₹5,000');
  // No price is no price, never ₹0, and words stay words.
  const words = ask('price-list-maker', {
    items: writeRows([{ name: 'Repair' }, { name: 'Tuning', price: 'Ask me' }]),
  });
  assert.equal(words.copy, 'Repair\nTuning: Ask me');
  assert.match(words.note, /One line has no price/);
  const many = Array.from({ length: 20 }, (_, at) => ({ name: `Cut ${at}` }));
  const most = ask('price-list-maker', { items: writeRows(many) });
  assert.equal(most.big, '12 prices');
  assert.equal(ask('price-list-maker', { items: '[]' }).copy, '');
});

test('a WhatsApp link: digits only, with the country’s code', () => {
  const link = (phone: string, currency: ToolCurrency = 'inr', message = '') =>
    ask('whatsapp-link-maker', { phone, message }, currency).copy;
  assert.equal(
    link('098765 43210', 'inr', 'Hi, is Saturday free?'),
    'https://wa.me/919876543210?text=Hi%2C%20is%20Saturday%20free%3F'
  );
  for (const same of [
    '98765 43210',
    '+91 98765-43210',
    '0091 98765 43210',
    '919876543210',
  ])
    assert.equal(link(same), 'https://wa.me/919876543210', same);
  // A number that starts with its own country's code keeps all of it.
  assert.equal(link('91234 56789'), 'https://wa.me/919123456789');
  assert.equal(link('07700 900123', 'gbp'), 'https://wa.me/447700900123');
  assert.equal(link('(555) 010-1234', 'usd'), 'https://wa.me/15550101234');
  const italy = CALCULATORS['whatsapp-link-maker'].fields[0].options!.find(
    ([, label]) => label.startsWith('Italy')
  )![0];
  assert.equal(
    ask('whatsapp-link-maker', {
      country: italy,
      phone: '06 1234 5678',
      message: '',
    }).copy,
    'https://wa.me/390612345678'
  );
  for (const wrong of ['12345', 'call me', '98765x43210', '9'.repeat(16), '+'])
    assert.equal(link(wrong), '', wrong);
  assert.equal(
    ask('whatsapp-link-maker', { phone: '123' }).big,
    'Check the number'
  );
  assert.equal(ask('whatsapp-link-maker').link, undefined);
});

test('a page from a name and a few links', async () => {
  const links = writeRows(
    ['Shop', '', 'Book', 'Watch', 'Read', 'Give', 'Join', 'One too many'].map(
      (name) => ({ name })
    )
  );
  const answer = ask(
    'link-in-bio-page-maker',
    { links, work: 'tour-guide', look: 'night', line: 'Walks at dusk.' },
    'usd',
    ONCE,
    'Asha Bakes'
  );
  assert.equal(answer.big, 'asha-bakes.levuche.page');
  assert.equal(answer.page.group, 'travel');
  await fetchPage('travel', 'tour-guide');
  const demo = demoOf(answer.page, 'Asha Bakes');
  assert.equal(demo.look, 'night');
  const said = JSON.stringify(blocksOf(demo));
  for (const word of ['Walks at dusk.', 'Shop', 'Watch', 'Give'])
    assert.ok(said.includes(word), word);
  assert.doesNotMatch(said, /One too many/);
  // Any name has an address, in any script.
  for (const name of ['आशा', 'Bernadette’s '.repeat(5), '🍰'])
    assert.match(
      ask('link-in-bio-page-maker', {}, 'usd', ONCE, name).big,
      /^[a-z0-9-]+\.levuche\.page$/,
      name
    );
  // Someone who isn't on the list any more.
  assert.equal(
    ask('link-in-bio-page-maker', { work: 'x' }).page.person,
    'baker'
  );
});

test('a media kit: short numbers, true prices', () => {
  const answer = ask(
    'media-kit-maker',
    {
      apps: writeRows([
        { app: 'Instagram', count: '12,400' },
        { app: 'YouTube', count: '3.9K' },
      ]),
      views: '5200',
      month: 'January 2027',
      packages: writeRows([
        { name: 'One reel', price: '250' },
        { name: 'A post' },
      ]),
      email: 'asha@example.com',
    },
    'usd',
    ONCE,
    'Asha'
  );
  assert.equal(answer.big, '16.3K');
  const [numbers, rates] = answer.lists!;
  assert.deepEqual(
    numbers.items.slice(0, 3).map(({ value }) => value),
    ['12.4K', '3.9K', '5.2K']
  );
  assert.deepEqual(
    rates.items.map(({ value }) => value),
    ['$250', 'On request']
  );
  assert.match(answer.copy, /Numbers from January 2027/);
  assert.match(answer.copy, /asha@example\.com/);
  // The address is for the paper and the copy: a page takes none.
  const demo = demoOf({ ...answer.page, group: null, person: 'baker' }, 'Asha');
  assert.doesNotMatch(JSON.stringify(blocksOf(demo)), /asha@example/);
  assert.equal(shortCount(999950), '1M');
  assert.equal(shortCount(countIn('1.2m')), '1.2M');
  // Followers come before facts when there are more than a kit holds.
  const full = ask('media-kit-maker', {
    apps: writeRows(['A', 'B', 'C', 'D'].map((app) => ({ app, count: '10' }))),
    facts: writeRows(['x', 'y', 'z'].map((label) => ({ label, value: '1%' }))),
  });
  assert.equal(full.lists![0].items.length, 6);
  assert.match(full.note, /last 2 are left out/);
});

test('a page of links: what passes, and three things to fix', () => {
  const answer = ask('link-in-bio-checker');
  assert.equal(answer.big, '7 of 10');
  assert.equal(answer.label, 'A sample page has');
  assert.equal(answer.lists![0].items.length, 3);
  // What can't be told from outside isn't counted.
  const drawn = ask('link-in-bio-checker', {
    price: 'unsure',
    few: 'unsure',
    share: 'yes',
  });
  assert.equal(drawn.big, '7 of 8');
  assert.equal(drawn.label, 'Your page has');
  assert.match(drawn.note, /couldn’t tell 2 of them/);
  // What to do is about what failed, then what can't be told, and no other.
  assert.deepEqual(
    drawn.steps.map(({ title }) => title),
    [
      'Pictures have words for people who can’t see them',
      'A price is beside what you sell',
      'Eight links or fewer, or in groups',
    ]
  );
  const all = Object.fromEntries(PAGE_CHECKS.map((id) => [id, 'yes']));
  const good = ask('link-in-bio-checker', all);
  assert.equal(good.big, '10 of 10');
  assert.equal(good.under, 'Nothing to fix here');
  assert.deepEqual(
    good.steps.map(({ title }) => title),
    ['All ten are there']
  );
  const none = Object.fromEntries(PAGE_CHECKS.map((id) => [id, 'unsure']));
  assert.equal(ask('link-in-bio-checker', none).big, '0 of 0');
  // The page has what was missing.
  assert.ok(answer.page.sections.includes('product'));
});

// Made up: the real ones are in Buildbase, never here.
const DAY = { checked: '1 January 2027' };
const FEES: Facts = {
  etsy: etsyCountries([
    {
      place: 'United States',
      currency: 'USD',
      listing: 0.5,
      sale: '10',
      payment: 4,
      payment_fixed: 0.5,
      ads: 20,
      ads_less: 10,
      ads_most: 50,
      ...DAY,
    },
    {
      place: 'India',
      currency: 'inr',
      listing: 40,
      sale: 10,
      payment: 4,
      payment_fixed: 10,
      operating: 1,
      ads: 20,
      ads_less: 10,
      ads_most: 5000,
      ...DAY,
    },
  ]),
  sites: sellingSites([
    { name: 'Free Shop', plan: 'Free', percent: 10, ...DAY },
    { name: 'Studio', plan: '$25 a month', monthly: 25, ...DAY },
    { name: 'Market', percent: 12, fixed: 0.5, cards: 'included', ...DAY },
  ]),
  companies: [],
  card: { percent: 3, fixed: 0.3 },
  old: false,
};
const COMPANY = {
  tool: 'paypal-fee-calculator',
  name: 'Example',
  label: 'A button',
  currency: 'usd',
  percent: 10,
  ...DAY,
};
const ofCompany = (...records: Record<string, unknown>[]): Facts => ({
  ...NO_FACTS,
  companies: companyFees(
    records.map((record) => ({ ...COMPANY, ...record })),
    COMPANY.tool
  ),
});

test('a fee that can’t be read, or has no date, leaves its record out', () => {
  assert.equal(FEES.etsy.length, 2);
  const [, india] = FEES.etsy;
  for (const wrong of [
    { ...india, checked: '' },
    { ...india, currency: 'jpy' },
    { ...india, sale: 'ten' },
    { ...india, sale: '' },
    { ...india, place: ' ' },
  ])
    assert.deepEqual(etsyCountries([wrong]), []);
  assert.deepEqual(sellingSites([{ name: 'A', percent: -1, ...DAY }]), []);
  assert.deepEqual(sellingSites([{ name: 'A', percent: 1 }]), []);
  const now = new Date('2027-02-10T00:00:00Z');
  assert.equal(isOld(['1 January 2027'], now), false);
  assert.equal(isOld(['1 January 2027', '1 December 2026'], now), true);
  assert.equal(isOld(['soon'], now), true);
  assert.equal(
    oldest(['1 January 2027', '30 December 2026']),
    '30 December 2026'
  );
});

test('one Etsy sale: each fee, to the cent, and what is left', () => {
  const sale = (typed = {}, currency: ToolCurrency = 'usd') =>
    ask('etsy-fee-calculator', typed, currency, ONCE, '', FEES);
  // 35 in all, less 0.50, 3.50 and 1.40 + 0.50.
  const answer = sale();
  assert.equal(answer.big, '$29.10');
  assert.equal(answer.under, '$12.10 after your own costs');
  assert.equal(valueOf(answer.parts!, 'Taking the payment'), '$1.90');
  assert.match(answer.note, /1 January 2027/);
  assert.equal(sale({ ad: 'yes' }).big, '$22.10');
  // An ad never costs more than the most it can.
  assert.equal(
    valueOf(sale({ ad: 'yes', price: '995' }).parts!, 'The ad'),
    '$50'
  );
  // A visitor in India starts there, in rupees: 1,600 less 40, 160, 74, 16.
  const india = sale({}, 'inr');
  assert.equal(india.big, '₹1,310');
  assert.equal(valueOf(india.parts!, 'Operating fee'), '₹16');
  assert.equal(india.page.made.price, '₹1,500');
  // Another country's money comes with the country.
  assert.equal(sale({ country: '1' }).big, '₹1,310');
  assert.equal(sale({ price: '1', shipping: '0' }).big, '$0.14 short');
  assert.match(sale({ price: '0', shipping: '0' }).big, /^\$0\.50 short$/);
  // With no fees known, they type them.
  const typed = ask('etsy-fee-calculator', { share: '10', fixed: '1' });
  assert.equal(typed.big, '$30.50');
  assert.equal(typed.label, 'You keep');
  // Until then, nothing says what they keep.
  const blank = ask('etsy-fee-calculator');
  assert.equal(blank.label, 'Before fees');
  assert.match(blank.under, /^Type your fees/);
});

test('what a month leaves, the best first, whoever that is', () => {
  const month = (typed = {}, facts = FEES) =>
    ask('selling-fees-compared', typed, 'inr', ONCE, '', facts);
  const values = (answer: ReturnType<typeof month>) =>
    answer.lists![0].items.map(({ label, value }) => `${label} ${value}`);
  // $20 less 0.90 for the card; Levuche takes 1 of it until the year's limit.
  assert.deepEqual(values(month()), [
    'Levuche, $9 once $181',
    'Free Shop, Free $171',
    'Market $171',
    'Studio, $25 a month $166',
  ]);
  const many = month({ sales: '40' });
  assert.equal(values(many)[0], 'Levuche, $9 once $751.58');
  assert.equal(month().under, 'With Levuche ($9 once)');
  assert.equal(month().steps[0].value, '$18.10');
  // It says so when somewhere else is better, and from when.
  const cheap = {
    ...FEES,
    sites: sellingSites([{ name: 'Flat', monthly: 11, ...DAY }]),
  };
  assert.match(
    month({}, cheap).note,
    /^From 12 sales a month, Flat leaves the most/
  );
  assert.equal(month({ sales: '20' }, cheap).under, 'With Flat');
  const mine = month({ monthly: '5', share: '2' }, NO_FACTS);
  assert.ok(values(mine).some((one) => one.startsWith('What you use now')));
  // Alone in the list, Levuche isn't the best of anything.
  assert.equal(month({}, NO_FACTS).label, 'Left from 10 sales a month');
  const now = month({ monthly: '0', share: '0' }, NO_FACTS);
  assert.equal(now.label, 'Most left from 10 sales a month');
  assert.equal(now.under, 'With what you use now');
  assert.doesNotMatch(now.note, /Type what you use now/);
});

test('a photo session: every hour, the gear, and two other lengths', () => {
  const answer = ask('photo-session-price-calculator');
  // 5 hours at $40 and $25 of costs, with 20% for the gear.
  assert.equal(answer.big, '$270');
  assert.equal(answer.under, 'About $13.50 a photo, for 20');
  assert.equal(valueOf(answer.rows!, 'Half as long'), '$175');
  assert.equal(valueOf(answer.rows!, 'Twice as long'), '$465');
  assert.match(answer.note, /for 1 hour and work for 5\./);
  assert.equal(ask('photo-session-price-calculator', {}, 'inr').big, '₹6,000');
});

test('coaching: a year’s needs over the sessions there are', () => {
  const answer = ask('coaching-price-calculator');
  // $3,200 a month over 8 sessions in each of 46 weeks.
  assert.equal(answer.big, '$105');
  assert.equal(answer.under, '$70 for each hour you work');
  assert.equal(valueOf(answer.rows!, '6 sessions together'), '$570');
  assert.match(answer.note, /\$1,610 a month/);
  const none = ask('coaching-price-calculator', { sessions: '0' });
  assert.equal(none.big, '$0');
  assert.match(none.under, /^Add how many sessions/);
  // No package: nothing is said about one.
  const single = ask('coaching-price-calculator', { pack: '1' });
  assert.doesNotMatch(JSON.stringify(single), /sessions together|own pace/);
});

test('a digital product: among the others, then against the hours', () => {
  const find = (typed = {}) => ask('digital-product-price-finder', typed);
  assert.equal(find().big, '$27');
  assert.equal(find().under, 'Others like it cost $15 to $39');
  assert.equal(valueOf(find().rows!, 'Sales that pay for your time'), '19');
  assert.equal(find({ beside: 'less' }).big, '$15');
  assert.equal(find({ beside: 'more' }).big, '$39');
  // The boxes the wrong way round, and one of them empty.
  assert.equal(find({ low: '39', high: '15' }).big, '$27');
  assert.equal(find({ low: '' }).big, '$39');
  // Nothing like it: the hours over the copies.
  const alone = find({ low: '', high: '' });
  assert.equal(alone.big, '$10');
  assert.equal(alone.under, 'Enough to pay for your time');
  assert.match(find({ copies: '10' }).note, /it needs \$50/);
});

test('videos for a brand: the work, then what they may do with it', () => {
  const rate = (typed = {}) => ask('ugc-rate-calculator', typed);
  assert.equal(rate().big, '$450');
  assert.equal(rate().under, '$150 a video');
  assert.equal(rate({ ads: 'none' }).big, '$360');
  assert.equal(rate({ ads: 'year' }).big, '$720');
  assert.equal(rate({ raw: 'yes', rush: 'yes' }).big, '$650');
  assert.match(rate().copy, /^3 videos: \$450\nWith 30 days of ads$/);
});

test('bio fonts: each style, and what has none', () => {
  const style = (name: string, text: string) =>
    STYLES.find(([one]) => one === name)![1](text);
  assert.equal(style('Bold', 'Az 09'), '𝗔𝘇 𝟬𝟵');
  assert.equal(style('Outlined', 'CHNPQRZ a1'), 'ℂℍℕℙℚℝℤ 𝕒𝟙');
  assert.equal(style('Small capitals', 'Hey'), 'ʜᴇʏ');
  assert.equal(style('In circles', 'a01'), 'ⓐ⓪①');
  assert.equal(style('Wide', 'a b'), 'ａ\u3000ｂ');
  assert.equal(style('Crossed out', 'ab'), 'a\u0336b\u0336');
  for (const [name, write] of STYLES) {
    assert.equal(
      write('é ñ ह 😀')
        .replace(/[\u3000\u0336]/g, ' ')
        .replace(/ +/g, ' '),
      'é ñ ह 😀',
      name
    );
    // Every letter and number comes out as something, and none is a gap.
    assert.doesNotMatch(
      write('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'),
      /\p{Cn}/u,
      name
    );
  }
  assert.match(ask('bio-fonts', { words: 'Café' }).note, /stay plain/);
  assert.doesNotMatch(ask('bio-fonts').note, /stay plain/);
});

test('podcast names: ten, all different, with the topic as a title', () => {
  assert.equal(asTitle('the art of  sourdough'), 'The Art of Sourdough');
  assert.equal(asTitle('F1 and me'), 'F1 and Me');
  for (const kind of ['clear', 'playful', 'story']) {
    const [names, hosted] = ask('podcast-name-ideas', { kind }).lists!;
    assert.equal(new Set(names.items.map(({ label }) => label)).size, 10);
    assert.ok(names.items.every(({ label }) => label.includes('Gardening')));
    assert.equal(hosted.items.length, 0);
  }
  const mine = ask('podcast-name-ideas', { host: 'asha', topic: 'tea' });
  assert.equal(mine.lists![1].items[0].label, 'Tea With Asha');
  assert.equal(mine.under, 'And 12 more below');
  // Which ones a phone cuts.
  const long = ask('podcast-name-ideas', { topic: 'competitive dog grooming' });
  assert.match(long.lists![0].items[0].note!, /letters, so it’s cut/);
});

test('a month of YouTube ads, and the sales that match it', () => {
  const pay = (typed = {}) => ask('youtube-money-calculator', typed);
  assert.equal(pay().big, '$155');
  assert.equal(valueOf(pay().rows!, 'In a year'), '$1,860');
  assert.equal(valueOf(pay().rows!, 'Sales a month at $19 to match'), '9');
  assert.match(pay().note, /one sale in every 16,666 views/);
  assert.equal(pay({ shorts: '' }).big, '$150');
  assert.equal(pay({ shorts: '' }).parts!.length, 1);
  assert.equal(
    valueOf(pay({ price: '0' }).rows!, 'Sales a month at $0 to match'),
    'None yet'
  );
});

test('six bios: they fit, and an empty box leaves no gap', () => {
  const bios = (typed = {}) =>
    ask('instagram-bio-generator', typed).lists![0].items.map(
      ({ label }) => label
    );
  assert.equal(
    bios()[0],
    'I make cakes for small weddings in Leeds.\nBaked the same morning.\nOrder below'
  );
  assert.equal(bios()[2], 'Cakes for small weddings · Leeds · Order below');
  assert.equal(
    bios({ does: 'teach', what: 'beginners to sew', where: 'online' })[4],
    'Teaching beginners to sew online\nOrder below'
  );
  for (const does of ['make', 'teach', 'coach', 'help'])
    assert.equal(new Set(bios({ does })).size, 6, does);
  const few = ask('instagram-bio-generator', { proof: '', where: '' });
  const left = few.lists![0].items.map(({ copy }) => copy);
  assert.equal(new Set(left).size, left.length);
  assert.equal(few.under, 'Four bios to copy below');
  for (const bio of bios({ where: '', proof: '', ask: '' }))
    assert.doesNotMatch(bio, /^\n|\n$|\n\n|· *$|undefined| $/);
  const long = ask('instagram-bio-generator', {
    what: 'c'.repeat(70),
    where: 'w'.repeat(40),
    proof: 'p'.repeat(60),
  });
  assert.match(long.lists![0].items[0].note!, /too many$/);
  assert.match(long.note, /takes 150 letters/);
});

test('a Google review link: only Google’s own, and whether it opens the box', () => {
  const id = 'ChIJgUbEo8cfqokR5lP9_Wh_DaM';
  const box = `https://search.google.com/local/writereview?placeid=${id}`;
  for (const same of [id, ` ${id} `, box, box.replace('https://', '')])
    assert.deepEqual(reviewLink(same), { href: box, writes: true }, same);
  const short = 'https://g.page/r/CabcD_12-x/review';
  for (const same of [short, 'g.page/r/CabcD_12-x', `${short.slice(0, -6)}`])
    assert.deepEqual(reviewLink(same), { href: short, writes: true }, same);
  assert.equal(reviewLink('https://maps.app.goo.gl/abc')!.writes, false);
  for (const wrong of [
    'hello',
    'https://example.com/g.page/r/x/review',
    'https://g.page.example.com/r/x/review',
    'https://www.google.com/url?q=https://example.com',
    'https://google.com@example.com/maps/x',
    'javascript:alert(1)',
    'https://g.page/',
  ])
    assert.equal(reviewLink(wrong), null, wrong);
  const answer = ask('google-review-link-generator', { link: id });
  assert.equal(answer.link!.href, box);
  assert.ok(answer.copy.endsWith(`\n${box}`));
  assert.equal(ask('google-review-link-generator').link, undefined);
  assert.equal(
    ask('google-review-link-generator', { link: 'x' }).big,
    'That isn’t a review link'
  );
});

test('a link in a chat: what is missing, what is cut, and the tags', () => {
  const see = (typed = {}) => ask('link-preview-checker', typed);
  assert.equal(see().big, 'Ready to share');
  assert.match(see().label, /sample/);
  assert.doesNotMatch(see().copy, /og:image/);
  const mine = see({
    address: 'https://www.asha.example.com/cakes',
    title: 'Tea & "cake"',
    text: 'Made on Fridays.',
    picture: 'https://asha.example.com/a.png',
  });
  assert.equal(mine.big, 'Ready to share');
  assert.equal(mine.label, 'Your link');
  assert.equal(mine.card!.host, 'asha.example.com');
  assert.match(mine.copy, /content="Tea &amp; &quot;cake&quot;"/);
  assert.match(mine.copy, /og:image" content="https:\/\/asha/);
  const none = see({ title: '', text: '', picture: '' });
  assert.equal(none.big, '3 things to fix');
  assert.equal(none.copy, '');
  assert.equal(
    see({ title: 'a'.repeat(61), picture: 'javascript:alert(1)' }).card!
      .picture,
    ''
  );
});

test('an address as people type it, and what isn’t one', () => {
  assert.equal(webAddress('asha.com/cakes')!.href, 'https://asha.com/cakes');
  assert.equal(webAddress('http://asha.com')!.href, 'http://asha.com/');
  assert.equal(shortAddress(webAddress('https://www.asha.com/')!), 'asha.com');
  for (const wrong of [
    '',
    'asha',
    'my page.com',
    'javascript:alert(1)',
    'https://asha@example.com',
    'http://127.0.0.1',
    'mailto:asha@example.com',
  ])
    assert.equal(webAddress(wrong), null, wrong);
});

test('a code for a link: how big, and what it holds', () => {
  const code = (typed = {}) => ask('link-qr-code-maker', typed);
  assert.equal(code().big, 'At least 5 cm wide');
  assert.equal(code().link, undefined);
  assert.equal(code({ far: '150' }).big, 'At least 15 cm wide');
  assert.equal(code({ far: '0' }).big, 'At least 2 cm wide');
  const mine = code({ link: 'asha.com/cakes' });
  assert.equal(mine.link!.href, 'https://asha.com/cakes');
  assert.equal(mine.print!.code, 'https://asha.com/cakes');
  assert.equal(mine.print!.wide, 9);
  const window = code({ link: 'asha.com/cakes', far: '200' });
  assert.equal(window.print!.wide, 17);
  assert.match(window.note, /room for a code of about 12 cm/);
  assert.match(code({ link: 'asha' }).under, /isn’t whole/);
});

test('a business card: what a phone reads, whatever is typed', () => {
  const card = (typed = {}, name = '') =>
    ask('digital-business-card-maker', typed, 'usd', ONCE, name);
  assert.equal(card().link, undefined);
  assert.equal(card().copy, '');
  const mine = card(
    {
      role: 'Cakes; bread, buns',
      phone: '+44 (0)20 7946 0000',
      email: 'asha@example.com',
      site: 'asha.com',
    },
    'Asha Rao'
  );
  assert.equal(
    mine.link!.href,
    [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Rao;Asha;;;',
      'FN:Asha Rao',
      'TITLE:Cakes\\; bread\\, buns',
      'TEL;TYPE=CELL:+4402079460000',
      'EMAIL:asha@example.com',
      'URL:https://asha.com/',
      'END:VCARD',
    ].join('\r\n')
  );
  // A line of its own can't be slipped in.
  const odd = card({ role: 'a\nTEL:123' }, 'Asha');
  assert.doesNotMatch(odd.link!.href, /\nTEL/);
  assert.match(card({ email: 'asha@' }, 'Asha').note, /email isn’t whole/);
});

test('a menu: its parts, and no price is said', () => {
  const menu = ask('qr-code-menu-maker');
  assert.equal(menu.big, '6 on the menu');
  assert.deepEqual(
    menu.lists!.map(({ title }) => title),
    ['Breakfast', 'Lunch', 'Drinks']
  );
  assert.deepEqual(menu.lists![1].items[0], {
    label: 'Soup of the day',
    note: 'Vegetarian',
    value: '$8.50',
  });
  const dishes = writeRows([{ name: 'Tea' }, { price: '3' }]);
  const one = ask('qr-code-menu-maker', { dishes, link: 'asha.com/menu' });
  assert.equal(one.big, '1 on the menu');
  assert.match(one.note, /One line has no price/);
  assert.equal(one.print!.code, 'https://asha.com/menu');
});

test('a signature: lines that work, and nothing typed becomes code', () => {
  const sign = (typed = {}, name = '') =>
    ask('email-signature-maker', typed, 'usd', ONCE, name);
  assert.equal(sign().copy, '');
  assert.equal(sign().signature!.name, 'Asha Rao');
  const mine = sign(
    { role: 'Cakes', site: 'asha.com', offer: 'My "prices"', color: 'green' },
    'Asha <b>'
  );
  assert.equal(mine.copy, 'Asha <b>\nCakes\nMy "prices": https://asha.com/');
  assert.match(mine.copyHtml!, /Asha &lt;b&gt;/);
  assert.match(
    mine.copyHtml!,
    /<a href="https:\/\/asha\.com\/" style="color:#0C6B48;">My &quot;prices&quot;<\/a>/
  );
  assert.equal(
    sign({ site: 'javascript:alert(1)' }, 'A').signature!.lines.length,
    0
  );
});

test('campaign links: one for each place, always spelled the same', () => {
  const links = (typed = {}) => ask('campaign-link-builder', typed);
  assert.equal(links().big, '3 links');
  assert.equal(links().copy, '');
  const mine = links({
    link: 'asha.com/shop?color=red&utm_source=old#new',
    campaign: ' Spring  Sale! ',
    places: writeRows([
      { where: 'My Bio', kind: 'Social' },
      { where: 'Flyer' },
    ]),
  });
  assert.deepEqual(
    mine.lists![0].items.map(({ copy }) => copy),
    [
      'https://asha.com/shop?color=red&utm_source=my-bio&utm_medium=social&utm_campaign=spring-sale#new',
      'https://asha.com/shop?color=red&utm_source=flyer&utm_campaign=spring-sale#new',
    ]
  );
  const same = writeRows([{ where: 'bio' }, { where: 'Bio' }]);
  assert.match(links({ places: same }).note, /the same name/);
});

test('engagement: by followers, by views, and more than a like', () => {
  const answer = ask('engagement-rate-calculator');
  assert.equal(answer.big, '4.3%');
  assert.equal(valueOf(answer.rows!, 'Counted by views'), '11.4%');
  assert.equal(valueOf(answer.rows!, 'More than a like'), '17.6%');
  const none = ask('engagement-rate-calculator', { followers: '0' });
  assert.equal(none.big, '11.4%');
  assert.match(
    ask('engagement-rate-calculator', { followers: '100' }).note,
    /More people did something/
  );
});

test('a freelancer’s hour: only the paid ones count', () => {
  const answer = ask('freelance-rate-calculator');
  assert.equal(answer.big, '$50');
  assert.equal(answer.under, 'For 966 paid hours a year');
  assert.equal(valueOf(answer.rows!, 'A day of 8 hours'), '$400');
  assert.match(answer.note, /\$30/);
  assert.equal(ask('freelance-rate-calculator', { paid: '0' }).big, '$0');
  assert.equal(ask('freelance-rate-calculator', { off: '60' }).big, '$0');
});

test('a course: the work shared, the help and the fees', () => {
  const answer = ask('course-price-calculator');
  assert.equal(answer.big, '$59');
  assert.equal(valueOf(answer.parts!, 'Making it'), '$30');
  assert.equal(valueOf(answer.parts!, 'Helping them'), '$20');
  assert.equal(valueOf(answer.parts!, 'Left over'), '$3.10');
  assert.equal(answer.under, 'It pays for making it after 55 sales');
  // What it needs is never more than the price.
  for (const people of ['1', '7', '33', '400'])
    assert.ok(
      ask('course-price-calculator', { people }).parts!.every(
        ({ amount }) => amount >= 0
      )
    );
});

test('business names: ten of them, with a word or without', () => {
  for (const trade of [
    'bakery',
    'food',
    'hair',
    'craft',
    'photo',
    'teach',
    'home',
    'pets',
  ]) {
    const names = (word?: string) =>
      ask('business-name-ideas', {
        trade,
        ...(word === undefined ? {} : { word }),
      }).lists![0].items;
    assert.equal(new Set(names().map(({ label }) => label)).size, 10, trade);
    assert.equal(names('').length, 5);
  }
  const [first] = ask('business-name-ideas').lists![0].items;
  assert.equal(first.label, 'Maple Bakes');
  assert.equal(first.note, 'maple-bakes.levuche.page');
});

test('a UPI code: whose, how much and what for', () => {
  const pay = (typed = {}, name = 'Asha Rao') =>
    ask('upi-qr-code-maker', typed, 'inr', RUPEES, name);
  assert.equal(
    pay({ id: 'asha@okbank', amount: '450.5', note: 'July & August' }).link!
      .href,
    'upi://pay?pa=asha@okbank&pn=Asha%20Rao&am=450.50&cu=INR&tn=July%20%26%20August'
  );
  assert.equal(
    pay({ id: 'asha@okbank' }).link!.href,
    'upi://pay?pa=asha@okbank&pn=Asha%20Rao&cu=INR'
  );
  assert.equal(pay({ id: 'asha@okbank' }, '').link, undefined);
  for (const wrong of ['asha', 'asha@gmail.com', 'a b@bank', 'asha@bank&am=1'])
    assert.equal(pay({ id: wrong }).link, undefined, wrong);
});

test('margin: what is left, the markup, and the price for more', () => {
  const answer = ask('profit-margin-calculator');
  assert.equal(answer.big, '57.5%');
  assert.equal(answer.under, '$13.80 of $24 is yours');
  assert.equal(valueOf(answer.rows!, 'Markup on what it costs you'), '166.7%');
  assert.equal(valueOf(answer.rows!, 'Price for a margin of 60%'), '$26');
  // The price it names does give that margin.
  assert.equal(
    ask('profit-margin-calculator', { price: '26', cost: '9', fees: '5' }).big,
    '60.4%'
  );
  const lost = ask('profit-margin-calculator', { price: '9', fees: '10' });
  assert.equal(lost.big, 'A loss');
  assert.equal(lost.under, 'Each one you sell costs you $0.90');
  const never = ask('profit-margin-calculator', { want: '95' });
  assert.match(never.note, /No price gives you that/);
});

test('breaking even: whole sales, weeks, and a tenth more', () => {
  const answer = ask('break-even-calculator');
  assert.equal(answer.big, '28 sales');
  assert.equal(answer.under, 'Each one after that leaves you $14.75');
  assert.equal(valueOf(answer.rows!, 'At 6 a week'), '5 weeks');
  assert.equal(valueOf(answer.rows!, 'At $27.50, a tenth more'), '24 sales');
  // Exactly even is even: no sale too many for a crumb of binary.
  const exact = { spent: '30', price: '0.4', cost: '0.1', fees: '0' };
  assert.equal(ask('break-even-calculator', exact).big, '100 sales');
  const never = ask('break-even-calculator', { price: '9' });
  assert.equal(never.big, 'Not at this price');
  assert.equal(never.copy, '');
});

test('a discount: two of them, and the sales that make up for it', () => {
  const answer = ask('discount-calculator');
  assert.equal(answer.big, '$45');
  assert.equal(answer.under, '$15 off $60');
  assert.equal(valueOf(answer.rows!, 'You still earn on each'), '$23');
  assert.equal(
    valueOf(answer.rows!, 'Sales for the same money, for every 10 before'),
    '17'
  );
  const both = ask('discount-calculator', {
    price: '100',
    off: '20',
    again: '10',
  });
  assert.equal(both.big, '$72');
  assert.equal(valueOf(both.rows!, 'Both together'), '28% off');
  const loss = ask('discount-calculator', { off: '70' });
  assert.equal(valueOf(loss.rows!, 'You lose on each'), '$4');
});

test('a Wi-Fi code: what a phone reads, whatever is in the name', () => {
  const join = (typed = {}, name = 'Asha’s') =>
    ask('wifi-qr-code-maker', typed, 'usd', ONCE, name);
  assert.equal(join().link, undefined);
  const mine = join({ network: 'Asha; Guests', password: 'a:b,c"d\\e1' });
  assert.equal(
    mine.link!.href,
    'WIFI:T:WPA;S:Asha\\; Guests;P:a\\:b\\,c\\"d\\\\e1;;'
  );
  assert.match(mine.print!.line!, /Password: /);
  assert.doesNotMatch(
    join({ network: 'A', password: 'longenough', show: 'no' }).print!.line!,
    /longenough/
  );
  assert.equal(
    join({ network: 'Open', open: 'yes', password: 'ignored1' }).link!.href,
    'WIFI:T:nopass;S:Open;;'
  );
  assert.equal(
    join({ network: 'X', password: '12345678', hidden: 'yes' }).link!.href,
    'WIFI:T:WPA;S:X;P:12345678;H:true;;'
  );
  // Too short for any network, so there is no code to print.
  assert.equal(join({ network: 'X', password: '1234567' }).link, undefined);
  // The password is never on the page they can keep.
  assert.doesNotMatch(
    JSON.stringify(join({ network: 'Netz', password: 'longenough' }).page),
    /longenough|Netz/
  );
});

test('usernames: only what an app takes, the short ones apart', () => {
  const names = (typed = {}) => {
    const { lists } = ask('username-ideas', typed);
    return lists!.flatMap(({ items }) => items.map(({ label }) => label));
  };
  const all = names();
  assert.equal(all.length, 12);
  assert.equal(all[0], 'ashacakes');
  for (const typed of [
    {},
    { who: 'आशा', does: 'yoga', place: 'Pune' },
    { who: 'Zoë O’Neill & Sons', does: 'crème brûlée' },
    { who: '🍰', does: '' },
    { who: 'x'.repeat(24), does: 'y'.repeat(16) },
  ]) {
    const some = names(typed);
    assert.equal(new Set(some).size, some.length);
    for (const one of some) assert.match(one, /^[a-z0-9._]{1,30}$/, one);
  }
  assert.ok(names({ who: 'आशा', does: 'yoga' }).includes('ashayoga'));
  assert.ok(names({ place: 'Pune' }).includes('asha.pune'));
  const { lists } = ask('username-ideas', { does: 'photography' });
  for (const { label } of lists![0].items) assert.ok(label.length <= 15);
});

test('slogans: ten for each trade, and no gap for an empty box', () => {
  for (const trade of [
    'bakery',
    'food',
    'hair',
    'craft',
    'photo',
    'teach',
    'home',
    'pets',
  ]) {
    const answer = ask('slogan-ideas', { trade });
    const all = answer.copy.split('\n');
    assert.equal(new Set(all).size, 10, trade);
    for (const one of all) assert.match(one, /^[A-Z].*[.”]$/, one);
  }
  const some = ask('slogan-ideas', { what: 'dog walks.', who: '' });
  assert.equal(some.lists![1].items.length, 3);
  assert.equal(some.lists![1].items[1].label, 'Dog walks, without the fuss.');
  assert.equal(ask('slogan-ideas', { what: '' }).lists!.length, 1);
});

test('a script: by its words, with the pauses, and what fits', () => {
  assert.equal(lasting(45), '45 sec');
  assert.equal(lasting(59.7), '1 min');
  assert.equal(lasting(321), '5 min 21 sec');
  assert.equal(lasting(7500), '2 h 5 min');
  const answer = ask('words-to-minutes-calculator');
  assert.equal(answer.big, '5 min 21 sec');
  assert.equal(valueOf(answer.rows!, 'Words that fit in 5 min'), '700');
  assert.match(answer.note, /50 words too many/);
  const pasted = ask('words-to-minutes-calculator', {
    text: 'Hello there,\n  it’s me – again. ',
    pause: '10',
  });
  assert.equal(pasted.copy, '5 words: about 12 sec');
});

test('a lesson: all of the time, and the ones that fall out', () => {
  const answer = ask('tutoring-rate-calculator');
  assert.equal(answer.big, '$50');
  assert.equal(answer.under, 'For 60 min, and 100 min of your day');
  assert.equal(valueOf(answer.rows!, 'Half as long, 30 min'), '$35');
  assert.equal(valueOf(answer.rows!, 'Each of 3 in a group'), '$25');
  assert.equal(ask('tutoring-rate-calculator', {}, 'inr').big, '₹775');
  const online = ask('tutoring-rate-calculator', { travel: '0', group: '1' });
  assert.equal(online.big, '$40');
  assert.equal(online.rows!.length, 1);
});

test('one post for a brand: the work, the views and what else', () => {
  const answer = ask('sponsored-post-rate-calculator');
  assert.equal(answer.big, '$300');
  assert.equal(valueOf(answer.rows!, 'A story on its own'), '$120');
  assert.equal(valueOf(answer.rows!, 'Three posts together'), '$810');
  const more = ask('sponsored-post-rate-calculator', {
    ads: 'yes',
    only: 'yes',
  });
  assert.equal(more.big, '$465');
  assert.match(more.copy, /as your ad/);
});

test('a testimonial: their words as they are, and two messages', async () => {
  const answer = ask(
    'testimonial-maker',
    {
      quote: ' “Loved it.  Would order again!” ',
      who: 'Priya S.',
      what: 'Red velvet',
    },
    'usd',
    ONCE,
    'Asha Bakes'
  );
  assert.equal(answer.big, '“Loved it.”');
  assert.equal(
    answer.copy,
    '“Loved it. Would order again!”\nPriya S., Red velvet'
  );
  const [, may] = answer.lists![1].items;
  assert.match(may.label, /^Hi Priya! .*on my page, Asha Bakes, with/);
  await fetchPage('food', 'cake-maker');
  const said = JSON.stringify(blocksOf(demoOf(answer.page, 'Asha Bakes')));
  assert.match(said, /"testimonials"/);
  assert.match(said, /Would order again!/);
  // With no words there is nothing to show, and still something to send.
  const none = ask('testimonial-maker', { quote: '' });
  assert.equal(none.copy, '');
  assert.equal(none.lists!.length, 1);
});

test('markup: on top of the cost, then the tax, and the margin it makes', () => {
  const answer = ask('markup-calculator');
  assert.equal(answer.big, '$13.20');
  assert.equal(valueOf(answer.rows!, 'The same as a margin of'), '54.5%');
  assert.equal(valueOf(answer.rows!, 'Up to a rounder price'), '$13.50');
  assert.equal(valueOf(answer.rows!, 'Left from all 24 pieces'), '$172.80');
  const taxed = ask('markup-calculator', { markup: '100', tax: '20' });
  assert.equal(taxed.big, '$14.40');
  assert.equal(taxed.under, '$12 and $2.40 in tax');
  assert.equal(valueOf(taxed.rows!, 'The same as a margin of'), '50%');
});

test('characters: a smiley is one, and what is too many for a place', () => {
  assert.equal(signs('👩‍🍳 é'), 3);
  const answer = ask('character-counter', { text: 'a'.repeat(151) });
  assert.equal(answer.big, '151 characters');
  assert.equal(answer.under, '1 too many for an Instagram bio');
  const fits = answer.lists![0].items;
  assert.equal(valueOf(fits, 'A bio on X'), '9 left');
  assert.equal(valueOf(fits, 'TikTok bio'), '71 too many');
  assert.equal(
    ask('character-counter', { text: 'a', place: 'x-post' }).under,
    'Fits in a post on X, with 279 left'
  );
  assert.equal(ask('character-counter', { text: 'a' }).big, '1 character');
});

test('symbols: all different, plain ones, and in someone’s own lines', () => {
  const all = SYMBOLS.flatMap((set) => set.signs.map(([sign]) => sign));
  assert.equal(new Set(all).size, 30);
  assert.equal(
    ask('symbols-for-bios', { kind: 'dots', two: '' }).copy,
    '· Birthday cakes in Leeds\nPrices ↓'
  );
});

test('a description: only what was typed, and no gap for an empty box', () => {
  const answer = ask('product-description-writer', {
    made: 'GOTS cotton.',
    size: '',
    who: '',
  });
  assert.match(answer.big, /Made of GOTS cotton\.$/);
  assert.doesNotMatch(answer.copy, /Good for|\.\.| {2}/);
  assert.equal(
    ask('product-description-writer', {
      item: 'Mug',
      detail: '',
      made: '',
      size: '',
      who: '',
      price: '',
    }).copy,
    'Mug.'
  );
});

test('refunds: what was promised, and always what is wrong with it', () => {
  const answer = ask('refund-policy-maker', { days: '30', share: '80' });
  assert.match(answer.big, /within 30 days after you buy.* 80% of what you/);
  assert.match(
    ask('refund-policy-maker', { kind: 'bookings', days: '1' }).big,
    /at least 1 day before it starts/
  );
  for (const kind of ['files', 'goods', 'bookings', 'food'])
    for (const days of ['0', '14']) {
      const { copy } = ask('refund-policy-maker', { kind, days });
      assert.match(copy, /If it’s broken/, kind);
      assert.match(copy, /rights the law gives you/, kind);
      if (days === '0') assert.match(copy, /I don’t give refunds/, kind);
    }
});

test('about someone: four lengths, and nothing for an empty box', () => {
  const texts = (typed: Record<string, string>, name = '') =>
    ask('about-me-writer', typed, 'usd', ONCE, name).lists![0].items.map(
      ({ label }) => label
    );
  const [line, bio, top, page] = texts({}, 'Asha');
  assert.equal(line, 'Home baker in Leeds');
  assert.equal(
    bio,
    'Home baker in Leeds. I bake birthday cakes for busy parents.'
  );
  assert.match(top, /^I’m Asha, a home baker in Leeds\. I bake/);
  assert.match(page, /cold water\. Write to me/);
  assert.match(texts({ role: 'Illustrator' })[2], /^I’m an illustrator/);
  const bareOnes = texts({
    role: 'Potter',
    place: '',
    does: 'I make bowls',
    who: '',
    why: '',
    off: '',
  });
  assert.deepEqual(bareOnes.slice(0, 2), ['Potter', 'Potter. I make bowls.']);
  for (const one of bareOnes) assert.doesNotMatch(one, /\.\.| {2}| \./);
});

test('questions: five for each way of selling, with their own rules', () => {
  for (const kind of ['order', 'booking', 'files', 'shop'])
    for (const days of ['0', '1', '14']) {
      const items = ask('faq-writer', { kind, days }).lists![0].items;
      assert.equal(items.length, 5, kind);
      for (const { label, note } of items) {
        assert.match(label, /\?$/, label);
        assert.match(note!, /[.]$/, note);
        assert.doesNotMatch(note!, /\b(0|1) days\b/, note);
      }
    }
  const own = ask('faq-writer', { pay: 'By cash.', cancel: 'week' }).copy;
  assert.match(own, /By cash\. Your date/);
  assert.match(own, /until one week before/);
});

test('a service in a salon: the minutes, the rent and an empty chair', () => {
  const answer = ask('salon-price-calculator');
  assert.equal(answer.big, '$49');
  assert.equal(valueOf(answer.parts!, 'Rent and bills'), '$10');
  assert.equal(valueOf(answer.rows!, 'If they don’t come, you lose'), '$37.50');
  assert.match(
    ask('salon-price-calculator', { people: '10' }).note,
    /rent takes more/
  );
});

test('a gig: everybody’s day, the van, and one hour more', () => {
  const answer = ask('gig-price-calculator');
  assert.equal(answer.big, '$675');
  assert.equal(answer.under, '$180 each, for 6 hours of your day');
  assert.equal(valueOf(answer.rows!, 'Deposit to keep the date'), '$205');
  assert.equal(valueOf(answer.rows!, 'Left to pay on the day'), '$470');
  assert.equal(valueOf(answer.rows!, 'One hour longer, in all'), '$775');
  // A deposit is never more than the price.
  const all = ask('gig-price-calculator', { deposit: '900' });
  assert.equal(valueOf(all.rows!, 'Left to pay on the day'), '$0');
});

test('a print: the hours shared by the edition, and half for a shop', () => {
  const answer = ask('art-print-price-calculator');
  assert.equal(answer.big, '$35');
  assert.equal(valueOf(answer.rows!, 'Money in from all 30'), '$1,050');
  assert.equal(valueOf(answer.rows!, 'If a shop keeps half'), '$5.50 for you');
  const few = ask('art-print-price-calculator', { edition: '5' });
  assert.ok(amountIn(few.big) > amountIn(answer.big));
});

test('a workshop: shared by who comes, and when to go ahead', () => {
  const answer = ask('workshop-price-calculator');
  assert.equal(answer.big, '$55');
  assert.equal(valueOf(answer.rows!, 'Go ahead with at least'), '7 people');
  // At seven it pays: seven seats, less fees, clay, room and pay.
  assert.ok(7 * (55 * 0.95 - 8) >= 300);
  assert.ok(6 * (55 * 0.95 - 8) < 300);
  assert.equal(
    valueOf(answer.rows!, 'Yours if every seat is taken'),
    '$352.50'
  );
  assert.match(
    ask('workshop-price-calculator', { seats: '2', full: '100', each: '900' })
      .big,
    /^\$1,/
  );
});

test('a deposit: what is bought, a part of the day, never over the price', () => {
  const answer = ask('booking-deposit-calculator');
  assert.equal(answer.big, '$150');
  assert.equal(answer.under, '50% of the price');
  assert.match(answer.copy, /\$150 now.*until 14 days before/);
  assert.equal(
    ask('booking-deposit-calculator', { price: '12', refill: '0' }).big,
    '$12'
  );
  assert.equal(
    ask('booking-deposit-calculator', { refill: '100', bought: '0' }).big,
    '$0'
  );
});

test('a club: a month, a year, and who has to join', () => {
  const answer = ask('membership-price-calculator');
  assert.equal(answer.big, '$8');
  assert.equal(
    valueOf(answer.rows!, 'A year, for the price of ten months'),
    '$80'
  );
  assert.equal(valueOf(answer.rows!, 'New members a month to stay at 60'), '3');
  assert.equal(valueOf(answer.rows!, 'Someone stays for about'), '20 months');
});

test('a newsletter: ads by opens, readers less the fees', () => {
  const answer = ask('newsletter-income-calculator');
  assert.equal(answer.big, '$260');
  assert.equal(valueOf(answer.parts!, 'From ads'), '$80');
  assert.equal(valueOf(answer.parts!, 'From readers'), '$180');
});

test('a podcast: the ads that sell, and the plays that pay for it', () => {
  const answer = ask('podcast-income-calculator');
  assert.equal(answer.big, '$116.80');
  assert.equal(answer.under, '$86.80 once it’s paid for itself');
  assert.match(
    ask('podcast-income-calculator', { costs: '200' }).under,
    /\$83\.20 less than it costs/
  );
});

test('affiliate links: each step loses some, and what goes back', () => {
  const answer = ask('affiliate-income-calculator');
  assert.equal(answer.big, '$15.55');
  assert.equal(valueOf(answer.rows!, 'You get for one sale'), '$4.80');
  assert.equal(
    valueOf(answer.rows!, 'Sales of your own $15 thing for the same'),
    '2'
  );
});

test('followers: backwards from the money, and a round guess', () => {
  assert.equal(roughly(21_493), 22_000);
  assert.equal(roughly(43), 43);
  assert.equal(roughly(100), 100);
  assert.equal(ask('followers-needed-calculator').big, '27,000');
  assert.equal(
    ask('followers-needed-calculator', { buy: '0' }).big,
    'No answer yet'
  );
});

test('a launch: half of them early, and a slow week', () => {
  const answer = ask('launch-income-planner');
  assert.equal(answer.big, '$776.61');
  assert.equal(valueOf(answer.rows!, 'Paid by buyers'), '$943.80');
  assert.equal(answer.bars!.length, 3);
  const lost = ask('launch-income-planner', { costs: '5000' });
  assert.equal(lost.big, 'A loss');
  assert.match(lost.note, /slow week/);
});

test('an artist: four lengths, the name in each, never he or she', () => {
  const items = ask('artist-bio-writer', {}, 'usd', ONCE, 'Asha').lists![0]
    .items;
  assert.equal(items.length, 4);
  assert.equal(items[0].label, 'Asha: quiet songs about loud cities');
  for (const { label } of items) {
    assert.match(label, /Asha/);
    assert.doesNotMatch(label, /\b(he|she|his|her)\b|\.\.| {2}/i);
  }
  const bareOne = ask('artist-bio-writer', {
    role: '',
    place: '',
    work: '',
    from: '',
    done: '',
    next: '',
  });
  assert.equal(bareOne.copy, '');
});

test('free things to give: five for each trade, all different', () => {
  const names = new Set<string>();
  for (const trade of [
    'food',
    'beauty',
    'fitness',
    'teach',
    'craft',
    'photo',
    'music',
    'work',
  ]) {
    const { items } = ask('free-download-ideas', { trade }).lists![0];
    assert.equal(items.length, 5, trade);
    for (const { label } of items) names.add(label);
  }
  assert.equal(names.size, 40);
});

test('words for a button: someone’s own, with no gap for an empty box', () => {
  for (const goal of ['buy', 'book', 'join', 'write', 'look'])
    for (const thing of ['', 'the candy box.']) {
      const { items } = ask('button-text-ideas', { goal, thing, price: '' })
        .lists![0];
      assert.ok(items.length >= 5, goal);
      for (const { label } of items)
        assert.doesNotMatch(label, / {2}|the the|\.$|the$/, label);
    }
  assert.equal(ask('button-text-ideas').big, 'Get the candy box');
});

test('an email link: spaces, lines and marks arrive as typed', () => {
  assert.equal(ask('email-link-maker').copy, '');
  const { copy, lists } = ask('email-link-maker', {
    to: 'asha@example.com',
    subject: 'Cake & tea?',
    body: 'My date:\nHow many:',
    label: '<Write>',
  });
  assert.equal(
    copy,
    'mailto:asha@example.com?subject=Cake%20%26%20tea%3F&body=My%20date%3A%0D%0AHow%20many%3A'
  );
  assert.equal(new URL(copy).searchParams.get('subject'), 'Cake & tea?');
  assert.match(lists![0].items[1].copy!, /&amp;body=.*>&lt;Write&gt;<\/a>$/);
  assert.equal(ask('email-link-maker', { to: 'a@b"><x.com' }).copy, '');
});

test('a call and a text: the same number, with its country', () => {
  const answer = ask('call-and-text-link-maker', {
    country: String(COUNTRIES.findIndex(([, name]) => name === 'India')),
    phone: '098765 43210',
    message: 'Hi! Free?',
  });
  assert.equal(answer.copy, 'tel:+919876543210');
  assert.equal(
    answer.lists![0].items[1].copy,
    'sms:+919876543210?&body=Hi!%20Free%3F'
  );
  assert.equal(ask('call-and-text-link-maker').link, undefined);
});

test('a date for a calendar: the clock there, or the world’s', () => {
  const at = (day: string, clock: string, zone: string) =>
    moment(day, clock, zone)?.toISOString();
  assert.equal(at('2027-12-11', '10:00', ''), '2027-12-11T10:00:00.000Z');
  assert.equal(
    at('2027-01-11', '10:00', 'America/New_York'),
    '2027-01-11T15:00:00.000Z'
  );
  assert.equal(
    at('2027-07-11', '10:00', 'America/New_York'),
    '2027-07-11T14:00:00.000Z'
  );
  assert.equal(
    at('2027-07-11', '00:15', 'Asia/Kolkata'),
    '2027-07-10T18:45:00.000Z'
  );
  // The evening of the day the clocks change, and a day that isn't there.
  assert.equal(
    at('2027-03-14', '20:00', 'America/New_York'),
    '2027-03-15T00:00:00.000Z'
  );
  assert.equal(at('2027-02-30', '10:00', ''), undefined);

  const answer = ask('add-to-calendar-link-maker', {
    title: 'Tea, cake; talk',
    notes: `${'Bring a very long note. '.repeat(6)}\nAnd a cup.`,
    place: '',
  });
  assert.equal(answer.big, 'Saturday, December 11, 2027, 10:00');
  assert.match(answer.copy, /dates=20271211T100000%2F20271211T140000/);
  const file = answer.link!.file!.text;
  assert.match(file, /DTSTART:20271211T100000\r\n/);
  assert.match(file, /SUMMARY:Tea\\, cake\\; talk\r\n/);
  assert.doesNotMatch(file, /LOCATION/);
  for (const line of file.split('\r\n'))
    assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.match(file.replace(/\r\n /g, ''), /note\. \\nAnd a cup\./);
  const online = ask('add-to-calendar-link-maker', { zone: 'Asia/Kolkata' });
  assert.match(online.copy, /dates=20271211T043000Z%2F/);
  assert.equal(
    ask('add-to-calendar-link-maker', { day: '' }).big,
    'Pick a day and a time'
  );
});

test('names for a letter and a course: ten, all different', () => {
  for (const kind of ['plain', 'warm', 'odd'])
    for (const place of ['', 'pune']) {
      const names = ask('newsletter-name-ideas', { kind, place }).copy;
      assert.equal(new Set(names.split('\n')).size, 10, kind);
    }
  assert.match(
    ask('newsletter-name-ideas', {}, 'usd', ONCE, 'Asha Rao').copy,
    /Asha’s Small Gardens Letter/
  );
  for (const typed of [
    {} as Record<string, string>,
    { result: '', time: '', who: '' },
  ]) {
    const names = ask('course-name-ideas', typed).copy.split('\n');
    assert.equal(new Set(names).size, 10);
    for (const one of names) assert.doesNotMatch(one, / {2}| $|in$|for$/, one);
  }
  assert.match(ask('course-name-ideas').copy, /First Loaf in a Weekend/);
});

test('first lines for a video: ten, whatever is left empty', () => {
  for (const typed of [
    {} as Record<string, string>,
    { who: '', wrong: '', offer: '' },
  ]) {
    const [first, last] = ask('video-hook-ideas', typed).lists!;
    assert.equal(first.items.length, 10);
    assert.equal(last.items.length, 2);
    for (const { label } of [...first.items, ...last.items])
      assert.match(label, /^[A-Z].*[.?]$/, label);
  }
});

test('a notice for a list: what was said, and how to leave', () => {
  const answer = ask('email-sign-up-notice', {
    often: 'week',
    tool: 'Mailbird',
    count: 'no',
  });
  assert.match(answer.big, /once a week/);
  assert.match(answer.copy, /Mailbird/);
  assert.match(answer.copy, /link to leave/);
  assert.doesNotMatch(answer.copy, /who opened/);
});

test('a label for a post: the money comes first', () => {
  assert.equal(ask('ad-and-affiliate-label-maker').big, 'Ad for Maple Mugs.');
  for (const kind of ['paid', 'gift', 'links', 'mine'])
    assert.equal(
      ask('ad-and-affiliate-label-maker', { kind, brand: '' }).lists![0].items
        .length,
      4
    );
});

test('an email to a brand: short, and nothing for an empty box', () => {
  const answer = ask('brand-pitch-email', {}, 'usd', ONCE, 'Asha');
  assert.match(answer.copy, /I’m Asha and I film/);
  const bareOne = ask('brand-pitch-email', {
    brand: '',
    make: '',
    proof: '',
    idea: '',
  }).copy;
  assert.doesNotMatch(bareOne, /My idea|\.\.|\n{3}| {2}/);
  assert.ok(answer.copy.split(/\s+/).length < 100);
});

test('the footer names each tool, without the words of its page', () => {
  assert.deepEqual(
    TOOL_NAMES,
    TOOLS.map(({ slug, name }) => [slug, name])
  );
  // The footer is on the error page, so what it imports is on every page.
  assert.doesNotMatch(
    readFileSync('src/components/site-footer.tsx', 'utf8'),
    /lib\/tools\/(pages|calculators)/
  );
});

test('coupon codes: easy to say, and ten that can’t be misread', () => {
  const answer = ask('coupon-code-maker', { word: 'Café Olé!', off: '20' });
  assert.equal(answer.big, 'CAFEOLE20');
  const [spoken, once] = answer.lists!;
  assert.equal(new Set(spoken.items.map(({ label }) => label)).size, 8);
  assert.equal(new Set(once.items.map(({ label }) => label)).size, 10);
  for (const { label } of once.items)
    assert.match(label, /^[AC-HJ-NP-RT-Y34679]{4}-[AC-HJ-NP-RT-Y34679]{4}$/);
  assert.deepEqual(onceCodes('A', 10), onceCodes('A', 10));
  assert.notDeepEqual(onceCodes('A', 10), onceCodes('B', 10));
  assert.equal(
    answer.lists![2].items[0].label,
    '20% off with the code CAFEOLE20, until Sunday night.'
  );
});

test('answers for buyers: seven, with their price, days and link', () => {
  const answer = ask('quick-replies-for-sellers', {
    link: 'example.com/shop',
    days: '1',
  });
  assert.equal(answer.lists![0].items.length, 7);
  assert.match(answer.copy, /example\.com\/shop/);
  assert.match(answer.copy, /about 1 day\b/);
  const bareOne = ask('quick-replies-for-sellers', {
    thing: '',
    price: '',
    days: '0',
  }).copy;
  assert.doesNotMatch(bareOne, /\$|0 day| {2}/);
});

test('a week of posts: seven for each kind of work, all different', () => {
  const seen = new Set<string>();
  for (const [work] of WORK_OPTIONS) {
    const { items } = ask('post-ideas-for-small-businesses', { work })
      .lists![0];
    assert.equal(items.length, 7, work);
    for (const { label } of items) {
      assert.match(label, /^[A-Z].*[.?]$/, label);
      seen.add(label);
    }
  }
  assert.equal(seen.size, 7 * WORK_OPTIONS.length);
});

test('captions: six, whatever is left empty, each with an ending', () => {
  for (const typed of [
    {} as Record<string, string>,
    { see: '', know: '', thing: '' },
  ])
    for (const end of ['link', 'ask', 'save', 'send']) {
      const { items } = ask('caption-ideas', { ...typed, end }).lists![0];
      assert.equal(new Set(items.map(({ copy }) => copy)).size, 6);
      for (const { copy } of items) assert.match(copy!, /^[A-Z].*\n\n[A-Z]/);
    }
});

test('hashtags: five, letters of any alphabet, never a number alone', () => {
  assert.equal(asTag('Lemon & cake!'), '#lemoncake');
  assert.equal(asTag('केक'), '#केक');
  assert.equal(asTag('2027'), '');
  const answer = ask('hashtag-ideas');
  assert.equal(answer.copy.split(' ').length, 5);
  assert.match(answer.copy, /^#leedsbakery #lemoncakeleeds/);
  for (const [work] of WORK_OPTIONS)
    for (const { items } of ask('hashtag-ideas', { work }).lists!.slice(1))
      for (const { label } of items)
        assert.match(label, /^#[\p{L}\p{M}\p{N}]+$/u);
  assert.ok(ask('hashtag-ideas', { thing: '', town: '' }).copy);
});

test('YouTube titles: ten, with their length, none too long', () => {
  for (const typed of [
    {} as Record<string, string>,
    { result: '', who: '', count: '0' },
  ]) {
    const { items } = ask('youtube-title-ideas', typed).lists![0];
    assert.equal(items.length, 10);
    for (const { label } of items) assert.ok(label.length <= 100, label);
  }
  assert.equal(
    ask('youtube-title-ideas', { topic: 'How to fix a bike' }).big,
    'How to Fix a Bike'
  );
});

test('something new: with a day or without one', () => {
  assert.equal(
    ask('coming-soon-page-maker').big,
    'A small bakery on Mill Road, from December 1'
  );
  const soon = ask('coming-soon-page-maker', { day: '', why: '' });
  assert.equal(soon.big, 'A small bakery on Mill Road, soon');
  assert.doesNotMatch(soon.copy, / {2}|you get|on \./);
});

test('an event: the invitation line by line, and a free one', () => {
  const answer = ask('event-page-maker');
  assert.equal(answer.big, 'Thursday, November 18, 19:30');
  assert.equal(valueOf(answer.rows!, 'If all of them are sold'), '$320');
  assert.match(answer.copy, /\$8 a ticket, 40 seats/);
  const free = ask('event-page-maker', { price: '0', seats: '0', know: '' });
  assert.match(free.copy, /Mill Road\nFree\n$/);
  assert.equal(
    ask('event-page-maker', { day: '' }).big,
    'Pick a day and a time'
  );
});

test('a portfolio: the works as typed, and none is fine', () => {
  const answer = ask('portfolio-page-maker', {}, 'usd', ONCE, 'Asha');
  assert.match(answer.copy, /I’m Asha, an illustrator in Leeds\./);
  assert.equal(answer.lists![1].items.length, 3);
  const none = ask('portfolio-page-maker', {
    works: writeRows([{ title: ' ' }]),
    role: '',
    place: '',
    want: '',
  });
  assert.equal(none.copy, '');
  assert.equal(none.under, 'Add your best work');
});

test('a plan for one page: six or more parts, in order', () => {
  for (const kind of ['shop', 'book', 'local', 'teach', 'follow', 'work']) {
    const { items } = ask('one-page-website-planner', { kind }).lists![0];
    assert.ok(items.length >= 6, kind);
    items.forEach(({ label }, at) =>
      assert.ok(label.startsWith(`${at + 1}. `))
    );
  }
});

test('empty lines stay, and each costs one character', () => {
  const answer = ask('instagram-line-break-maker', {
    text: 'One  \r\n\r\nTwo\n\n\n\n\nThree\n\n',
  });
  assert.equal(answer.copy, 'One\n\u2800\nTwo\n\u2800\n\u2800\nThree');
  assert.equal(answer.big, '6 lines, 3 of them empty');
  assert.equal(answer.under, `${150 - signs(answer.copy)} characters left`);
  assert.equal(ask('instagram-line-break-maker', { text: ' ' }).copy, '');
});

test('YouTube links: a channel from whatever is pasted, and no other site', () => {
  for (const typed of [
    '@code.kitchen',
    'code.kitchen',
    'youtube.com/@code.kitchen',
    'https://m.youtube.com/@code.kitchen/videos?x=1',
  ])
    assert.equal(channelOf(typed), 'https://www.youtube.com/@code.kitchen');
  const id = `UC${'a1_-'.repeat(5)}bc`;
  assert.equal(
    channelOf(`https://www.youtube.com/channel/${id}`),
    `https://www.youtube.com/channel/${id}`
  );
  assert.equal(
    channelOf('youtube.com/c/CodeKitchen'),
    'https://www.youtube.com/c/CodeKitchen'
  );
  for (const typed of ['', 'a', 'javascript:alert(1)', 'example.com/@me', '@-'])
    assert.equal(channelOf(typed), '', typed);
  assert.equal(
    ask('youtube-subscribe-link-maker', { channel: '@me.too' }).copy,
    'https://www.youtube.com/@me.too?sub_confirmation=1'
  );
});

test('YouTube links: a video from any of its links, and the second', () => {
  const id = 'aB3_-xYz901';
  for (const typed of [
    id,
    `https://youtu.be/${id}?si=abc`,
    `https://www.youtube.com/watch?v=${id}&t=4s`,
    `https://m.youtube.com/watch?app=desktop&v=${id}`,
    `youtube.com/shorts/${id}`,
    `https://www.youtube.com/live/${id}?feature=share`,
  ])
    assert.equal(videoOf(typed), id, typed);
  for (const typed of ['', 'youtu.be/short', `https://example.com/${id}`])
    assert.equal(videoOf(typed), '', typed);
  const at = (minutes: string, seconds: string) =>
    ask('youtube-time-link-maker', { video: id, minutes, seconds });
  assert.equal(at('1', '35').copy, `https://youtu.be/${id}?t=95`);
  assert.equal(at('61', '5').under, 'The video starts at 1:01:05');
});

test('a place: both links read as one address, and nothing without one', () => {
  const answer = ask('map-and-directions-link-maker', {
    place: 'Kettle & Kerb',
    address: '4 Mill Road, Leeds',
    by: 'walking',
  });
  const [show, way] = answer.lists![0].items.map(({ copy }) => copy!);
  const to = 'Kettle & Kerb, 4 Mill Road, Leeds';
  assert.equal(new URL(show).searchParams.get('query'), to);
  assert.equal(new URL(way).searchParams.get('destination'), to);
  assert.equal(new URL(way).searchParams.get('travelmode'), 'walking');
  assert.equal(ask('map-and-directions-link-maker').copy, '');
});

test('chat links: a username or a link to it, never another address', () => {
  assert.equal(chatName('https://t.me/clay_club?x=1', 'telegram'), 'clay_club');
  assert.equal(chatName('facebook.com/clay.club/', 'messenger'), 'clay.club');
  assert.equal(chatName('evil.com/x', 'telegram'), '');
  assert.equal(chatName('+44 7700 900123', 'telegram'), '');
  const url = new URL(
    ask('telegram-and-messenger-link-maker', {
      user: '@clay_club',
      message: '@you & me',
    }).copy
  );
  assert.equal(url.searchParams.get('text'), ' @you & me');
  assert.equal(
    ask('telegram-and-messenger-link-maker', {
      user: 'clay.club',
      app: 'messenger',
    }).copy,
    'https://m.me/clay.club'
  );
});

test('names for a channel: ten, each handle one that YouTube takes', () => {
  for (const kind of ['teach', 'watch', 'talk'])
    for (const [topic, name] of [
      ['old bikes', ''],
      ['crème brûlée for beginners', 'Zoë'],
    ]) {
      const { items } = ask(
        'youtube-channel-name-ideas',
        { kind, topic },
        'usd',
        ONCE,
        name
      ).lists![0];
      assert.equal(new Set(items.map(({ label }) => label)).size, 10);
      for (const { note } of items) assert.match(note!, /^@[a-z\d]{3,30}$/);
    }
});

test('names for a shop: at most 20 letters, without spaces', () => {
  for (const [make, word] of [
    ['candles', 'fern'],
    ['', ''],
    ['watercolors', 'huckleberry'],
    ['Töpfe & Co', 'É'],
  ])
    for (const { label } of ask('etsy-shop-name-ideas', { make, word })
      .lists![0].items)
      assert.match(label, /^[A-Za-z\d]{4,20}$/, label);
  assert.equal(ask('etsy-shop-name-ideas').lists![0].items.length, 12);
});

test('texts for a channel: nothing left open where a box is empty', () => {
  const answer = ask('youtube-channel-description-writer', {
    who: '',
    when: '',
    first: '',
    link: 'example.com/me',
  });
  assert.equal(answer.big, 'Fixing old bikes without a workshop.');
  assert.match(answer.copy, /example\.com\/me/);
  assert.doesNotMatch(answer.copy, / {2}|, for\b|\n{3}/);
});

test('bios for TikTok: six, none over 80 characters', () => {
  for (const typed of [
    {} as Record<string, string>,
    { what: '', who: '', place: '', offer: '' },
    { what: 'x'.repeat(40), offer: 'y'.repeat(30) },
  ]) {
    const { items } = ask('tiktok-bio-ideas', typed).lists![0];
    assert.ok(items.length >= 1);
    for (const { copy } of items) assert.ok(signs(copy!) <= 80, copy);
  }
  assert.equal(ask('tiktok-bio-ideas').lists![0].items.length, 6);
});

test('headlines for LinkedIn: six, under 220, also with empty boxes', () => {
  for (const typed of [
    {} as Record<string, string>,
    { role: '', who: '', result: '', proof: '', look: 'yes' },
  ]) {
    const { items } = ask('linkedin-headline-ideas', typed).lists![0];
    assert.equal(items.length, 6);
    for (const { label } of items) assert.ok(label.length <= 220, label);
  }
});

const pictures = (...seen: Seen[]) => JSON.stringify(seen);

test('a picture is cut to a shape from its middle, or from its top', () => {
  assert.deepEqual(partOf({ width: 400, height: 100 }, 1), [0.375, 0, 0.25, 1]);
  assert.deepEqual(partOf({ width: 100, height: 400 }, 1), [0, 0.375, 1, 0.25]);
  assert.deepEqual(
    partOf({ width: 100, height: 400 }, 1, 'top'),
    [0, 0, 1, 0.25]
  );
});

test('the main colors: the most first, clear parts left out', () => {
  const dots = (color: number[], count: number) =>
    Array.from({ length: count }, () => color).flat();
  const data = [
    ...dots([250, 250, 250, 255], 50),
    ...dots([200, 30, 30, 255], 30),
    ...dots([20, 40, 160, 255], 15),
    ...dots([0, 255, 0, 0], 90),
  ];
  assert.deepEqual(mainColors(data), ['#fafafa', '#c81e1e', '#1428a0']);
  // One color over and over is still an answer.
  assert.deepEqual(mainColors(dots([9, 9, 9, 255], 4)), ['#090909']);
  assert.deepEqual(mainColors([]), []);
});

test('colors from a photo: its own, on a page that can be read', () => {
  const colors = ['#202020', '#303030', '#404040', '#505050', '#606060'];
  const answer = ask('color-palette-from-photo', {
    photo: pictures({ width: 10, height: 10, colors }),
  });
  assert.equal(answer.copy.split('\n').length, 5);
  assert.equal(answer.sheets!.items[0].marks.length, 10);
  assert.ok(contrast(answer.page.yours!.page, '#141414') > 7);
  assert.match(answer.note, /close to each other/);
  assert.match(ask('color-palette-from-photo').label, /example/);
});

test('a profile: three to a row, the middle of each picture', () => {
  const photos = pictures(
    ...Array.from({ length: 4 }, () => ({ width: 1600, height: 900 }))
  );
  const answer = ask('instagram-grid-planner', { photos });
  const [sheet] = answer.sheets!.items;
  assert.equal(sheet.width, 1088);
  assert.equal(sheet.marks.filter(({ kind }) => kind === 'picture').length, 4);
  assert.match(answer.note, /4 of them are wider/);
  assert.equal(
    ask('instagram-grid-planner', {
      photos: pictures(
        ...Array.from({ length: 12 }, () => ({ width: 3, height: 4 }))
      ),
    }).big,
    '12 pictures, 4 rows'
  );
});

test('a carousel: the parts join up and cover the photo', () => {
  const answer = ask('carousel-splitter', {
    photo: pictures({ width: 4000, height: 1000 }),
    parts: '4',
    last: '',
  });
  const parts = answer.sheets!.items.map(({ marks: [mark] }) => {
    assert.ok(mark.kind === 'picture');
    return mark.part;
  });
  assert.equal(parts.length, 4);
  parts.slice(1).forEach(([left], at) => {
    const [before, , wide] = parts[at];
    assert.ok(Math.abs(before + wide - left) < 1e-9);
  });
  assert.ok(parts[0][0] >= 0 && parts[3][0] + parts[3][2] <= 1 + 1e-9);
  assert.equal(ask('carousel-splitter', { parts: '99' }).big, '11 pictures');
  assert.match(
    ask('carousel-splitter', {
      photo: pictures({ width: 900, height: 300 }),
    }).note,
    /too small/
  );
});

test('covers: a letter where there is no sign, and none for an empty line', () => {
  const answer = ask('highlight-cover-maker', {
    covers: writeRows([
      { name: 'dates', sign: '' },
      { name: '', sign: '🎂' },
      { name: ' ', sign: ' ' },
    ]),
  });
  const words = answer.sheets!.items.map(
    ({ marks }) => marks.find((mark) => mark.kind === 'words')!.text
  );
  assert.deepEqual(words, ['D', '🎂']);
  assert.equal(
    ask('highlight-cover-maker', { covers: '[]' }).sheets!.items.length,
    0
  );
});

test('safe zones: the red parts and the free one make the whole screen', () => {
  for (const [app, { top, bottom, left, right }] of Object.entries(APPS)) {
    const answer = ask('safe-zone-checker', { app });
    const [, frame] = answer.sheets!.items;
    const red = frame.marks
      .flatMap((mark) => (mark.kind === 'fill' ? [mark.at] : []))
      .reduce((sum, [, , w, h]) => sum + w * h, 0);
    const free = (1080 - left - right) * (1920 - top - bottom);
    assert.equal(red + free, 1080 * 1920, app);
  }
  assert.equal(ask('safe-zone-checker').big, '38%');
});

test('a tested code: what’s wrong with it, and no password on the screen', () => {
  const code = {
    text: 'https://example.com/menu',
    squares: 25,
    inverted: false,
    contrast: 21,
  };
  const tested = (changes: Partial<typeof code>) =>
    ask('qr-code-tester', {
      code: pictures({
        width: 500,
        height: 500,
        code: { ...code, ...changes },
      }),
    });
  assert.equal(tested({}).big, 'It’s good to print');
  assert.equal(tested({}).under, 'A web page');
  assert.equal(
    tested({ inverted: true, contrast: 2, text: 'http://bit.ly/x' }).big,
    'It works, with 4 things to fix'
  );
  const wifi = tested({ text: 'WIFI:T:WPA;S:Kettle;P:to\\;p secret;;' });
  assert.equal(wifi.lists![0].items[0].label, 'WIFI:T:WPA;S:Kettle;P:•••;;');
  assert.equal(wifi.copy, '');
  assert.equal(
    ask('qr-code-tester', {
      code: pictures({ width: 5, height: 5, code: null }),
    }).big,
    'We can’t read a code in it'
  );
});

test('a code to call, to text and to write', () => {
  const typed = {
    phone: '+44 20 7946 0000',
    email: 'me@example.com',
    words: 'Hi! A & B?',
  };
  const code = (way: string) =>
    ask('contact-qr-code-maker', { ...typed, way }).link!.href;
  assert.equal(code('call'), 'tel:+442079460000');
  assert.equal(code('text'), 'SMSTO:+442079460000:Hi! A & B?');
  assert.equal(new URL(code('email')).searchParams.get('body'), 'Hi! A & B?');
  assert.equal(ask('contact-qr-code-maker').link, undefined);
});

test('a phone: the screen has the shape of one, whatever the size', () => {
  for (const size of ['post', 'story', 'wide']) {
    const [sheet] = ask('phone-mockup-maker', {
      size,
      ground: 'none',
      shot: pictures({ width: 1170, height: 2532 }),
    }).sheets!.items;
    const shot = sheet.marks.find((mark) => mark.kind === 'picture')!;
    const [x, y, w, h] = shot.at;
    assert.ok(Math.abs(h / w - 2.16) < 0.01, size);
    assert.ok(x > 0 && y > 0 && x + w < sheet.width && y + h < sheet.height);
    assert.equal(
      sheet.marks[0].kind === 'fill' && sheet.marks[0].round! > 0,
      true
    );
  }
});

test('a post: stars, lines and dashes, and nothing inside a word', () => {
  assert.equal(formatPost('*Hi* you'), '𝗛𝗶 you');
  assert.equal(formatPost('- one\n* two'), '• one\n• two');
  for (const plain of ['2 * 3 * 4', 'snake_case_name', '* ', 'a*b*c', '__'])
    assert.equal(formatPost(`x ${plain}`), `x ${plain}`.trim());
});

test('an ebook: Amazon’s two shares, its delivery and its limits', () => {
  assert.equal(kindle(9.99, 2).high.toFixed(2), '6.69');
  assert.equal(kindle(12.99, 1).fits, true);
  assert.equal(kindle(13, 1).fits, false);
  assert.equal(kindle(2.99, 0).delivery, 0.01);
  assert.equal(
    ask('ebook-royalty-calculator', { price: '14.99' }).big,
    '$5.25'
  );
  assert.match(
    ask('ebook-royalty-calculator', { price: '1', size: '5' }).under,
    /from \$1\.99/
  );
  // A heavy file can make the smaller share the better one.
  const heavy = kindle(2.99, 9);
  assert.equal(heavy.best, heavy.low);
});

test('TikTok: a range, or their own number, and never more than all views', () => {
  assert.equal(ask('tiktok-money-calculator').big, '$80 to $200');
  assert.equal(ask('tiktok-money-calculator', { pay: '0.80' }).big, '$160');
  assert.equal(
    ask('tiktok-money-calculator', { part: '300', pay: '1' }).big,
    '$400'
  );
  assert.ok(ask('tiktok-money-calculator', { views: '', price: '' }).big);
});

test('Twitch: subs at each share, and the rest as it is', () => {
  const only = { prime: '0', bits: '0', ads: '0', tips: '0', subs: '100' };
  const twitch = (typed: Record<string, string>) =>
    ask('twitch-income-calculator', { ...only, ...typed }).big;
  assert.equal(twitch({}), '$299.50');
  assert.equal(twitch({ share: '70' }), '$419.30');
  assert.equal(twitch({ subs: '0', prime: '4', bits: '150' }), '$10.50');
  assert.match(
    ask('twitch-income-calculator', { ...only, hours: '0' }).under,
    /tax/
  );
});

test('a link’s end: its name, and what to look twice at', () => {
  const way = (...all: string[]) => ({ way: JSON.stringify(all), end: 'page' });
  const answer = ask('where-does-this-link-go', {
    ...way('https://a.co/x', 'http://www.xn--pypal-4ve.com/?gclid=1'),
    title: 'Sign in',
  });
  assert.equal(answer.big, 'xn--pypal-4ve.com');
  assert.equal(answer.lists![1].items.length, 2);
  assert.equal(answer.copy, 'http://www.xn--pypal-4ve.com/');
  assert.equal(
    ask('where-does-this-link-go', way('https://a.co/x')).lists![0].title,
    'It goes straight there'
  );
  assert.match(ask('where-does-this-link-go').label, /example/);
  assert.ok(ask('where-does-this-link-go', { way: '[1,{}]' }).big);
});

test('the sales page checker asks what its route answers', () => {
  const ids = CALCULATORS['sales-page-checker'].fields
    .map(({ id }) => id)
    .filter((id) => id !== 'address');
  assert.deepEqual([...ids].sort(), [...SALES_CHECKS].sort());
  assert.equal(ask('sales-page-checker').big, '7 of 10');
  assert.equal(
    ask(
      'sales-page-checker',
      Object.fromEntries(ids.map((id) => [id, 'unsure']))
    ).under,
    'Tick what’s true to get an answer'
  );
});

test('moved links: their names and addresses are on the page', () => {
  const links = writeRows([
    { label: 'Order', url: 'shop.example.com/a?b=1' },
    { label: '', url: 'example.com' },
    { label: 'Odd', url: 'javascript:alert(1)' },
  ]);
  const answer = ask('link-in-bio-importer', { links, about: 'Cakes' });
  assert.equal(answer.big, '1 link');
  assert.equal(answer.copy, 'Order: https://shop.example.com/a?b=1');
  assert.match(
    JSON.stringify(answer.page.made.swap),
    /https:\/\/shop\.example\.com\/a\?b=1/
  );
  assert.equal(answer.page.tagline, 'Cakes');
  assert.equal(ask('link-in-bio-importer', { links: '[]' }).copy, '');
});

test('each tool has its share picture (scripts/share-images/tools.mjs)', () => {
  for (const slug of ['', ...Object.keys(CALCULATORS).map((one) => `/${one}`)])
    assert.ok(existsSync(`public/og/tools${slug}.png`), slug);
});

const ODD = ['', '0', 'abc', '-3', '1,284', '9'.repeat(30), '٣', '100'];

for (const slug of Object.keys(CALCULATORS) as ToolSlug[])
  test(`${slug}: any input gives a calm answer in every currency`, () => {
    for (const facts of [
      NO_FACTS,
      FEES,
      ofCompany({ card_fixed: 1, monthly: 9, tax: 5, away: 1, convert: 1 }),
    ])
      for (const { fields } of [withFacts(CALCULATORS[slug], facts)])
        for (const currency of Object.keys(TOOL_CURRENCIES) as ToolCurrency[])
          for (const typed of ODD) {
            const everywhere = Object.fromEntries(
              fields
                .filter(({ kind }) => kind !== 'choice' && kind !== 'tick')
                .map(({ id }) => [id, typed])
            );
            const each = fields.map(({ id }) => ({ [id]: typed }));
            // And in every box of a list.
            for (const { id, columns } of fields)
              if (columns)
                each.push({
                  [id]: writeRows([
                    Object.fromEntries(columns.map((one) => [one.id, typed])),
                    {},
                  ]),
                });
            for (const one of [everywhere, ...each]) {
              const answer = ask(slug, one, currency, ONCE, '', facts);
              const said = JSON.stringify(answer);
              assert.doesNotMatch(
                said,
                /NaN|Infinity|undefined|-[$€£₹]|[$€£₹]-/
              );
              for (const { amount } of [
                ...(answer.parts ?? []),
                ...(answer.bars ?? []),
              ])
                assert.ok(amount >= 0, `${slug} ${said}`);
            }
          }
  });

for (const slug of Object.keys(CALCULATORS) as ToolSlug[])
  test(`${slug}: the person on its page is in the group it names`, () => {
    // A server that hasn't met them yet looks there, and nowhere else.
    const { fields } = CALCULATORS[slug] as Calculator;
    const picks = fields.flatMap(({ id, options }) =>
      (options ?? []).map(([pick]) => ({ [id]: pick }))
    );
    for (const typed of [{}, ...picks]) {
      const { group, person } = ask(slug, typed).page;
      const near = GROUPS.find(({ id }) => id === group)?.people ?? [];
      assert.ok(
        Object.hasOwn(PEOPLE, person) || near.some(({ id }) => id === person),
        `${person} isn’t in ${group}`
      );
    }
  });

for (const slug of Object.keys(CALCULATORS) as ToolSlug[])
  test(`${slug}: the page it becomes says the answer`, async () => {
    const { page, big } = ask(slug, {}, 'inr', RUPEES);
    if (page.group) await fetchPage(page.group, page.person);
    const demo = demoOf(page, 'Asha');
    const said = JSON.stringify(blocksOf(demo));
    // The others answer with a page, a list or a link, tested above.
    if (slug.endsWith('-price-calculator')) assert.ok(said.includes(big), said);
    assert.ok(said.includes('Asha'));
    // Nothing on it is still in the made-up person's dollars, unless the tool
    // says which money it is in.
    const { only, currencyOf } = CALCULATORS[slug] as Calculator;
    if (!only && !currencyOf) assert.doesNotMatch(said, /\$\d/);
    assert.equal(madePage(demo).named, true);
    assert.equal(madePage(demo).address, 'asha');
    // The app takes at most this many letters (its src/lib/home-start.ts).
    assert.ok(keepHref(demo).length < 24000);
  });

test('a company’s fee: its share, the payment’s, and the tax on both', () => {
  const pay = (typed: Record<string, string>, facts: Facts) =>
    ask(COMPANY_TOOLS[1], { amount: '100', ...typed }, 'usd', ONCE, '', facts);
  const plain = pay({}, ofCompany({ fixed: 0.5 }));
  assert.equal(plain.big, '$89.50');
  assert.equal(plain.under, 'The fees are $10.50');
  assert.match(plain.note, /1 January 2027/);
  const both = pay(
    {},
    ofCompany({ card_percent: 3, card_fixed: 0.3, tax: 10 })
  );
  assert.equal(both.big, '$85.37');
  assert.equal(valueOf(both.parts!, 'Example'), '$11');
  assert.equal(valueOf(both.parts!, 'Taking the payment'), '$3.63');
  // A plan's price comes off the month once, never off one sale.
  const plan = pay({ times: '2' }, ofCompany({ monthly: 30 }));
  assert.equal(plan.big, '$90');
  assert.equal(valueOf(plan.rows!, 'From 2 a month'), '$150');
});

test('a company’s fee: where the buyer is, and another currency', () => {
  const facts = ofCompany({ europe: 1, away: 2, convert: 5 });
  const kept = (typed: Record<string, string>) =>
    ask(COMPANY_TOOLS[1], { amount: '100', ...typed }, 'usd', ONCE, '', facts)
      .big;
  assert.equal(kept({}), '$90');
  assert.equal(kept({ buyer: 'europe' }), '$89');
  assert.equal(kept({ buyer: 'away', convert: 'yes' }), '$83');
});

test('a company’s ways: each in its own money, the best first', () => {
  const facts = ofCompany(
    {},
    { label: 'A code', percent: 2 },
    { label: 'At home', currency: 'inr', percent: 1 }
  );
  const answer = ask(COMPANY_TOOLS[1], {}, 'usd', ONCE, '', facts);
  const [{ items }] = answer.lists!;
  assert.deepEqual(
    items.map(({ label, value }) => [label, value]),
    [
      ['A code', '$490'],
      ['A button', '$450'],
    ]
  );
  const calculator = withFacts(CALCULATORS[COMPANY_TOOLS[1]], facts);
  assert.equal(currencyIn(calculator, {}, 'inr'), 'inr');
  assert.equal(currencyIn(calculator, { way: '0' }, 'inr'), 'usd');
  // Nobody starts with 1,000 dollars because their own money is the rupee.
  const dollars = withFacts(CALCULATORS[COMPANY_TOOLS[1]], ofCompany({}));
  assert.equal(startOf(dollars.fields[0], 'inr'), '50');
});

test('a company’s record with no fee, no day or another tool is left out', () => {
  for (const wrong of [
    { percent: '' },
    { percent: 'ten' },
    { card_fixed: -1 },
    { checked: '' },
    { currency: 'jpy' },
    { label: ' ' },
    { tool: 'stripe-fee-calculator' },
  ])
    assert.deepEqual(ofCompany(wrong).companies, []);
  assert.equal(ofCompany({ percent: '0' }).companies.length, 1);
});

test('with no record each company’s tool asks for the fee', () => {
  for (const slug of COMPANY_TOOLS) {
    assert.equal(ask(slug).label, 'Before fees');
    assert.equal(ask(slug, { amount: '100', share: '5' }).big, '$95');
  }
});

test('the price that covers a fee leaves what it should', () => {
  for (const rate of [
    [3, 0.3],
    [10.5, 0.49],
    [2, 0],
  ] as const)
    for (const keep of [1, 19, 49.99, 1200]) {
      const price = askFor(keep, rate);
      const left = price - feeOf(price, rate);
      assert.ok(left >= keep - 1e-9 && left < keep + 0.02, `${keep}`);
    }
  assert.equal(feeOf(0.1, [3, 0.3]), 0.1);
  assert.equal(askFor(0, [3, 0.3]), 0);
});

test('a post or an example leads to tools that fit its words', () => {
  const slugs = TOOLS.map(({ slug }) => slug as string);
  for (const slug of TOOLS_ABOUT) assert.ok(slugs.includes(slug), slug);
  for (const [words, first] of [
    ['Tattoo booking form with a deposit', 'tattoo-price-calculator'],
    ['Link in bio for small business: a café’s page', 'qr-code-menu-maker'],
    ['Do QR codes expire?', 'link-qr-code-maker'],
    ['Stop answering ‘how much?’ in your DMs', 'price-list-maker'],
    ['$29 a month before your first sale', 'monthly-or-pay-once'],
    [
      'Murals for cafés, schools and offices.',
      'art-commission-price-calculator',
    ],
  ])
    assert.equal(toolsAbout(words)[0], first, words);
  // Three at most, none twice, and none at all when nothing fits.
  const many = toolsAbout('Sell a tattoo, a cake, a podcast and an ebook');
  assert.equal(many.length, 3);
  assert.equal(new Set(many).size, 3);
  assert.deepEqual(toolsAbout('Your page now tells you what happened'), []);
  assert.deepEqual(toolsAbout('One book a month, read together.'), []);
});

test('an example page always has tools: its trade first, then its kind', () => {
  const tools = (category: 'local' | 'art', tagline: string) =>
    toolsForExample({ category, name: 'A name', tagline }).map(
      ({ slug }) => slug
    );
  assert.deepEqual(tools('local', 'Fresh bread from our bakery.'), [
    'cake-price-calculator',
    'price-list-maker',
    'google-review-link-generator',
  ]);
  assert.equal(tools('art', 'Nothing that says what.').length, 3);
});

test('each tool has its own title that fits in Google, and three tools lead to it', () => {
  const titles = new Set<string>();
  const linksIn = new Map<string, number>();
  for (const tool of TOOLS) {
    assert.ok(`${tool.title} | Levuche`.length <= TITLE_LIMIT, tool.title);
    assert.ok(tool.description.length <= 165, tool.slug);
    titles.add(tool.title);
    const others = relatedTools(tool).map(({ slug }) => slug);
    assert.ok(others.length >= 3 && others.length <= 5, tool.slug);
    assert.equal(new Set(others).size, others.length, tool.slug);
    assert.ok(!others.includes(tool.slug), tool.slug);
    // Its own three stay first.
    assert.deepEqual(others.slice(0, 3), tool.related.slice(0, 3));
    for (const slug of others) linksIn.set(slug, (linksIn.get(slug) ?? 0) + 1);
  }
  assert.equal(titles.size, TOOLS.length);
  for (const { slug } of TOOLS)
    assert.ok((linksIn.get(slug) ?? 0) >= 3, `few tools lead to ${slug}`);
});
