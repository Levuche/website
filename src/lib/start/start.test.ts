import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { GROUPS } from '../home/niches/index.ts';
import { newRelicBootstrap } from '../new-relic.ts';
import { roomToday, type Counts } from './count.ts';
import { isPlainLink, placesFor, readOwn } from './own.ts';
import { readLine } from './prices.ts';
import { readLink, readNumber } from './reach.ts';
import { siteOf } from './read-site.ts';
import { isPrivatePath, seePath } from './see-path.ts';
import { newName } from './shared.ts';
import { indiaTrade, worldTrade } from './trades.ts';

const said = (typed: string, money = '₹') =>
  readLine(typed, money).items.map(({ title, price }) => `${title}=${price}`);

test('a line of things and prices becomes a list', () => {
  assert.deepEqual(said('Thali 120, half thali 80, kheer 60'), [
    'Thali=₹120',
    'Half thali=₹80',
    'Kheer=₹60',
  ]);
  assert.deepEqual(said('Chocolate cake 1kg - Rs 1,500; cupcakes ₹300/-'), [
    'Chocolate cake 1kg=₹1,500',
    'Cupcakes=₹300',
  ]);
  assert.deepEqual(said('haircut for $55 and blowout $45', '$'), [
    'Haircut=$55',
    'Blowout=$45',
  ]);
  assert.deepEqual(said('કેક ૫૦૦\nરોટલી ૧૦'), ['કેક=₹500', 'રોટલી=₹10']);
});

test('it says when it isn’t sure', () => {
  // One kind of price on a page, however it was typed.
  assert.equal(readLine('Battery 1800', '₹').items[0].price, '₹1,800');
  assert.equal(readLine('Wedding 125000', '₹').items[0].price, '₹1,25,000');
  assert.equal(readLine('Wedding 12500.50', '$').items[0].price, '$12,500.50');
  assert.equal(readLine('Thali 120, kheer 60', '₹').sure, true);
  assert.equal(readLine('home food in Adajan, thali 120', '₹').sure, false);
  assert.equal(readLine('  ', '₹').sure, false);
  assert.deepEqual(readLine('120', '₹').items, []);
});

test('a number someone types is one a button can open', () => {
  for (const typed of ['98765 43210', '098765-43210', '+91 98765 43210'])
    assert.equal(readNumber(typed, true)?.digits, '919876543210', typed);
  assert.equal(readNumber('૯૮૭૬૫ ૪૩૨૧૦', true)?.shown, '98765 43210');
  for (const typed of ['12345', 'call me', '98765432', '', '5555501234'])
    assert.equal(readNumber(typed, true), null, typed);
  assert.equal(readNumber('(555) 010-0142', false)?.digits, '5550100142');
  assert.equal(readNumber('+44 20 7946 0018', false)?.digits, '+442079460018');
});

test('a link is a place we know, a website of their own or nothing', () => {
  assert.deepEqual(
    readLink('instagram.com/asha.tiffin?igsh=abc&utm_source=qr'),
    {
      href: 'https://instagram.com/asha.tiffin',
      label: 'Instagram',
      site: false,
    }
  );
  assert.equal(
    readLink('@ashatiffin')?.href,
    'https://www.instagram.com/ashatiffin'
  );
  assert.equal(readLink('m.facebook.com/asha')?.label, 'Facebook');
  assert.deepEqual(readLink('http://www.ashatiffin.in/menu'), {
    href: 'https://www.ashatiffin.in/menu',
    label: 'ashatiffin.in',
    site: true,
  });
  for (const typed of [
    'javascript:alert(1)',
    'https://user:pass@evil.com',
    'https://127.0.0.1/',
    'https://site.com:8080/',
    'two words',
    '',
  ])
    assert.equal(readLink(typed), null, typed);
});

test('nothing but plain words, small pictures and known links is read back', () => {
  assert.equal(readOwn({ photo: 'https://evil.com/x.png' }), undefined);
  assert.equal(readOwn({ photo: 'data:image/svg+xml;base64,AAAA' }), undefined);
  assert.equal(
    readOwn({
      reach: { title: 'a', detail: 'b', button: 'c', href: 'https://evil.com' },
    }),
    undefined
  );
  assert.equal(isPlainLink('https://a.com/"onclick="x'), false);
  assert.deepEqual(
    readOwn({
      goods: {
        title: 'Menu',
        items: [{ title: ' A\u2028 b ', price: 5 }, { price: '₹1' }, null],
      },
      links: [{ label: 'x', href: 'javascript:1' }],
      other: 1,
    }),
    { goods: { title: 'Menu', items: [{ title: 'A b', text: '', price: '' }] } }
  );
});

test('their number is under their name and made-up goods make way', () => {
  const goods = { title: 'Menu', items: [{ title: 'A', text: '', price: '' }] };
  const reach = { title: '', detail: '', button: '', href: '' };
  assert.deepEqual(
    placesFor(['profile', 'product', 'shelf', 'faq'], { goods, reach }),
    ['profile', 'tips', 'list', 'faq']
  );
  assert.deepEqual(placesFor(['gallery', 'profile', 'links'], { reach }), [
    'gallery',
    'profile',
    'tips',
    'links',
  ]);
  assert.deepEqual(
    placesFor(['profile', 'product', 'links', 'faq'], {
      as: { name: 'x', tagline: '' },
      goods,
    }),
    ['profile', 'list']
  );
});

