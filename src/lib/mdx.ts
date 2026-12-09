import type { Expression, Node as EsNode } from 'estree';
import type { Root as HastRoot } from 'hast';
import type { Code, Root as MdastRoot, RootContent } from 'mdast';
import type { MdxJsxAttribute, MdxJsxFlowElement } from 'mdast-util-mdx-jsx';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';

/**
 * MDX for the showcase case studies (src/lib/showcase-data.ts), drawn on
 * the server WITHOUT running any code: an entry's text comes from
 * Buildbase, and Workers can't `eval` anyway. The text is parsed as MDX
 * (Markdown with JSX tags), then:
 *
 * - `import`/`export` lines and `{expressions}` between text are dropped;
 * - a tag in `MDX_COMPONENTS` stays and is drawn by our component; any other
 *   tag (`<div>`, `<script>`, `<Foo>`) is replaced by what's inside it;
 * - an attribute's `{value}` is read as a plain value only (text, numbers,
 *   true/false/null, lists and objects of those). Anything else, such as a
 *   function call, becomes undefined. Spread attributes are dropped;
 * - fenced code becomes `<CodeBlock>`, and `<PromptBlock>`'s and
 *   `<CodeBlock>`'s inside is kept as its exact text (`text`), so a prompt
 *   or a command is copied as written;
 * - a `#` heading in the body is made a `##`, since the page has its h1.
 *
 * The result is a hast tree for `hast-util-to-jsx-runtime`, with
 * `literalEvaluater` as its evaluator (src/components/showcases/mdx-body.tsx).
 */

export const MDX_COMPONENTS = [
  'Screenshot',
  'DeviceGallery',
  'BeforeAfter',
  'PromptBlock',
  'Steps',
  'Step',
  'SettingsTable',
  'Callout',
  'CodeBlock',
] as const;
export type MdxComponentName = (typeof MDX_COMPONENTS)[number];

const KNOWN = new Set<string>(MDX_COMPONENTS);
/** Tags left out with everything inside them. */
const DROP = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'noscript',
  'template',
  'form',
]);
/** Components whose inside is their exact text, never Markdown. */
const VERBATIM = new Set(['PromptBlock', 'CodeBlock']);

type AnyNode = RootContent & {
  children?: AnyNode[];
  name?: string | null;
  attributes?: MdxJsxFlowElement['attributes'];
};

/** A value written as `{...}`: only plain data is kept. */
export function literal(node: EsNode | null | undefined): unknown {
  if (!node) return undefined;
  switch (node.type) {
    case 'Literal':
      return 'regex' in node || 'bigint' in node ? undefined : node.value;
    case 'TemplateLiteral':
      return node.expressions.length === 0
        ? node.quasis.map((q) => q.value.cooked ?? '').join('')
        : undefined;
    case 'ArrayExpression':
      return node.elements.map((el) =>
        !el || el.type === 'SpreadElement' ? undefined : literal(el)
      );
    case 'ObjectExpression': {
      const out: Record<string, unknown> = {};
      for (const prop of node.properties) {
        if (prop.type !== 'Property' || prop.computed || prop.kind !== 'init')
          continue;
        const key =
          prop.key.type === 'Identifier'
            ? prop.key.name
            : prop.key.type === 'Literal'
              ? String(prop.key.value)
              : null;
        if (key === null || key === '__proto__') continue;
        out[key] = literal(prop.value as EsNode);
      }
      return out;
    }
    case 'UnaryExpression': {
      const value = literal(node.argument);
      if (node.operator === '-' && typeof value === 'number') return -value;
      if (node.operator === '+' && typeof value === 'number') return value;
      return undefined;
    }
    case 'Identifier':
      return undefined;
    default:
      return undefined;
  }
}

/**
 * The evaluator `hast-util-to-jsx-runtime` asks for `{...}` values. It also
 * asks it for a tag's component (`<Steps>` is the identifier `Steps`), which
 * is looked up in `components` only.
 */
