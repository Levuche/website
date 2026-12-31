import assert from 'node:assert/strict';
import { test } from 'node:test';
import { previewOf } from './link-preview.ts';
import { checkPage, PAGE_CHECKS, pageAddress } from './page-check.ts';
import { readPage } from './read-page.ts';

const GOOD = `<!doctype html><html><head>
<title>Asha Bakes</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Eggless cakes in Leeds, made to order.">
<meta property="og:image" content="https://example.com/cake.png">
</head><body>
<h1>Asha Bakes</h1><p>Eggless cakes in Leeds, order by Thursday.</p>
<img src="cake.jpg" alt="A lemon drip cake"><img src="line.svg" alt="">
<a href="https://example.com/a">Lemon cake, &pound;38</a>
<a href="mailto:asha@example.com">Ask about a date</a>
</body></html>`;

const POOR = `<html><head><title>Home</title></head><body>
<!-- <h1>Not this</h1> --><h1></h1>
<img src="a.jpg"><img src="b.jpg" alt="x">
${Array.from({ length: 12 }, (_, at) => `<a href="/l${at}">Click here</a>`).join('')}
<a href="/x">www.example.com/shop</a>
<p>Links and more links, and a few more of them to look at.</p>
</body></html>`;

const SCRIPTS = `<html><head><title>Asha Bakes | Links</title>
<meta name="viewport" content="width=device-width">
<script>document.write('<h1>Asha</h1>')</script></head>
<body><div id="root"></div><noscript>Turn on JavaScript</noscript></body></html>`;

const passed = (html: string) =>
  Object.values(checkPage(html)).filter((one) => one === 'yes').length;

test('a page with everything passes all ten', () => {
  assert.equal(passed(GOOD), 10);
  assert.deepEqual(
    Object.keys(checkPage(GOOD)).sort(),
    [...PAGE_CHECKS].sort()
  );
});

test('a poor page fails what it should', () => {
  assert.deepEqual(checkPage(POOR), {
    safe: 'yes',
    name: 'no',
    about: 'yes',
    few: 'no',
    clear: 'no',
    price: 'no',
    reach: 'no',
    share: 'no',
    phone: 'no',
    pictures: 'no',
  });
});

test('a page drawn by a script says what can’t be told', () => {
  const answers = checkPage(SCRIPTS);
  assert.equal(answers.name, 'yes');
  assert.equal(answers.phone, 'yes');
  assert.equal(answers.share, 'no');
  for (const id of ['about', 'few', 'price', 'reach', 'pictures'] as const)
    assert.equal(answers[id], 'unsure', id);
});

test('a page made to be slow is still read in a moment', () => {
  const start = performance.now();
  for (const piece of [
    '<p>',
    '<a href="x">',
    '<!--',
    '<',
    '<meta ',
    '<script>',
    '&#',
  ])
    checkPage(piece.repeat(Math.floor(1_000_000 / piece.length)));
  assert.ok(performance.now() - start < 5000);
});

test('only a public page’s address is read', () => {
  for (const [typed, read] of [
    ['asha.example.com', 'https://asha.example.com/'],
    [' https://example.com/asha#top ', 'https://example.com/asha'],
    ['http://example.com/a?b=1', 'https://example.com/a?b=1'],
    ['EXAMPLE.com', 'https://example.com/'],
    ['asha.levuche.page', 'https://asha.levuche.page/'],
    ['bücher.example.com', 'https://xn--bcher-kva.example.com/'],
  ])
    assert.equal(pageAddress(typed)?.href, read, typed);
  for (const typed of [
    '',
    'asha',
    'localhost',
    'http://localhost:3000',
    '127.0.0.1',
    'https://2130706433',
    'https://0x7f.1',
    'https://[::1]/',
    'https://169.254.169.254/latest',
    'https://example.com:8443',
    'https://user:pass@example.com',
    'https://printer.local',
    'https://db.internal',
    'https://levuche.com',
    'https://app.levuche.com/sites',
    'ftp://example.com',
    'file:///etc/passwd',
    'javascript:alert(1)',
    'example.com/a b',
    `example.com/${'a'.repeat(600)}`,
  ])
    assert.equal(pageAddress(typed), null, typed);
});

const page = (body: string, init: ResponseInit = {}) =>
  new Response(body, { headers: { 'content-type': 'text/html' }, ...init });
const moved = (to: string) =>
  new Response(null, { status: 302, headers: { location: to } });

test('a page is read once, with each redirect checked again', async () => {
  const asked: string[] = [];
  const site = (answers: Response[]) =>
    ((url: URL) => {
      asked.push(url.href);
      return Promise.resolve(answers.shift()!);
    }) as unknown as typeof fetch;

  assert.deepEqual(
    await readPage('example.com', site([moved('/asha'), page('Hi')])),
    { html: 'Hi', url: 'https://example.com/asha' }
  );
  assert.deepEqual(asked, ['https://example.com/', 'https://example.com/asha']);

  for (const to of ['http://127.0.0.1/', 'https://db.internal/', 'ftp://a.com'])
    assert.deepEqual(await readPage('example.com', site([moved(to)])), {
      error: 'refused',
    });
  const round = Array.from({ length: 9 }, () => moved('/again'));
  assert.deepEqual(await readPage('example.com', site(round)), {
    error: 'refused',
  });
  assert.equal(round.length, 5);
  assert.deepEqual(
    await readPage('example.com', site([page('No', { status: 403 })])),
    { error: 'refused' }
  );
  const picture = new Response('x', {
    headers: { 'content-type': 'image/png' },
  });
  assert.deepEqual(await readPage('example.com', site([picture])), {
    error: 'unreadable',
  });
  assert.deepEqual(await readPage('127.0.0.1', site([])), { error: 'address' });
  // Never more than about a megabyte.
  const big = await readPage('example.com', site([page('a'.repeat(3e6))]));
  assert.ok('html' in big && big.html.length < 3e6);
});

test('a link’s preview: its own tags first, and only a public picture', () => {
  const at = 'https://example.com/shop/';
  assert.deepEqual(previewOf(GOOD, at), {
    title: 'Asha Bakes',
    text: 'Eggless cakes in Leeds, made to order.',
    picture: 'https://example.com/cake.png',
  });
  const own = (tags: string) =>
    previewOf(`<head><title>Home</title>${tags}</head>`, at);
  assert.equal(
    own('<meta property="og:title" content="Tea &amp; cake">').title,
    'Tea & cake'
  );
  const picture = (to: string) =>
    own(`<meta property="og:image" content="${to}">`).picture;
  assert.equal(picture('/a.png'), 'https://example.com/a.png');
  assert.equal(picture('a.png'), 'https://example.com/shop/a.png');
  for (const wrong of ['http://example.com/a.png', 'javascript:x', 'data:,x'])
    assert.equal(picture(wrong), '', wrong);
  assert.deepEqual(previewOf('', at), { title: '', text: '', picture: '' });
  assert.equal(
    own(`<meta name="description" content="${'a'.repeat(900)}">`).text.length,
    500
  );
});
