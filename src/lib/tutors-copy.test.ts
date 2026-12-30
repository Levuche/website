import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { SELLER_FEE, SELLER_FEE_LIMIT } from './seller-fee.ts';
import {
  MADE_FOR_YOU_HEADLINE,
  MADE_FOR_YOU_PRICE,
  madeForYouMessage,
  SAMPLE_PAGES,
  TUTORS_FEE,
  tutorsFaqs,
  tutorsHeadline,
} from './tutors-copy.ts';

test('the fee is always said whole: the part, the limit and what follows', () => {
  assert.ok(TUTORS_FEE.includes(`${SELLER_FEE} of each sale`));
  assert.ok(TUTORS_FEE.includes(`up to ${SELLER_FEE_LIMIT} a year`));
  assert.ok(TUTORS_FEE.includes('0% until the page’s next year starts'));
});

test('the words read well with a price and without one', () => {
  assert.equal(tutorsHeadline('$9'), 'Your tutoring website. $9, once.');
  assert.equal(tutorsHeadline(''), 'Your tutoring website.');
  assert.ok(tutorsFaqs('$9', '$12')[0].answer.endsWith('at $12 a year.'));
  assert.ok(tutorsFaqs('', '')[0].answer.endsWith('an optional extra.'));
  assert.ok(MADE_FOR_YOU_HEADLINE.includes(MADE_FOR_YOU_PRICE));
});

test('each sample page has its picture and its own address', () => {
  for (const { id, href } of SAMPLE_PAGES) {
    assert.ok(existsSync(`public/tutors/${id}.webp`), id);
    assert.match(href, /^https:\/\/[a-z-]+\.levuche\.page$/);
  }
  assert.equal(new Set(SAMPLE_PAGES.map((s) => s.href)).size, 3);
});

test('the answers go as one message, and an empty one says so', () => {
  const message = madeForYouMessage({
    teach: ' Algebra, grades 8 to 11 ',
    lessons: '',
    now: 'Nowhere yet',
    button: 'Message me',
  });
  assert.ok(message.startsWith('Please make my page'));
  assert.ok(message.includes('to whom: Algebra, grades 8 to 11\n'));
  assert.ok(message.includes('free times: No answer'));
  // The longest answers the form takes still fit the Contact form's 5,000.
  const long = madeForYouMessage({
    teach: 'a'.repeat(500),
    lessons: 'a'.repeat(3000),
    now: 'a'.repeat(500),
    button: 'a'.repeat(50),
  });
  assert.ok(long.length <= 5000);
});
