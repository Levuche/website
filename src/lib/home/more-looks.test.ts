import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { contrast } from './color.ts';
import {
  addLooks,
  HEADINGS,
  lookOf,
  MORE_LOOK_COUNT,
  yourLook,
  type Heading,
} from './looks.ts';
import { MORE_LOOKS } from './more-looks.ts';
import { LOOK_IDS } from './people.ts';

// Read as text: Node runs no TypeScript from node_modules.
const themes = readFileSync(
  'node_modules/@levuche/ui/src/system/examples/themes.ts',
  'utf8'
);

test('each look still on its way has its place held', () => {
  assert.equal(Object.keys(MORE_LOOKS).length, MORE_LOOK_COUNT);
});

test('the looks behind All looks are the example pages’ own', () => {
  for (const [id, { label, cards, theme }] of Object.entries(MORE_LOOKS)) {
    const from = themes.indexOf(`    id: '${id}',`);
    assert.notEqual(from, -1, id);
    const source = themes.slice(from, themes.indexOf("    id: '", from + 9));
    const [bg, surface, surface2, border, text, text2, , accent, onAccent] =
      source.match(/'#[\da-f]{3,8}'/gi)!.map((one) => one.slice(1, -1));
    assert.deepEqual(
      [
        theme.background,
        theme.surface,
        theme.surface2,
        theme.border,
        theme.text,
        theme.text2,
        theme.accent,
        theme.onAccent,
      ],
      [bg, surface, surface2, border, text, text2, accent, onAccent],
      `${id} has changed in @levuche/ui: copy it to more-looks.ts`
    );
    assert.ok(source.includes(`name: '${label}'`), label);
    // The home page draws no glass cards; those are flat here.
    assert.ok(
      source.includes(`cards: '${cards}'`) ||
        (cards === 'flat' && source.includes("cards: 'glass'")),
      id
    );
  }
});

test('they join the ones on the page from the start', () => {
  addLooks(MORE_LOOKS);
  const ids = [...LOOK_IDS, ...Object.keys(MORE_LOOKS)];
  assert.equal(new Set(ids.map((id) => lookOf(id).label)).size, ids.length);
});

test('any two colors make a page people can read', () => {
  const some = ['00', '55', 'aa', 'ff'];
  const colors = some.flatMap((r) =>
    some.flatMap((g) => some.map((b) => `#${r}${g}${b}`))
  );
  for (const page of colors)
    for (const button of colors) {
      const { theme } = yourLook({ page, button, heading: 'outfit' });
      const say = (what: string, a: string, b: string, least: number) =>
        assert.ok(
          contrast(a, b) >= least,
          `${page} ${button} ${what} ${contrast(a, b).toFixed(2)}`
        );
      assert.equal(theme.background, page);
      say('words', theme.text, page, 4.5);
      say('small words', theme.text2, page, 4.5);
      say('words on cards', theme.text, theme.surface, 4.5);
      say('small words on cards', theme.text2, theme.surface, 4.5);
      say('button words', theme.onAccent, theme.accent, 4.5);
      say('button', theme.accent, page, 3);
      say('button on cards', theme.accent, theme.surface, 3);
    }
  for (const heading of Object.keys(HEADINGS) as Heading[])
    assert.ok(
      yourLook({ page: '#fff', button: '#000', heading }).theme.headingFont
    );
});
