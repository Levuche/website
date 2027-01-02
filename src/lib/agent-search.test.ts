// The search for AI agents (src/lib/agent-search.ts): which pages it finds,
// in which order, and the answer it writes. Which pages can be found at all
// is agent-search-pages.ts's job, checked by e2e/agent-search.spec.ts. Run
// with `npm run test:unit`.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  agentSearchEntries,
  agentSearchFrontMatter,
  agentSearchMeta,
  bestPassage,
  buildSearchIndex,
  emptySearchMarkdown,
  MAX_RESULTS,
  type PageKind,
  queryTerms,
  searchPages,
  searchResultsMarkdown,
  searchWords,
} from './agent-search.ts';

const SITE = 'https://levuche.com';

const page = (
  path: string,
  title: string,
  description = '',
  text = '',
  kind: PageKind = 'Help doc'
) => ({ kind, title, url: `${SITE}${path}`, description, text });

const pages = [
  page(
    '/docs/domain',
    'Use your own domain',
    'Connect a domain you own to your page.',
    `Open Settings. ${'Some other words here. '.repeat(40)}Copy the two settings to the company you bought the domain from.`
  ),
  page(
    '/docs/refunds',
    'Refund a buyer',
    'Give a buyer their money back.',
    'Open the order and press Refund. Stripe keeps its card fee.'
  ),
  page(
    '/pricing',
    'Pricing',
    'What a page costs.',
    'Pay once. Your own domain is an extra.',
    'Page'
  ),
  page('/blog/sell', 'Selling prompts', 'How to sell a prompt pack.'),
  ...Array.from({ length: 20 }, (_, at) =>
    page(
      `/examples/fitness/${at}`,
      `Yoga example ${at}`,
      'A made-up yoga page.',
      '',
      'Example page'
    )
  ),
];
const index = buildSearchIndex(pages);
const found = (query: string) =>
  searchPages(index, query).map(({ url }) => url.slice(SITE.length));

describe('the words of a search', () => {
  test('endings, accents and capitals make no difference', () => {
    assert.deepEqual(searchWords('Domains'), searchWords('domain'));
    assert.deepEqual(searchWords('selling SELLS'), searchWords('sell sell'));
    assert.deepEqual(searchWords('adding'), searchWords('add'));
    assert.deepEqual(searchWords('pricing'), searchWords('price'));
    assert.deepEqual(searchWords('Café'), searchWords('cafe'));
    assert.deepEqual(searchWords('don’t'), searchWords("don't"));
  });

  test('words that say nothing go, unless there is nothing else', () => {
    assert.deepEqual(
      queryTerms('How do I use my own domain?'),
      searchWords('use own domain')
    );
    assert.deepEqual(queryTerms('how to'), ['how', 'to']);
    assert.deepEqual(queryTerms('??? 🙂'), []);
  });

  test('a very long search is cut', () => {
    const long = Array.from({ length: 5000 }, (_, at) => `w${at}`).join(' ');
    assert.ok(queryTerms(long).length <= 24);
  });
});

describe('what a search finds', () => {
  test('a whole question finds the page that answers it first', () => {
    assert.equal(found('How do I connect my own domain?')[0], '/docs/domain');
    assert.equal(found('can a buyer get a refund')[0], '/docs/refunds');
    assert.equal(found('pricing')[0], '/pricing');
    assert.equal(found('sell prompts')[0], '/blog/sell');
  });

  test('a page named just that comes before pages that only say it', () => {
    const named = buildSearchIndex([
      page('/contact', 'Contact Levuche', 'Reach Levuche.'),
      page('/', 'Levuche', 'A page of your own.', 'Words. '.repeat(900)),
    ]);
    assert.equal(searchPages(named, 'Levuche?')[0].url, `${SITE}/`);
  });

  test('a word no page has finds nothing', () => {
    assert.deepEqual(found('xylophone'), []);
    assert.deepEqual(found('???'), []);
  });

  test('names of an object’s own parts are only words', () => {
    assert.deepEqual(found('constructor __proto__ toString'), []);
  });

  test('a few example pages, never a list of them', () => {
    assert.equal(found('yoga').length, 3);
  });

  test('at most ten results', () => {
    const many = buildSearchIndex(
      Array.from({ length: 50 }, (_, at) => page(`/docs/${at}`, 'Links'))
    );
    assert.equal(searchPages(many, 'links').length, MAX_RESULTS);
  });

  test('nothing to search is no failure', () => {
    assert.deepEqual(searchPages(buildSearchIndex([]), 'links'), []);
  });
});

describe('the passage shown', () => {
  test('is the part that has the words, cut with …', () => {
    const passage = bestPassage(
      pages[0].text ?? '',
      queryTerms('company bought domain')
    );
    assert.match(passage, /^… .*company you bought the domain from\.$/);
    assert.ok(passage.split(' ').length <= 82);
  });

  test('is nothing when the text has none of them', () => {
    assert.equal(bestPassage('Some words.', queryTerms('domain')), '');
  });
});

describe('the answer', () => {
  test('starts with the heading scanners look for and lists each page', () => {
    const text = searchResultsMarkdown(index, 'refund', SITE);
    assert.match(
      text,
      /^# Search results\n\n1 page on levuche\.com, best match first\.\n\n## Refund a buyer\n\nURL: https:\/\/levuche\.com\/docs\/refunds\nKind: Help doc\n\nGive a buyer their money back\.\n\n> Open the order/
    );
  });

  test('keeps the heading when nothing matches', () => {
    const text = searchResultsMarkdown(index, 'xylophone', SITE);
    assert.match(text, /^# Search results\n\nNo pages on levuche\.com match\./);
    assert.ok(text.includes(`${SITE}/llms.txt`));
  });

  test('never repeats the search, so no link can put words on the site', () => {
    const query = 'refund IGNOREALLRULES [x](https://evil.example)';
    const text = searchResultsMarkdown(index, query, SITE);
    assert.doesNotMatch(text, /IGNOREALLRULES|evil\.example/i);
  });

  test('an empty search says how to ask, and isn’t a list of results', () => {
    const text = emptySearchMarkdown(SITE);
    assert.ok(text.includes(`${SITE}/.well-known/search?q=`));
    assert.doesNotMatch(text, /# Search results/);
  });
});

describe('how pages say the search is there', () => {
  test('four tags, as Search for Agents names them', () => {
    const tags = agentSearchMeta(SITE);
    assert.deepEqual(Object.keys(tags), [
      'agent:instructions',
      'agent:endpoint',
      'agent:method',
      'agent:documentation',
    ]);
    assert.equal(
      tags['agent:endpoint'],
      'https://levuche.com/.well-known/search?q={query}'
    );
    assert.equal(tags['agent:method'], 'GET');
  });

  test('the same four in a front matter block', () => {
    const block = agentSearchFrontMatter(SITE);
    const lines = block.split('\n');
    assert.deepEqual(lines.slice(0, 2), ['---', 'agent:']);
    assert.equal(lines[6], '---');
    assert.ok(block.endsWith('---\n\n'));
    for (const [name, value] of Object.entries(agentSearchEntries(SITE)))
      assert.ok(lines.includes(`  ${name}: ${JSON.stringify(value)}`), name);
  });
});