export function literalEvaluater(components: Record<string, unknown>) {
  return () => ({
    evaluateExpression: (expression: Expression) =>
      expression.type === 'Identifier' &&
      Object.hasOwn(components, expression.name)
        ? components[expression.name]
        : literal(expression),
    evaluateProgram: () => undefined,
  });
}

/** The lines between `start` and `end` in `source`, with their indent removed. */
function sliceText(source: string, start: number, end: number): string {
  const lines = source.slice(start, end).replace(/\r\n?/g, '\n').split('\n');
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const indent = Math.min(
    ...lines
      .filter((line) => line.trim())
      .map((line) => /^[ \t]*/.exec(line)![0].length)
  );
  return lines
    .map((line) => line.slice(Number.isFinite(indent) ? indent : 0))
    .join('\n');
}

function attr(name: string, value: string): MdxJsxAttribute {
  return { type: 'mdxJsxAttribute', name, value };
}

/** The exact text inside a PromptBlock or CodeBlock. */
function verbatim(node: AnyNode, source: string): string {
  const kids = node.children ?? [];
  // A fenced block inside: its own text, without the fences.
  if (kids.length === 1 && kids[0].type === 'code')
    return (kids[0] as Code).value;
  const first = kids[0]?.position?.start.offset;
  const last = kids[kids.length - 1]?.position?.end.offset;
  if (first === undefined || last === undefined) return '';
  return sliceText(source, first, last);
}

function langOf(node: AnyNode): string {
  const kids = node.children ?? [];
  if (kids.length === 1 && kids[0].type === 'code')
    return (kids[0] as Code).lang ?? '';
  return '';
}

/** Walks the Markdown tree and makes it safe and ready to draw (see top). */
export function cleanTree(tree: MdastRoot, source: string): MdastRoot {
  const walk = (nodes: AnyNode[]): AnyNode[] =>
    nodes.flatMap((node): AnyNode[] => {
      switch (node.type) {
        case 'mdxjsEsm':
        case 'mdxFlowExpression':
        case 'mdxTextExpression':
        case 'html':
          return [];
        case 'heading':
          if (node.depth === 1) node.depth = 2;
          break;
        case 'paragraph': {
          // `<Callout>…</Callout>` on one line is read as text inside a
          // paragraph; draw it as a block of its own (a box can't sit in a <p>).
          const kids = (node.children ?? []).filter(
            (kid) => !(kid.type === 'text' && !kid.value.trim())
          );
          if (
            kids.length === 1 &&
            kids[0].type === 'mdxJsxTextElement' &&
            KNOWN.has(kids[0].name ?? '')
          ) {
            const block = { ...kids[0], type: 'mdxJsxFlowElement' } as AnyNode;
            return walk([block]);
          }
          break;
        }
        case 'code': {
          const code = node as Code;
          const block: MdxJsxFlowElement = {
            type: 'mdxJsxFlowElement',
            name: 'CodeBlock',
            attributes: [
              attr('lang', code.lang ?? ''),
              attr('text', code.value),
            ],
            children: [],
          };
          return [block as AnyNode];
        }
        case 'mdxJsxFlowElement':
        case 'mdxJsxTextElement': {
          const name = node.name ?? '';
          if (DROP.has(name.toLowerCase())) return [];
          if (!KNOWN.has(name)) return walk(node.children ?? []);
          node.attributes = (node.attributes ?? []).filter(
            (a) =>
              a.type === 'mdxJsxAttribute' &&
              // `text` on PromptBlock and CodeBlock is ours, and `key` and
              // `ref` mean something to React.
              !['key', 'ref', 'dangerouslySetInnerHTML'].includes(a.name) &&
              !(VERBATIM.has(name) && a.name === 'text')
          );
          if (VERBATIM.has(name)) {
            const lang = langOf(node);
            node.attributes.push(attr('text', verbatim(node, source)));
            if (
              name === 'CodeBlock' &&
              lang &&
              !node.attributes.some(
                (a) => a.type === 'mdxJsxAttribute' && a.name === 'lang'
              )
            )
              node.attributes.push(attr('lang', lang));
            node.children = [];
            return [node];
          }
          break;
        }
      }
      if (node.children) node.children = walk(node.children);
      return [node];
    });
  tree.children = walk(tree.children as AnyNode[]) as RootContent[];
  return tree;
}

