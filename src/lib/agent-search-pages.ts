/**
 * Every public page the search for AI agents finds (agent-search.ts,
 * website#774), from the same lists the pages themselves read: the blog and
 * the docs, the sections, the free tools, the example pages, the showcases
 * and the policies, and the main pages with their Markdown twins' words.
 *
 * Only what the sitemap lists may be here: published, and open to search
 * engines. So no drafts, and none of /start, /india, /see, /share, /ui or a
 * search page. `npm run check:indexing` compares the two.
 */
import { buildSearchIndex } from '@/lib/agent-search';
import type { SearchIndex, SearchPage } from '@/lib/agent-search';
import { BLOG_HOME } from '@/lib/blog-hubs';
import {
  type ContentKind,
  getContentTree,
  getEntryTexts,
  getLegalDocs,
  getTags,
  plainText,
  tagsOf,
} from '@/lib/content';
import { CATEGORIES, EXAMPLES, examplePath } from '@/lib/examples';
import { layoutPath } from '@/lib/examples/layout-words';
import { RECIPE_LIST } from '@/lib/examples/recipes';
import {
  categoryMeta,
  EXAMPLES_DESCRIPTION,
  layoutMeta,
} from '@/lib/examples/seo';
import { GALLERY, galleryEntry, galleryInfo } from '@/lib/gallery';
import { sectionHaystack } from '@/lib/gallery-search';
import { GALLERY_TITLE } from '@/lib/gallery-seo';
import {
  BEFORE_YOU_BUY,
  GET_FOUND_DESCRIPTION,
  GET_FOUND_PATH,
  GET_FOUND_TITLE,
  OWN_DOMAIN_GIVES,
  READY_FOR_GOOGLE,
} from '@/lib/get-found';
import { legalPages } from '@/lib/legal';
import { isoDay } from '@/lib/llms-content';
import {
  agentsMarkdown,
  agentToolsMarkdown,
  homeMarkdown,
  pricingMarkdown,
  twinOf,
} from '@/lib/page-markdown';
import { getShowcases } from '@/lib/showcases';
import { absoluteUrl, site } from '@/lib/site';
import { TOOLS } from '@/lib/tools/pages';
import { toolPath, TOOLS_PATH } from '@/lib/tools/paths';
import { TOOLS_DESCRIPTION, TOOLS_TITLE } from '@/lib/tools/seo';

/** A page's words from its Markdown twin, or none when it can't be made. */
const wordsOf = async (markdown: () => string | Promise<string>) => {
  try {
    return plainText(await markdown());
  } catch {
    return '';
  }
};

const pointsText = (points: readonly { title: string; body: string }[]) =>
  points.map(({ title, body }) => `${title}. ${body}`).join(' ');

