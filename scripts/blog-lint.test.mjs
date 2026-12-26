/**
 * Tests for scripts/blog-lint.mjs. Run with `npm run test:unit`.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { lintPost, parseFrontMatter } from './blog-lint.mjs';

const SCRIPT = fileURLToPath(new URL('./blog-lint.mjs', import.meta.url));

const FIELDS = {
  title: 'How to turn your Instagram link into a website',
  slug: 'turn-instagram-link-into-website',
  folder: 'guides',
  description:
    'Levuche turns the link in your Instagram bio into a small website of your own, in your brand. This guide shows how to set up your page, add sections, publish it and put the address in your bio, step by step, in about ten minutes.',
  seoDescription:
    'Turn the link in your Instagram bio into a small website of your own. Set it up, publish it and share it in about ten minutes.',
  keywords: '[turn instagram link into website, link in bio website]',
  authors: '[test-author]',
  tags: '[instagram]',
  image: 'cover.png',
};

const BODY = `Your Instagram bio has room for one link. Levuche makes that link a small website. See [all guides](/blog/guides) for more.

## What you need

A phone or laptop and about ten minutes. Pricing is on the [pricing page](/pricing).

## Put it live in three steps

1. Sign up.
2. Pick a look.
3. Publish.

## Frequently asked questions

### Do I need a domain?

No. Your page lives at yourname.levuche.page.

### Can I change it later?

Yes. Every publish is saved as a [version](/docs/versions) you can go back to.

### Is there a monthly fee?

No. You pay once per page.`;

/** A draft from the good fields and body, with any of them replaced. */
function draft({ body = BODY, ...fields } = {}) {
  const lines = Object.entries({ ...FIELDS, ...fields })
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${value}`);
  return ['---', ...lines, '---', '', body].join('\n');
}

const messages = (issues) => issues.map((issue) => issue.message).join('\n');

function lineOf(text, needle) {
  return text.split('\n').findIndex((line) => line.includes(needle)) + 1;
}

describe('front matter', () => {
  test('reads values, inline lists and dash lists', () => {
    const { data, keyLines, offset } = parseFrontMatter(
      [
        '---',
        'title: "A title: with a colon"',
        'tags: [one, "two"]',
        'authors:',
        '  - first-author',
        '  - second-author',
        '---',
        'Body',
      ].join('\n')
    );
    assert.equal(data.title, 'A title: with a colon');
    assert.deepEqual(data.tags, ['one', 'two']);
    assert.deepEqual(data.authors, ['first-author', 'second-author']);
    assert.equal(keyLines.tags, 3);
    assert.equal(offset, 7);
  });

  test('a draft with no front matter is blocked', () => {
    const { blocks } = lintPost('Just a body.');
    assert.match(messages(blocks), /No front matter/);
  });
});

describe('a good draft', () => {
  test('has nothing to fix', () => {
    const { blocks } = lintPost(draft());
    assert.deepEqual(blocks, []);
  });

  test('is only told it is short', () => {
    const { warnings } = lintPost(draft());
    assert.deepEqual(
      warnings.map((warning) => warning.message.replace(/^\d+ /, '')),
      ['words: a post under 500 rarely answers the question fully.']
    );
  });
});

describe('blocks', () => {
  test('a dash, on the line it is on', () => {
    const text = draft({ body: `${BODY}\n\nOne thing — then another.` });
    const { blocks } = lintPost(text);
    assert.equal(blocks.length, 1);
    assert.equal(blocks[0].line, lineOf(text, 'One thing'));
    assert.match(blocks[0].message, /Dash/);
  });

  test('beta, early access and words that are not visitor copy', () => {
    for (const sentence of [
      'Levuche is in beta.',
      'Get early access today.',
      'It runs on Buildbase.',
      'Levuche is the merchant of record.',
      'Levuche® pages.',
      'We approve each creator.',
    ]) {
      const { blocks } = lintPost(draft({ body: `${BODY}\n\n${sentence}` }));
      assert.equal(blocks.length, 1, sentence);
    }
  });

  test('also checks the title and short answer', () => {
    const { blocks } = lintPost(draft({ title: 'Levuche beta is open' }));
    assert.match(messages(blocks), /beta/);
  });

  test('selling said to be coming soon', () => {
    for (const sentence of [
      'Selling on Levuche is coming soon.',
      'Levuche can’t take payments yet.',
      'Newsletters aren’t live yet.',
      'Once selling opens, you can sell presets.',
    ]) {
      const { blocks } = lintPost(draft({ body: `${BODY}\n\n${sentence}` }));
      assert.match(messages(blocks), /selling is coming soon/, sentence);
    }
  });

  test('selling written as live, or as elsewhere', () => {
    for (const sentence of [
      'Levuche lets you sell presets to your followers.',
      'Take payments on your page.',
      'Sell your guide from Levuche.',
      'You can sell a guide too.',
      'Your page links to the shop you already use to sell.',
    ]) {
      const { blocks } = lintPost(draft({ body: `${BODY}\n\n${sentence}` }));
      assert.deepEqual(blocks, [], sentence);
    }
  });

  test('Levuche’s fee as any number but 5%', () => {
    const { blocks } = lintPost(
      draft({ body: `${BODY}\n\nLevuche takes a 9% fee on each order.` })
    );
    assert.match(messages(blocks), /wrong number/);
    for (const sentence of [
      'Levuche takes 5% of each sale, plus Stripe’s card fee.',
      'Levuche takes 5% per sale, and Stripe takes 2.9% + 30¢.',
      'Gumroad takes a 10% fee on each sale.',
    ]) {
      const { blocks: none } = lintPost(
        draft({ body: `${BODY}\n\n${sentence}` })
      );
      assert.deepEqual(none, [], sentence);
    }
  });

  test('an own domain may be offered, but no place in search promised', () => {
    for (const sentence of [
      'Levuche can show your page at your own domain.',
      'A custom domain doesn’t rank higher on Google.',
      'Nobody can promise you a place on the first page of Google.',
      'Google decides which pages it lists.',
    ]) {
      const { blocks } = lintPost(draft({ body: `${BODY}\n\n${sentence}` }));
      assert.deepEqual(blocks, [], sentence);
    }
    for (const sentence of [
      'Your own domain ranks higher on Google.',
      'Rank better with a domain of your own.',
      'We guarantee your page shows on Google.',
      'Get to the top of Google with Levuche.',
    ]) {
      const { blocks } = lintPost(draft({ body: `${BODY}\n\n${sentence}` }));
      assert.match(messages(blocks), /place in search/, sentence);
    }
  });

  test('a link to a dev or local address', () => {
    const { blocks } = lintPost(
      draft({ body: `${BODY}\n\n[Try it](https://dev.levuche.com/start).` })
    );
    assert.match(messages(blocks), /dev or local address/);
  });

  test('field rules', () => {
    const cases = [
      [{ description: 'Too short to be the short answer.' }, /description is/],
      [{ title: 'x'.repeat(61) }, /add a seoTitle/],
      [{ seoTitle: 'y'.repeat(61) }, /seoTitle is 61/],
      [{ seoDescription: undefined }, /Missing seoDescription/],
      [{ seoDescription: 'z'.repeat(161) }, /seoDescription is 161/],
      [{ slug: 'Bad_Slug' }, /lowercase words/],
      [{ folder: undefined }, /Missing folder/],
      [{ authors: '[]' }, /No authors/],
    ];
    for (const [fields, pattern] of cases) {
      assert.match(messages(lintPost(draft(fields)).blocks), pattern);
    }
  });

  test('a long title is fine with a short seoTitle', () => {
    const { blocks } = lintPost(
      draft({
        title: `${FIELDS.title} without paying every month`,
        seoTitle: 'Turn your Instagram link into a website',
      })
    );
    assert.deepEqual(blocks, []);
  });

  test('an h1 in the body and an image with no alt text', () => {
    const { blocks } = lintPost(
      draft({ body: `# Another title\n\n${BODY}\n\n![](/shot.png)` })
    );
    assert.match(messages(blocks), /Heading level 1/);
    assert.match(messages(blocks), /no alt text/);
  });

  test('code is not checked', () => {
    const { blocks } = lintPost(
      draft({ body: `${BODY}\n\n\`\`\`\nbeta — localhost\n\`\`\`` })
    );
    assert.deepEqual(blocks, []);
  });

  test('HTML comments are not checked, even over several lines', () => {
    const body = `${BODY}\n\n<!-- beta — localhost\nstill a note: early access --!>\n\nKept <!-- beta --> here.`;
    const { blocks } = lintPost(draft({ body }));
    assert.deepEqual(blocks, []);
  });

  test('a comparison needs a fair word for the other option', () => {
    const unfair = lintPost(draft({ folder: 'compare' }));
    assert.match(messages(unfair.blocks), /fair word/);
    const fair = lintPost(
      draft({
        folder: 'compare',
        body: `${BODY}\n\nWhen you only need a few links, a link list is enough.`,
      })
    );
    assert.deepEqual(fair.blocks, []);
  });
});

