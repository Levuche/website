import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { CATEGORY_WORDS } from './category-words.ts';
import { layoutBySlug, layoutPath, LAYOUT_WORDS } from './layout-words.ts';

/** Every example's address, from the share pictures made for them. */
const pictures = new URL('../../../public/og/examples/', import.meta.url);
const slugsOf = (category: string) =>
  readdirSync(new URL(`${category}/`, pictures)).map((file) =>
    file.replace(/\.png$/, '')
  );

/** " | Levuche" follows a title, and the whole should fit in 60 characters. */
const TITLE_MAX = 50;

const wordsIn = (texts: string[]) => texts.join(' ').split(/\s+/).length;

test('every category has its words, and only those', () => {
  assert.deepEqual(
    Object.keys(CATEGORY_WORDS).sort(),
    readdirSync(pictures).sort()
  );
});

for (const [id, words] of Object.entries(CATEGORY_WORDS)) {
  test(`${id}: a searched heading, three examples and five questions`, () => {
    assert.match(words.heading, /link in bio templates$/);
    assert.ok(words.heading.length <= TITLE_MAX, words.heading);
    assert.equal(words.best.length, 3);
    const slugs = slugsOf(id);
    for (const { slug } of words.best) assert.ok(slugs.includes(slug), slug);
    assert.equal(words.faqs.length, 5);
    assert.equal(new Set(words.faqs.map((faq) => faq.question)).size, 5);
    assert.match(words.guide.path, /^\/blog\/[a-z-]+\/[a-z0-9-]+$/);
    // Enough to help on its own, before the examples' and layouts' words.
    const count = wordsIn([
      words.suits,
      ...words.advice.flatMap(({ title, text }) => [title, text]),
      ...words.best.map(({ why }) => why),
      ...words.faqs.flatMap(({ question, answer }) => [question, answer]),
    ]);
    assert.ok(count >= 400, `${count} words`);
  });
}

test('no two categories share a question or a heading', () => {
  const all = Object.values(CATEGORY_WORDS);
  const questions = all.flatMap(({ faqs }) => faqs.map((faq) => faq.answer));
  assert.equal(new Set(questions).size, questions.length);
  assert.equal(new Set(all.map(({ heading }) => heading)).size, all.length);
});

test('every layout has its own address and a title that fits', () => {
  const layouts = Object.entries(LAYOUT_WORDS);
  assert.equal(
    new Set(layouts.map(([, { slug }]) => slug)).size,
    layouts.length
  );
  for (const [id, { slug, heading }] of layouts) {
    assert.match(slug, /^[a-z]+(-[a-z]+)*$/);
    assert.ok(heading.length <= TITLE_MAX, heading);
    assert.equal(layoutBySlug(slug), id);
    assert.equal(layoutPath(id), `/examples/layouts/${slug}`);
  }
  assert.equal(layoutBySlug('not-a-layout'), undefined);
});