test('people in India find their work, in their own words too', () => {
  for (const [typed, person, like] of [
    ['tiffin', 'tiffin', false],
    ['ઘરનું જમવાનું', 'tiffin', false],
    ['I am a plumber in Surat', 'welder', true],
    ['पानी पुरी', 'restaurant', true],
    ['Beauty Parlour', 'mehendi', true],
    ['photographers', 'video-editor', true],
    ['kirana store', 'shop', false],
    ['garba class', 'yoga', true],
    ['laptop repairing', 'welder', true],
    ['snake charmer', null, true],
  ] as const)
    assert.deepEqual(indiaTrade(typed), { person, like }, typed);
});

test('people elsewhere find theirs among all the pages', () => {
  for (const [typed, person, like] of [
    ['dog trainer', 'dog-trainer', false],
    ['I’m a wedding planner', 'wedding-planner', false],
    ['Plumber', 'phone-repair', true],
    ['florist', 'florist', false],
    ['yoga studio', 'yoga', true],
    ['tennis coach', null, true],
    ['hair salon', 'hair-stylist', true],
    ['underwater basket weaver', null, true],
  ] as const) {
    const found = worldTrade(typed, GROUPS);
    assert.equal(found.person, person, typed);
    assert.equal(found.like, like, typed);
  }
});

test('a website’s own data becomes the page', () => {
  const site = siteOf(`<html><head><title>Home | Asha Tiffin</title>
    <meta name="description" content="Home food in Adajan"></head><body>
    <script type="application/ld+json">{broken</script>
    <script type="application/ld+json">{"@graph":[
      {"@type":"Restaurant","name":"Asha Tiffin &amp; Co","telephone":"+91 98765 43210",
       "hasMenu":{"@type":"Menu","hasMenuItem":[
        {"@type":"MenuItem","name":"Full thali","offers":{"@type":"Offer","price":"120.00","priceCurrency":"INR"}},
        {"@type":"MenuItem","name":"Half thali","offers":[{"price":80,"priceCurrency":"INR"}]}]}}]}</script>
    <a href="https://wa.me/919876543210?text=Hi">Chat</a>
    <a href='https://www.instagram.com/ashatiffin/'>Insta</a></body></html>`);
  assert.equal(site.tagline, 'Home food in Adajan');
  assert.equal(site.phone, '+91 98765 43210');
  assert.equal(site.chat, '919876543210');
  assert.deepEqual(site.links, ['https://www.instagram.com/ashatiffin']);
  assert.deepEqual(
    site.items.map(({ title, price }) => [title, price]),
    [
      ['Full thali', '₹120'],
      ['Half thali', '₹80'],
    ]
  );
  const bare = siteOf('<title>Petal Shop - Flowers</title>');
  assert.equal(bare.name, 'Petal Shop');
  assert.deepEqual(bare.items, []);
});

test('a private link is the only address nobody else is told', () => {
  assert.equal(isPrivatePath(seePath(newName())), true);
  for (const path of ['/', '/start', '/start/gu', '/seen', null])
    assert.equal(isPrivatePath(path), false);
  // What New Relic is told to hide, as it stands in the script.
  const hides = newRelicBootstrap({
    accountId: '1',
    licenseKey: 'NRJS-a',
    applicationId: '2',
    region: 'us',
  });
  assert.ok(hides.includes(`"/see/[a-z0-9]+",'g'),replacement:"/see/*"`));
  assert.match(seePath(newName()), /^\/see\/[a-z0-9]+$/);
});

test('a day has room for so many photos and not one more', async () => {
  const database = new DatabaseSync(':memory:');
  // The table docs/DEPLOY.md makes in Cloudflare's own SQLite.
  database.exec(
    'CREATE TABLE days (day TEXT NOT NULL, name TEXT NOT NULL, so INTEGER NOT NULL, PRIMARY KEY (day, name)) WITHOUT ROWID'
  );
  const counts: Counts = {
    prepare: (sql) => ({
      bind: (...values) => ({
        first: async (column) =>
          (
            database.prepare(sql).get(...(values as string[])) as
              Record<string, unknown> | undefined
          )?.[column] ?? null,
      }),
    }),
  };
  const today = new Date('2027-01-01T23:59:00Z');
  // All at once, as a bot would.
  const asked = await Promise.all(
    Array.from({ length: 30 }, () => roomToday(counts, 'read', 10, today))
  );
  assert.equal(asked.filter(Boolean).length, 10);
  assert.equal(await roomToday(counts, 'read', 10, today), false);
  // Another day, and another thing, each start from none.
  assert.ok(await roomToday(counts, 'read', 10, new Date('2027-01-02')));
  assert.ok(await roomToday(counts, 'other', 10, today));
});

test('with nothing to count in, nothing is spent', async () => {
  assert.equal(await roomToday(undefined, 'read', 10), false);
  const broken: Counts = {
    prepare: () => {
      throw new Error('away');
    },
  };
  assert.equal(await roomToday(broken, 'read', 10), false);
});
