// The blog's and docs' part of /llms.txt and /llms-full.txt
// (src/lib/llms-content.ts). Which entries are published is getContentTree's
// job; the e2e tests (e2e/blog.spec.ts) check drafts and archived posts stay
// out of both files. Run with `npm run test:unit`.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { ContentTree, EntryLink, FolderNode } from './content.ts';
import {
  absoluteLinks,
  entryListLlms,
  fullEntryMarkdown,
  isoDay,
  llmsFullTxt,
  nestHeadings,
} from './llms-content.ts';

const url = (path: string) => `https://levuche.com${path}`;

const entry = (
  path: string,
  title: string,
  description = '',
  folder: FolderNode | null = null
): EntryLink => ({
  id: path,
  title,
  description,
  publishedAt: '2026-12-01T09:00:00.000Z',
  updatedAt: '2026-12-03T09:00:00.000Z',
  path,
  tagIds: [],
  authorIds: [],
  image: null,
  folder: folder
    ? { id: folder.id, name: folder.name, path: folder.path }
    : null,
  minutes: 1,
  order: null,
});

const folder = (
  id: string,
  name: string,
  path: string,
  entries: EntryLink[] = [],
  folders: FolderNode[] = []
): FolderNode => ({
  id,
  name,
  slug: path.split('/').pop() ?? path,
  path,
  folders,
  entries,
});

function treeOf(top: EntryLink[], folders: FolderNode[]): ContentTree {
  const under = (list: FolderNode[]): EntryLink[] =>
    list.flatMap((f) => [...f.entries, ...under(f.folders)]);
  return { folders, entries: top, all: [...top, ...under(folders)] };
}

const EMPTY: ContentTree = { folders: [], entries: [], all: [] };

describe('the Blog and Help docs sections of /llms.txt', () => {
  const setup = folder('f2', 'Setup', 'guides/setup', [
    entry('guides/setup/connect', 'Connect your account', 'How to connect.'),
  ]);
  const guides = folder(
    'f1',
    'Guides',
    'guides',
    [entry('guides/first', 'First [guide]', 'The first\nguide.')],
    [setup]
  );
  const tree = treeOf([entry('news', 'News', '')], [guides]);

  test('lists every post with its absolute address and description', () => {
    const text = entryListLlms('Blog', tree, '/blog', url);
    assert.match(text, /^## Blog\n\n/);
    assert.ok(
      text.includes(
        '- [First \\[guide\\]](https://levuche.com/blog/guides/first): The first guide.'
      )
    );
    assert.ok(
      text.includes(
        '- [Connect your account](https://levuche.com/blog/guides/setup/connect): How to connect.'
      )
    );
  });

  test('groups posts under their folder, sub-folders by their path', () => {
    const text = entryListLlms('Blog', tree, '/blog', url);
    assert.ok(text.includes('### Guides\n\n- [First'));
    assert.ok(text.includes('### Guides / Setup\n\n- [Connect'));
    // Posts outside a folder come first, with no description to show.
    assert.ok(text.indexOf('- [News](https://levuche.com/blog/news)\n') > 0);
    assert.ok(text.indexOf('[News]') < text.indexOf('### Guides'));
  });

  test('docs pages are listed under /docs', () => {
    const text = entryListLlms('Help docs', tree, '/docs', url);
    assert.match(text, /^## Help docs\n/);
    assert.match(text, /\]\(https:\/\/levuche\.com\/docs\/guides\/first\)/);
    assert.ok(!text.includes('/blog/'));
  });

  test('is left out when nothing is published', () => {
    assert.equal(entryListLlms('Blog', EMPTY, '/blog', url), '');
  });
});

describe('/llms-full.txt', () => {
  const post = {
    title: 'Placeholder guide',
    url: 'https://levuche.com/blog/guides/placeholder',
    updated: '2026-12-03T09:00:00.000Z',
    description: 'The short answer.',
    body: '## First section\n\nSee [pricing](/pricing) or [elsewhere](https://example.com).\n\n```md\n## not a heading\n```\n\n### A question\n\nAn answer.',
  };

  test('gives a post in full: title, address, date, description, body', () => {
    const text = fullEntryMarkdown(post, url);
    assert.ok(
      text.startsWith(
        '### Placeholder guide\n\nURL: https://levuche.com/blog/guides/placeholder\nUpdated: 2026-12-03\n\nThe short answer.\n\n'
      )
    );
    assert.ok(text.includes('#### First section'));
    assert.ok(text.includes('##### A question'));
    assert.ok(text.includes('[pricing](https://levuche.com/pricing)'));
    assert.ok(text.includes('[elsewhere](https://example.com)'));
    // Code is left as it is.
    assert.ok(text.includes('```md\n## not a heading\n```'));
  });

  test('opens with the intro and puts posts and docs in their sections', () => {
    const text = llmsFullTxt({
      intro: '# Levuche\n\n> Intro.',
      blog: [post],
      docs: [{ ...post, title: 'A help page', url: url('/docs/help') }],
      url,
    });
    assert.ok(text.startsWith('# Levuche\n\n> Intro.\n\n'));
    assert.match(text, / at https:\/\/levuche\.com\/llms\.txt\./);
    const blog = text.indexOf('## Blog\n');
    const docs = text.indexOf('## Help docs\n');
    assert.ok(blog > 0 && docs > blog);
    assert.ok(text.indexOf('### Placeholder guide') > blog);
    assert.ok(text.indexOf('### A help page') > docs);
  });

  test('with nothing published it is the intro alone', () => {
    const text = llmsFullTxt({ intro: '# Levuche', blog: [], docs: [], url });
    assert.ok(text.startsWith('# Levuche\n'));
    assert.ok(!text.includes('## Blog'));
    assert.ok(!text.includes('## Help docs'));
  });
});

describe('helpers', () => {
  test('nestHeadings stops at level six', () => {
    assert.equal(nestHeadings('##### Deep', 2), '###### Deep');
    assert.equal(nestHeadings('#hashtag', 2), '#hashtag');
  });

  test('absoluteLinks leaves other sites and protocol-relative links', () => {
    assert.equal(
      absoluteLinks('[a](/b) [c](//d.example/e)', url),
      '[a](https://levuche.com/b) [c](//d.example/e)'
    );
  });

  test('isoDay reads a date or gives null', () => {
    assert.equal(isoDay('2026-12-03T09:00:00.000Z'), '2026-12-03');
    assert.equal(isoDay('not a date'), null);
    assert.equal(isoDay(null), null);
  });
});
