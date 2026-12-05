import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';
import { toString as hastToString } from 'hast-util-to-string';
import type { Element, Root, RootContent } from 'hast';

/**
 * BuildBase content bodies (FAQ answers, content blocks, docs) are Markdown,
 * stored exactly as the editor typed them, raw HTML included
 * (https://docs.buildbase.app/content/delivering-content#what-a-read-returns).
 *
 * This turns them into HTML on the server: Markdown and GFM are parsed, any
 * raw HTML is parsed too, and the result goes through `rehype-sanitize`
 * (GitHub's allow-list): no `<script>`, `<style>`, `<iframe>`, event
 * handlers or `javascript:` URLs survive. External links then get
 * `rel="noopener noreferrer"` and open in a new tab.
 *
 * Runs at render time on the server only; nothing here ships to the browser.
 */

export interface RenderedMarkdown {
  /** Sanitised HTML, safe for `dangerouslySetInnerHTML`. */
  html: string;
  /** The same content as plain text (JSON-LD, meta descriptions). */
  text: string;
  /** Its h2 and h3 headings, in order, with their ids (a table of contents). */
  headings: Heading[];
}

export interface Heading {
  /** The heading's id on the page, `md-` prefix included. */
  id: string;
  text: string;
  depth: 2 | 3;
}

/** Every h2 and h3 that has an id, in document order. */
function headingsOf(tree: Root): Heading[] {
  const out: Heading[] = [];
  const visit = (node: Root | RootContent) => {
    if (node.type === 'element') {
      const el = node as Element;
      const id = el.properties?.id;
      if (
        (el.tagName === 'h2' || el.tagName === 'h3') &&
        typeof id === 'string'
      ) {
        const text = hastToString(el).replace(/\s+/g, ' ').trim();
        if (text) out.push({ id, text, depth: el.tagName === 'h2' ? 2 : 3 });
        return;
      }
    }
    if ('children' in node) node.children.forEach(visit);
  };
  visit(tree);
  return out;
}

/**
 * GitHub's allow-list, shared with the long-form renderer
 * (the long-form pages), plus presentational tags editors use:
 * `<u>`, `<mark>`, `<abbr>`, `<figure>`/`<figcaption>` and `<video>` (no
 * autoplay; the CSP's `media-src` decides which hosts play). Script, style,
 * iframe, object, embed, noscript and template are removed with their
 * contents, so none of their text leaks onto the page.
 */
export const schema = {
  ...defaultSchema,
  // Authored ids get this prefix so content cannot clobber the page's ids.
  clobberPrefix: 'md-',
  tagNames: [
    ...(defaultSchema.tagNames ?? []),
    'u',
    'mark',
    'abbr',
    'figure',
    'figcaption',
    'video',
  ],
  attributes: {
    ...defaultSchema.attributes,
    video: [
      'src',
      'poster',
      'controls',
      'muted',
      'loop',
      'playsInline',
      'preload',
    ],
    source: [...(defaultSchema.attributes?.source ?? []), 'src', 'type'],
  },
  protocols: { ...defaultSchema.protocols, poster: ['https'] },
  strip: [
    'script',
    'style',
    'iframe',
    'object',
    'embed',
    'noscript',
    'template',
  ],
};

/** Marks absolute http(s) links as external. Runs after sanitising. */
export function externalLinks() {
  return (tree: Root) => {
    const visit = (node: Root | RootContent) => {
      if (node.type === 'element') {
        const el = node as Element;
        const href = el.properties?.href;
        if (el.tagName === 'a' && typeof href === 'string') {
          if (/^https?:\/\//i.test(href)) {
            el.properties.target = '_blank';
            el.properties.rel = ['noopener', 'noreferrer'];
          }
        }
      }
      if ('children' in node) node.children.forEach(visit);
    };
    visit(tree);
  };
}

const BLOCK = new Set([
  'p',
  'li',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'pre',
  'blockquote',
  'tr',
  'br',
]);

/** Plain text with a space between blocks, whitespace collapsed. */
function plainText(tree: Root): string {
  const parts: string[] = [];
  const walk = (node: Root | RootContent) => {
    if (node.type === 'text') parts.push(node.value);
    else if (node.type === 'element') {
      const el = node as Element;
      if (BLOCK.has(el.tagName)) {
        parts.push(' ', hastToString(el), ' ');
        return;
      }
      el.children.forEach(walk);
    } else if (node.type === 'root') node.children.forEach(walk);
  };
  walk(tree);
  return parts.join('').replace(/\s+/g, ' ').trim();
}

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  // Heading ids (`md-<slug>` once sanitised) for in-page links and the blog's
  // table of contents.
  .use(rehypeSlug)
  .use(rehypeSanitize, schema)
  .use(externalLinks);

const stringify = unified().use(rehypeStringify);

/**
 * Gives the listed ids back without the `md-` prefix, so a page can promise
 * an anchor such as `/seller-terms#downloads`. Only ids the page names, so
 * content still cannot clobber the page's own ids.
 */
function bareIds(tree: Root, ids: readonly string[]) {
  if (ids.length === 0) return;
  const wanted = new Set(ids);
  const used = new Set<string>();
  const visit = (node: Root | RootContent) => {
    if (node.type === 'element') {
      const el = node as Element;
      const id = el.properties?.id;
      if (typeof id === 'string' && id.startsWith('md-')) {
        const bare = id.slice(3);
        if (wanted.has(bare) && !used.has(bare)) {
          el.properties.id = bare;
          used.add(bare);
        }
      }
    }
    if ('children' in node) node.children.forEach(visit);
  };
  visit(tree);
}

/** Markdown (with optional raw HTML) to sanitised HTML and plain text. */
export function renderMarkdown(
  markdown: string | null | undefined,
  options: { bareIds?: readonly string[] } = {}
): RenderedMarkdown {
  const source = markdown ?? '';
  if (!source.trim()) return { html: '', text: '', headings: [] };
  const tree = processor.runSync(processor.parse(source)) as Root;
  bareIds(tree, options.bareIds ?? []);
  return {
    html: stringify.stringify(tree),
    text: plainText(tree),
    headings: headingsOf(tree),
  };
}