/** The pages that stand alone. */
async function mainPages(hasShowcases: boolean): Promise<SearchPage[]> {
  const [home, pricing, agents, agentTools] = await Promise.all([
    wordsOf(homeMarkdown),
    wordsOf(pricingMarkdown),
    wordsOf(agentsMarkdown),
    wordsOf(agentToolsMarkdown),
  ]);
  const page = (
    path: string,
    title: string,
    description: string,
    more: Partial<SearchPage> = {}
  ): SearchPage => ({
    kind: 'Page',
    title,
    url: absoluteUrl(path),
    description,
    ...more,
  });
  return [
    page('/', site.name, site.description, {
      markdown: absoluteUrl('/index.md'),
      text: home,
    }),
    page(
      '/pricing',
      'Pricing',
      'What a Levuche page costs, what is in the price, Levuche’s fee on a sale and where you can sell from.',
      {
        markdown: absoluteUrl(twinOf('/pricing')),
        keywords: 'price cost plan plans free fee subscription monthly',
        text: pricing,
      }
    ),
    page(
      '/agents',
      'Build your page with Claude or ChatGPT',
      'How to connect an AI assistant to Levuche, what to ask it and what it may change.',
      {
        markdown: absoluteUrl(twinOf('/agents')),
        keywords: 'AI agent assistant MCP server connector Cursor VS Code',
        text: agents,
      }
    ),
    page(
      '/agents/tools',
      'What AI assistants can do',
      'Every tool on Levuche’s MCP server, with what it needs, what it takes and an example call.',
      {
        markdown: absoluteUrl(twinOf('/agents/tools')),
        keywords: 'MCP server API developer OAuth',
        text: agentTools,
      }
    ),
    page(GET_FOUND_PATH, GET_FOUND_TITLE, GET_FOUND_DESCRIPTION, {
      keywords: 'SEO search engine own custom domain',
      text: [
        pointsText(READY_FOR_GOOGLE),
        pointsText(OWN_DOMAIN_GIVES),
        ...BEFORE_YOU_BUY,
      ].join(' '),
    }),
    page(
      '/affiliates',
      'Affiliate program',
      'Join the Levuche affiliate program for free, share your link and earn part of what the people you bring pay Levuche.',
      { keywords: 'referral partner commission earn refer' }
    ),
    page(
      '/contact',
      'Contact',
      'How to reach the Levuche team about your page, your account, billing, privacy, security or copyright.',
      { keywords: 'support help email message report' }
    ),
    page(
      '/components',
      GALLERY_TITLE,
      'Every section you can add to a Levuche page, in every look and color. The same list for programs is at /components.json.',
      { keywords: 'components blocks gallery' }
    ),
    page(
      '/examples',
      'Link in bio examples for creators',
      EXAMPLES_DESCRIPTION,
      {
        keywords: 'templates inspiration gallery',
      }
    ),
    page(TOOLS_PATH, TOOLS_TITLE, TOOLS_DESCRIPTION, {
      keywords: 'calculator maker generator',
    }),
    page('/blog', BLOG_HOME.title, BLOG_HOME.description, {
      keywords: 'blog posts articles',
    }),
    page(
      '/docs',
      'Help docs',
      'How to make, edit and publish your Levuche page: guides, sections and fixes.',
      { keywords: 'documentation guide support' }
    ),
    ...(hasShowcases
      ? [
          page(
            '/showcases',
            'Showcases',
            'Sample Levuche pages we built with Levuche and an AI assistant, each with a case study of how we made it.',
            { keywords: 'case study' }
          ),
        ]
      : []),
  ];
}

/** Every published blog post or help doc, with its tags and folder. */
async function written(kind: ContentKind): Promise<SearchPage[]> {
  const [tree, texts, tags] = await Promise.all([
    getContentTree(kind),
    getEntryTexts(kind),
    getTags(kind),
  ]);
  const base = kind === 'blogs' ? '/blog' : '/docs';
  return tree.all.map((entry) => ({
    kind: kind === 'blogs' ? 'Blog post' : 'Help doc',
    title: entry.title,
    url: absoluteUrl(`${base}/${entry.path}`),
    // Only the docs have a Markdown twin.
    ...(kind === 'docs'
      ? { markdown: absoluteUrl(twinOf(`${base}/${entry.path}`)) }
      : {}),
    description: entry.description,
    keywords: [
      entry.folder?.name ?? '',
      ...tagsOf(entry.tagIds, tags).map((tag) => tag.title),
    ].join(' '),
    text: texts.get(entry.id) ?? '',
    updated: isoDay(entry.updatedAt ?? entry.publishedAt),
  }));
}

/** The legal and trust pages whose text is published. */
async function policies(): Promise<SearchPage[]> {
  const docs = await getLegalDocs(legalPages.map((page) => page.slug));
  return legalPages.flatMap((page) => {
    const doc = docs.get(page.slug);
    return doc
      ? [
          {
            kind: 'Policy' as const,
            title: page.title,
            url: absoluteUrl(`/${page.slug}`),
            description: page.description,
            text: plainText(doc.content),
            updated: isoDay(doc.updatedAt),
          },
        ]
      : [];
  });
}

