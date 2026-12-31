// A guide's opening paragraph shows once (website#526). Run with
// `npm run test:unit`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withoutRepeatedLead } from './repeated-lead.ts';

const lead = 'Set up **tax** for your sales in [Settings](/settings).';

test('drops a first paragraph that repeats the description', () => {
  const body = `${lead}\n\n## Before you start\n\nMore words.\n`;
  assert.equal(
    withoutRepeatedLead(body, 'Set up tax for your sales in Settings.'),
    '## Before you start\n\nMore words.\n'
  );
});

test('keeps a first paragraph that says something else', () => {
  const body = 'Another opening.\n\nMore words.\n';
  assert.equal(withoutRepeatedLead(body, 'The summary.'), body);
});

test('keeps the body when there is no description', () => {
  const body = `${lead}\n\nMore words.\n`;
  assert.equal(withoutRepeatedLead(body, undefined), body);
  assert.equal(withoutRepeatedLead(body, '  '), body);
});

test('never drops a heading or a list', () => {
  assert.equal(
    withoutRepeatedLead('## Summary\n\nText.', 'Summary'),
    '## Summary\n\nText.'
  );
  assert.equal(
    withoutRepeatedLead('- Summary\n\nText.', 'Summary'),
    '- Summary\n\nText.'
  );
});

test('a paragraph over two lines still counts', () => {
  const body = 'Set up tax\nfor your sales.\n\nNext.';
  assert.equal(
    withoutRepeatedLead(body, 'Set up tax for your sales.'),
    'Next.'
  );
});

test('curly and straight quotes say the same', () => {
  assert.equal(
    withoutRepeatedLead(
      'Only the page\'s owner sees "Sales".\n\nNext.',
      'Only the page’s owner sees “Sales”.'
    ),
    'Next.'
  );
});
