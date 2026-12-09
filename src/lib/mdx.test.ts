// The showcase MDX reader (src/lib/mdx.ts): nothing runs, unknown tags are
// unwrapped, and code and prompts stay exact. Run with `npm run test:unit`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parse } from 'acorn';
import { fenceVerbatim, literal, mdxProblems, mdxToHast } from './mdx.ts';

const expr = (code: string) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (parse(`(${code})`, { ecmaVersion: 'latest' }) as any).body[0].expression;

test('literal keeps plain data and nothing else', () => {
  assert.deepEqual(literal(expr('[["a", 1], ["b", -2]]')), [
    ['a', 1],
    ['b', -2],
  ]);
  assert.deepEqual(literal(expr('{ src: "x", alt: `y` }')), {
    src: 'x',
    alt: 'y',
  });
  assert.equal(literal(expr('alert(1)')), undefined);
  assert.equal(literal(expr('window')), undefined);
  assert.equal(literal(expr('`a${b}`')), undefined);
  assert.deepEqual(literal(expr('{ __proto__: { x: 1 }, a: 1 }')), { a: 1 });
});

test('braces inside a CodeBlock or PromptBlock are kept as text', () => {
  const source = [
    '<CodeBlock lang="json">',
    '{ "a": 1 }',
    '</CodeBlock>',
    '',
    '<PromptBlock>',
    'Use {name} here',
    '</PromptBlock>',
  ].join('\n');
  assert.match(fenceVerbatim(source), /```json\n\{ "a": 1 \}\n```/);
  assert.deepEqual(mdxProblems(source), []);
});

const names = (node: unknown): string[] => {
  const n = node as { name?: string; tagName?: string; children?: unknown[] };
  return [n.name ?? n.tagName ?? '', ...(n.children ?? []).flatMap(names)];
};

test('unknown tags, scripts, imports and expressions are left out', async () => {
  const tree = await mdxToHast(
    [
      'import X from "y"',
      '',
      '<script>alert(1)</script>',
      '',
      '<Foo>kept text</Foo>',
      '',
      '{alert(1)}',
      '',
      '<Callout type="tip">ok</Callout>',
      '',
      '# Title',
    ].join('\n')
  );
  const all = names(tree);
  assert.ok(!all.includes('script'));
  assert.ok(!all.includes('Foo'));
  assert.ok(all.includes('Callout'));
  assert.ok(all.includes('h2'));
  assert.ok(!all.includes('h1'));
  assert.match(JSON.stringify(tree), /kept text/);
  assert.doesNotMatch(JSON.stringify(tree), /alert/);
});

test('mdxProblems names what will be left out', () => {
  assert.deepEqual(mdxProblems('<Foo />\n\n{1}'), [
    "<Foo> isn't a showcase component; it is left out.",
    '{expressions} in the text are left out.',
  ]);
});
