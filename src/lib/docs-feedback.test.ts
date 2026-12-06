import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  feedbackPage,
  NOTE_MAX,
  readFeedback,
  thanksHref,
} from './docs-feedback.ts';

test('feedbackPage takes docs and section pages only', () => {
  assert.equal(
    feedbackPage('/docs/guides/publishing'),
    '/docs/guides/publishing'
  );
  assert.equal(feedbackPage('/components/link-list'), '/components/link-list');
  for (const bad of [
    '/docs',
    '/pricing',
    'https://levuche.com/docs/x',
    '//evil.example/docs/x',
    '/docs//x',
    '/docs/../pricing',
    '/docs/x?y=1',
    '/components/a/b',
    '',
    undefined,
  ]) {
    assert.equal(feedbackPage(bad), null, String(bad));
  }
});

test('readFeedback needs a page and yes or no, and a short note', () => {
  assert.deepEqual(
    readFeedback({ page: '/docs/guides/sites', helpful: 'yes', note: '  ok ' }),
    { page: '/docs/guides/sites', helpful: true, note: 'ok' }
  );
  assert.deepEqual(
    readFeedback({ page: '/components/spacer', helpful: 'no' }),
    {
      page: '/components/spacer',
      helpful: false,
      note: '',
    }
  );
  assert.equal(
    readFeedback({ page: '/docs/x', helpful: 'maybe' }),
    'invalid_fields'
  );
  assert.equal(
    readFeedback({ page: '/elsewhere', helpful: 'yes' }),
    'invalid_fields'
  );
  assert.equal(
    readFeedback({
      page: '/docs/x',
      helpful: 'no',
      note: 'a'.repeat(NOTE_MAX + 1),
    }),
    'invalid_fields'
  );
});

test('thanksHref names the result and the page', () => {
  assert.equal(
    thanksHref('/docs/guides/sites', 'sent'),
    '/docs/feedback?result=sent&from=%2Fdocs%2Fguides%2Fsites'
  );
  assert.equal(thanksHref(null, 'failed'), '/docs/feedback?result=failed');
});