/**
 * Inside a <CodeBlock> or <PromptBlock> written over several lines, MDX
 * would read `{` as the start of an expression and `<` as a tag, so JSON or
 * a prompt with braces would break the whole entry. Their inside is fenced
 * first (unless it already is), so it stays exact text.
 */
export function fenceVerbatim(source: string): string {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const open = /^(\s*)<(CodeBlock|PromptBlock)(\s[^>]*)?>\s*$/.exec(lines[i]);
    if (!open) {
      out.push(lines[i]);
      continue;
    }
    const close = lines.findIndex(
      (line, at) => at > i && new RegExp(`^\\s*</${open[2]}>\\s*$`).test(line)
    );
    if (close < 0) {
      out.push(lines[i]);
      continue;
    }
    const inside = lines.slice(i + 1, close);
    const firstText = inside.find((line) => line.trim());
    out.push(lines[i]);
    if (firstText && /^\s*(```|~~~)/.test(firstText)) {
      out.push(...inside);
    } else {
      const longest = Math.max(
        2,
        ...inside.map((line) =>
          (line.match(/`+/g) ?? []).reduce((m, r) => Math.max(m, r.length), 0)
        )
      );
      const fence = '`'.repeat(longest + 1);
      const lang = /\slang=["']([\w+-]+)["']/.exec(open[3] ?? '')?.[1] ?? '';
      out.push(open[1] + fence + lang, ...inside, open[1] + fence);
    }
    out.push(lines[close]);
    i = close;
  }
  return out.join('\n');
}

const PASS = ['mdxJsxFlowElement', 'mdxJsxTextElement'] as const;

/** MDX text to a cleaned hast tree (see the top of this file). */
export async function mdxToHast(raw: string): Promise<HastRoot> {
  const source = fenceVerbatim(raw);
  const parser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);
  let mdast: MdastRoot;
  try {
    mdast = parser.parse(source) as MdastRoot;
  } catch (error) {
    // Text that isn't valid MDX (an unclosed tag, a stray `<` or `{`): draw
    // it as plain Markdown instead of failing the page, and say so in the
    // log so the entry can be fixed.
    console.warn(
      'Showcase MDX could not be read; drawing it as Markdown:',
      error instanceof Error ? error.message : String(error)
    );
    mdast = unified().use(remarkParse).use(remarkGfm).parse(source);
  }
  cleanTree(mdast, source);
  const hast = (await unified()
    .use(remarkGfm)
    .use(remarkRehype, { passThrough: [...PASS] } as Parameters<
      typeof remarkRehype
    >[1])
    .use(rehypeSlug)
    .run(mdast)) as HastRoot;
  return hast;
}

/** Problems an entry's MDX has, for the import script and the tests. */
export function mdxProblems(raw: string): string[] {
  const source = fenceVerbatim(raw);
  const problems: string[] = [];
  let tree: MdastRoot;
  try {
    tree = unified()
      .use(remarkParse)
      .use(remarkMdx)
      .use(remarkGfm)
      .parse(source) as MdastRoot;
  } catch (error) {
    return [
      `Not valid MDX: ${error instanceof Error ? error.message : String(error)}`,
    ];
  }
  const visit = (nodes: AnyNode[]) => {
    for (const node of nodes) {
      if (
        (node.type === 'mdxJsxFlowElement' ||
          node.type === 'mdxJsxTextElement') &&
        node.name &&
        !KNOWN.has(node.name)
      )
        problems.push(
          `<${node.name}> isn't a showcase component; it is left out.`
        );
      if (node.type === 'mdxjsEsm')
        problems.push('import/export lines are left out.');
      if (
        node.type === 'mdxFlowExpression' ||
        node.type === 'mdxTextExpression'
      )
        problems.push('{expressions} in the text are left out.');
      if (node.children) visit(node.children);
    }
  };
  visit(tree.children as AnyNode[]);
  return [...new Set(problems)];
}