describe('warnings', () => {
  const warningsFor = (body, fields = {}) =>
    messages(
      lintPost(draft({ body: `${BODY}\n\n${body}`, ...fields })).warnings
    );

  test('stock words only when they cluster', () => {
    assert.match(
      warningsFor('We leverage a seamless journey.'),
      /Stock words: .*leverage.*seamless.*journey/
    );
    assert.doesNotMatch(warningsFor('Every page is a small journey.'), /Stock/);
  });

  test('hedges, US spelling and capitalised coming soon', () => {
    assert.match(warningsFor('It is arguably the best.'), /Hedges/);
    assert.match(warningsFor('Pick a color.'), /US spelling/);
    assert.match(warningsFor('Forms are Coming Soon.'), /lowercase/);
  });

  test('a Title Case title', () => {
    assert.match(
      messages(
        lintPost(
          draft({ title: 'How To Turn Your Instagram Link Into A Site' })
        ).warnings
      ),
      /Title Case/
    );
  });

  test('straight quotes', () => {
    assert.match(warningsFor('It\'s "great".'), /3 straight quote marks/);
  });

  test('sentences of the same length in a row', () => {
    assert.match(
      warningsFor(
        'This sentence has six words here. This one also has six words. Here are six more words again. And six words make this one.'
      ),
      /\d sentences in a row/
    );
  });

  test('too few questions, links and headings', () => {
    const { warnings } = lintPost(
      draft({ body: 'One paragraph and nothing else.' })
    );
    const text = messages(warnings);
    assert.match(text, /0 questions/);
    assert.match(text, /0 internal links/);
    assert.match(text, /No link to \/blog or \/docs/);
    assert.match(text, /Fewer than 2 h2/);
  });

  test('features not live in production and real page addresses', () => {
    assert.match(warningsFor('Pick a starting layout.'), /not live/);
    assert.match(warningsFor('See priya.levuche.page.'), /real page address/);
  });

  test('a price that does not link the pricing page', () => {
    const { warnings } = lintPost(
      draft({
        body:
          BODY.replace('[pricing page](/pricing)', 'pricing page') +
          '\n\nIt costs $9.',
      })
    );
    assert.match(
      messages(warnings),
      /1 price: check each against \/pricing and link it/
    );
  });

  test('a warm-up or long opening', () => {
    const warmUp = lintPost(
      draft({ body: `Have you ever wanted a website?\n\n${BODY}` })
    );
    assert.match(messages(warmUp.warnings), /Warm-up opening/);
    const long = lintPost(
      draft({
        body: `${'This opening sentence goes on and on '.repeat(5)}until it ends.\n\n${BODY}`,
      })
    );
    assert.match(messages(long.warnings), /Opening sentence of \d+ words/);
  });

  test('an opening that repeats the In short box', () => {
    const { warnings } = lintPost(
      draft({ body: `${FIELDS.description}\n\n${BODY}` })
    );
    assert.match(messages(warnings), /repeats the In short box/);
  });

  test('a heading that is only a label', () => {
    assert.match(warningsFor('## Conclusion\n\nThat is it.'), /is a label/);
    assert.match(
      warningsFor('## Pricing\n\nIt is $9.'),
      /"Pricing" is a label/
    );
  });

  test('a long stretch with nothing to look at', () => {
    const wall = Array.from(
      { length: 12 },
      (_, i) =>
        `Paragraph ${i} keeps going with plain words and no break at all, which is hard to read on a phone screen when you are busy and tired.`
    ).join('\n\n');
    assert.match(warningsFor(wall), /Over 300 words with nothing to look at/);
  });

  test('a clickbait title', () => {
    assert.match(
      messages(
        lintPost(
          draft({
            title:
              'The secret trick to turn your Instagram link into a website',
          })
        ).warnings
      ),
      /clickbait/
    );
  });

  test('the main keyword missing from the title', () => {
    assert.match(
      messages(
        lintPost(draft({ title: 'Make a page in ten minutes' })).warnings
      ),
      /Title doesn’t use the main keyword|Title doesn't use the main keyword/
    );
  });
});

