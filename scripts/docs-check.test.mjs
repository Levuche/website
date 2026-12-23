import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import {
  allowedNames,
  boldNames,
  checkDocs,
  docsFromStandIn,
  folderTree,
  monthsBetween,
  picturesWithoutAlt,
  sectionsWithoutDoc,
  siteLinks,
  unknownBold,
} from './docs-check.mjs';

/** A small /components.json, shaped like the real one. */
const CATALOG = {
  look: {
    settings: [
      {
        name: 'cardShadow',
        label: 'Shadow',
        values: 'One of: none (None), soft (Soft)',
      },
    ],
  },
  sections: [
    {
      type: 'creator-header',
      name: 'Profile',
      settings: [
        { name: 'name', label: 'Name', values: 'Up to 80 characters' },
        {
          name: 'avatarShape',
          label: 'Picture shape',
          values: 'One of: circle (Circle), rounded (Rounded)',
        },
      ],
    },
    {
      type: 'link-list',
      name: 'Links',
      settings: [{ name: 'items', label: 'Links', choices: ['Pill', 'Card'] }],
    },
  ],
};

const doc = (content, path = 'sections/profile') => ({
  title: 'A doc',
  path,
  content,
});

const ok = async () => 200;

describe('bold names in a section doc', () => {
  test('section, setting, choice, look and editor names pass', () => {
    const allowed = allowedNames(CATALOG);
    const text =
      'Add **Profile**, set **Picture shape** to **Rounded**, pick **Card**, then **Shadow** and **Soft**, and **Publish**.';
    assert.deepEqual(unknownBold(text, allowed), []);
  });

  test('a name the editor doesn’t show is caught', () => {
    const allowed = allowedNames(CATALOG);
    assert.deepEqual(
      unknownBold('Set **Avatar style** to **Rounded**.', allowed),
      ['Avatar style']
    );
  });

  test('bold inside code is left alone', () => {
    assert.deepEqual(boldNames('Use `**not bold**` and **Name**.'), ['Name']);
  });

  test('only docs with a components: line are held to it', async () => {
    const plain = doc('Choose **Make a page**.', 'guides/start');
    const section = doc(
      '---\ncomponents: [creator-header, link-list]\n---\nChoose **Make a page**.'
    );
    const { errors } = await checkDocs({
      docs: [plain, section],
      catalog: CATALOG,
      linkStatus: ok,
      today: '2026-12-06',
    });
    assert.deepEqual(errors, [
      "/docs/sections/profile: **Make a page** isn't a section, setting or choice name in the editor",
    ]);
  });
});

describe('pictures', () => {
  test('a picture with no alt text is caught', () => {
    assert.deepEqual(
      picturesWithoutAlt('![](/a.png) ![ ](/b.png) ![A cat](/c.png)'),
      ['/a.png', '/b.png']
    );
  });
});

describe('links', () => {
  test('site links are found once, without fragments', () => {
    assert.deepEqual(
      siteLinks(
        '[a](/pricing#plans) [b](https://levuche.com/pricing) [c](https://example.com/x) [d](/docs/x) ![e](/pic.png)'
      ),
      ['/pricing', '/docs/x']
    );
  });

  test('a link that answers 404 is caught, with where it is', async () => {
    const { errors } = await checkDocs({
      docs: [
        doc('---\ncomponents: [creator-header, link-list]\n---\n[x](/gone)'),
      ],
      catalog: CATALOG,
      linkStatus: async (path) => (path === '/gone' ? 404 : 200),
      today: '2026-12-06',
    });
    assert.deepEqual(errors, [
      '/gone answers 404, linked from /docs/sections/profile',
    ]);
  });
});

describe('sections without a doc', () => {
  test('a section no doc covers is caught', async () => {
    const docs = [doc('---\ncomponents: creator-header\n---\nText.')];
    const { errors } = await checkDocs({
      docs,
      catalog: CATALOG,
      linkStatus: ok,
      today: '2026-12-06',
    });
    assert.deepEqual(errors, [
      "/components/link-list: no doc covers it (add it to a doc's components: line)",
    ]);
    assert.deepEqual(
      sectionsWithoutDoc(CATALOG, [{ meta: { components: ['link-list'] } }]),
      ['creator-header']
    );
  });
});

describe('review dates', () => {
  test('months between two days', () => {
    assert.equal(monthsBetween('2026-06-06', '2026-12-06'), 6);
    assert.equal(monthsBetween('2026-06-07', '2026-12-06'), 5);
    assert.equal(monthsBetween('2025-12-31', '2026-01-01'), 0);
  });

  test('a review over six months old is a warning, not an error', async () => {
    const { errors, warnings } = await checkDocs({
      docs: [
        doc(
          '---\nreviewed: 2026-05-01\ncomponents: [creator-header, link-list]\n---\nText.'
        ),
      ],
      catalog: CATALOG,
      linkStatus: ok,
      today: '2026-12-06',
    });
    assert.deepEqual(errors, []);
    assert.deepEqual(warnings, [
      '/docs/sections/profile: last reviewed 2026-05-01, over 6 months ago',
    ]);
  });
});

describe('the stand-in docs', () => {
  test('published help docs are read with their paths', () => {
    const json = JSON.parse(readFileSync('e2e/stand-in/docs.json', 'utf8'));
    const docs = docsFromStandIn(json);
    assert.ok(docs.length > 0);
    // Every doc keeps its folder path (the stand-in has Guides, Reference
    // since #203 and Components since #340).
    assert.ok(
      docs.every((d) => /^(guides|reference|components)\//.test(d.path))
    );
    assert.ok(docs.some((d) => d.path.startsWith('guides/')));
    assert.ok(!docs.some((d) => d.title === 'Draft doc'));
  });
});

describe('the folder tree', () => {
  test('a tree that fails to load leaves the docs on their own folders', async () => {
    const notes = [];
    const tree = await folderTree(
      () => Promise.reject(new Error('Internal server error')),
      (line) => notes.push(line)
    );
    assert.deepEqual(tree, []);
    assert.equal(notes.length, 1);
    const docs = docsFromStandIn({
      folders: tree,
      posts: [
        {
          title: 'Editing your page',
          slug: 'editing',
          published: true,
          folder: { _id: 'f1', slug: 'guides', url: '/docs/guides' },
        },
      ],
    });
    assert.deepEqual(
      docs.map((d) => d.path),
      ['guides/editing']
    );
  });

  test('a tree that loads is passed on', async () => {
    const tree = await folderTree(async () => [{ _id: 'f1', slug: 'guides' }]);
    assert.deepEqual(tree, [{ _id: 'f1', slug: 'guides' }]);
  });
});