const sections = (): SearchPage[] =>
  GALLERY.map((entry) => ({
    kind: 'Section',
    title: entry.title ?? entry.name,
    url: absoluteUrl(`/components/${entry.id}`),
    markdown: absoluteUrl(twinOf(`/components/${entry.id}`)),
    description: galleryInfo(entry.id)?.summary ?? '',
    // What the site's own search finds a section by.
    keywords: sectionHaystack(entry),
  }));

const tools = (): SearchPage[] =>
  TOOLS.map((tool) => ({
    kind: 'Free tool',
    title: tool.name,
    url: absoluteUrl(toolPath(tool.slug)),
    description: tool.description,
    text: [
      tool.lead,
      tool.how.text,
      pointsOf(tool.tips.items),
      ...tool.questions.items.map(
        ({ question, answer }) => `${question} ${answer}`
      ),
    ].join(' '),
  }));

const pointsOf = (items: readonly { title: string; text: string }[]) =>
  items.map(({ title, text }) => `${title}. ${text}`).join(' ');

function examples(): SearchPage[] {
  const titles = new Map(
    CATEGORIES.map((category) => [category.id, category.title])
  );
  return [
    ...CATEGORIES.map((category) => {
      const { heading, description } = categoryMeta(category);
      return { title: heading, description, path: `/examples/${category.id}` };
    }),
    ...RECIPE_LIST.map((layout) => {
      const { heading, description } = layoutMeta(layout.id);
      return { title: heading, description, path: layoutPath(layout.id) };
    }),
    ...EXAMPLES.map((example) => ({
      title: example.name,
      description: `A made-up example page: ${example.tagline}`,
      path: examplePath(example),
      keywords: titles.get(example.category),
      text: `Built with these sections: ${[
        ...new Set(
          example.blocks.map(
            (block) => galleryEntry(block.type)?.name ?? block.type
          )
        ),
      ].join(', ')}.`,
    })),
  ].map(({ path, ...page }) => ({
    kind: 'Example page',
    url: absoluteUrl(path),
    ...page,
  }));
}

/** Everything that can be found, and whether all of it could be read. */
async function everyPage(): Promise<{ pages: SearchPage[]; whole: boolean }> {
  const [posts, docs, legal, stories] = await Promise.all([
    written('blogs'),
    written('docs'),
    policies(),
    getShowcases(),
  ]);
  const showcases = stories.map((story): SearchPage => ({
    kind: 'Showcase',
    title: story.title,
    url: absoluteUrl(`/showcases/${story.slug}`),
    description: story.summary,
    keywords: [story.brandName, ...story.tags].join(' '),
    text: plainText(story.body),
    updated: isoDay(story.publishedAt),
  }));
  return {
    pages: [
      ...(await mainPages(stories.length > 0)),
      ...docs,
      ...posts,
      ...sections(),
      ...tools(),
      ...showcases,
      ...legal,
      ...examples(),
    ],
    whole: posts.length > 0 && docs.length > 0 && legal.length > 0,
  };
}

/** How long a finished index answers, as long as a page's copy is fresh. */
const KEEP_MS = 5 * 60 * 1000;
let kept: { index: SearchIndex; until: number } | null = null;

/**
 * The index to search, made at most once every five minutes on each server,
 * so a burst of searches costs no more reads than one. Only a finished index
 * is kept, never one on its way (on Workers another request can't wait for
 * it), and never one with the blog, docs or policies missing, as while
 * Buildbase can't be read.
 */
export async function agentSearchIndex(): Promise<SearchIndex> {
  const now = Date.now();
  if (kept && kept.until > now) return kept.index;
  const { pages, whole } = await everyPage();
  const index = buildSearchIndex(pages);
  if (whole) kept = { index, until: now + KEEP_MS };
  return index;
}