describe('running it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'blog-lint-'));
  const drafts = join(dir, '.blog-drafts');
  mkdirSync(drafts);
  const good = join(drafts, 'good.md');
  const bad = join(drafts, 'bad.md');
  writeFileSync(good, draft());
  writeFileSync(bad, draft({ title: 'Levuche beta' }));
  after(() => rmSync(dir, { recursive: true, force: true }));

  const hook = (input) =>
    spawnSync(process.execPath, [SCRIPT, '--hook'], {
      input: typeof input === 'string' ? input : JSON.stringify(input),
      encoding: 'utf8',
    });

  test('the hook stops a draft with something to fix', () => {
    const result = hook({ tool_name: 'Write', tool_input: { file_path: bad } });
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Blog lint: \d+ to fix/);
  });

  test('the hook passes warnings back as context', () => {
    const result = hook({ tool_name: 'Edit', tool_input: { file_path: good } });
    assert.equal(result.status, 0);
    const output = JSON.parse(result.stdout);
    assert.equal(output.hookSpecificOutput.hookEventName, 'PostToolUse');
    assert.match(output.hookSpecificOutput.additionalContext, /nothing to fix/);
  });

  test('the hook ignores other files and bad input', () => {
    for (const input of [
      { tool_name: 'Edit', tool_input: { file_path: SCRIPT } },
      'not json',
      {},
    ]) {
      const result = hook(input);
      assert.equal(result.status, 0);
      assert.equal(result.stdout, '');
    }
  });

  test('the command fails when a draft has something to fix', () => {
    const fails = spawnSync(process.execPath, [SCRIPT, good, bad], {
      encoding: 'utf8',
    });
    assert.equal(fails.status, 1);
    assert.match(fails.stdout, /2 drafts: \d+ to fix/);
    const passes = spawnSync(process.execPath, [SCRIPT, good], {
      encoding: 'utf8',
    });
    assert.equal(passes.status, 0);
  });
});
