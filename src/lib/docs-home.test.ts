import assert from 'node:assert/strict';
import { test } from 'node:test';
import { homeLinks, liveLinks, sitePath, troubleItems } from './docs-home.ts';

test('homeLinks keeps one place, in order, with site paths only', () => {
  const records = [
    {
      title: 'Guides',
      text: 'Every guide',
      link: '/docs/guides',
      place: 'card',
      order: 2,
    },
    {
      title: 'Get started',
      text: 'First steps',
      link: '/docs/guides/sites',
      place: 'card',
      order: 1,
    },
    {
      title: 'Elsewhere',
      link: 'https://example.com',
      place: 'card',
      order: 3,
    },
    { title: 'Sneaky', link: '//example.com', place: 'card', order: 4 },
    { title: '', link: '/docs', place: 'card', order: 5 },
    {
      title: 'Publish',
      link: '/docs/guides/publishing',
      place: 'start-here',
      order: 1,
    },
  ];
  assert.deepEqual(homeLinks(records, 'card'), [
    { title: 'Get started', text: 'First steps', href: '/docs/guides/sites' },
    { title: 'Guides', text: 'Every guide', href: '/docs/guides' },
  ]);
  assert.deepEqual(homeLinks(records, 'start-here'), [
    { title: 'Publish', text: '', href: '/docs/guides/publishing' },
  ]);
});

test('troubleItems lists the bold problems of the section only', () => {
  const doc = [
    '## Steps',
    '',
    '- **Not this**: a step.',
    '',
    '## If something goes wrong',
    '',
    '- **"Your last change didn\'t save."**: check that',
    "  you're online.",
    '- **"This picture is too big"** or **"couldn\'t be opened"**: use a JPEG.',
    '* **A [link](/x) in it**: fine.',
    '- Not bold: left out.',
    '',
    '```',
    '- **In code**: left out.',
    '```',
    '',
    '### A smaller heading inside',
    '',
    '- **Still in**: yes.',
    '',
    '## Questions',
    '',
    '- **After it**: left out.',
  ].join('\n');
  assert.deepEqual(troubleItems(doc), [
    '"Your last change didn\'t save."',
    '"This picture is too big"',
    'A link in it',
    'Still in',
  ]);
  assert.deepEqual(troubleItems('# Title\n\nNo section here.'), []);
});

test('sitePath takes a path, or the path of an address on this site', () => {
  assert.equal(sitePath('/docs/guides'), '/docs/guides');
  assert.equal(
    sitePath('https://levuche.com/docs/guides/sites'),
    '/docs/guides/sites'
  );
  assert.equal(sitePath('https://dev.levuche.com/components'), '/components');
  assert.equal(sitePath('https://www.levuche.com/'), '/');
  for (const bad of [
    'https://app.levuche.com/sites',
    'https://levuche.com.evil.example/docs',
    'http://levuche.com/docs',
    'https://user@levuche.com/docs',
    'javascript:alert(1)',
    '//example.com',
    'docs/guides',
  ]) {
    assert.equal(sitePath(bad), null, bad);
  }
  assert.equal(
    sitePath('https://preview.example.dev/docs', ['preview.example.dev']),
    '/docs'
  );
});

test('liveLinks drops docs links to docs that are not there', () => {
  const links = [
    { title: 'Get started', text: '', href: '/docs/guides/sites' },
    { title: 'Guides', text: '', href: '/docs/guides' },
    { title: 'Fees', text: '', href: '/docs/legal/fees#md-who' },
    { title: 'Docs', text: '', href: '/docs' },
    { title: 'Sections', text: '', href: '/components' },
  ];
  const known = new Set(['/docs/legal', '/docs/legal/fees']);
  assert.deepEqual(
    liveLinks(links, known).map((link) => link.title),
    ['Fees', 'Docs', 'Sections']
  );
  known.add('/docs/guides');
  known.add('/docs/guides/sites');
  assert.equal(liveLinks(links, known).length, 5);
});
