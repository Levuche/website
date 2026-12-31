import type { MetadataRoute } from 'next';
import { notFound } from 'next/navigation';
import { allFolders, getAuthors, getContentTree } from '@/lib/content';
import { CATEGORIES, EXAMPLES, examplePath } from '@/lib/examples';
import { layoutPath } from '@/lib/examples/layout-words';
import { RECIPE_LIST } from '@/lib/examples/recipes';
import { exampleImage } from '@/lib/examples/seo';
import { GALLERY } from '@/lib/gallery';
import { sectionImage } from '@/lib/gallery-seo';
import { legalPages } from '@/lib/legal';
import {
  categoryCounts,
  categoryPath,
  MIN_INDEXED,
} from '@/lib/showcase-categories';
import { getShowcases } from '@/lib/showcases';
import { absoluteUrl, isIndexable } from '@/lib/site';
import { TOOLS } from '@/lib/tools/pages';
import { toolPath, TOOLS_PATH } from '@/lib/tools/paths';
import { toolImage, TOOLS_IMAGE } from '@/lib/tools/seo';

// Lists the blog posts and docs in Buildbase, so it is built per request.
export const dynamic = 'force-dynamic';

/**
 * sitemap.xml: every public page, on levuche.com only. The dev site and
 * preview links have no sitemap at all (404), so nothing lists their pages.
 * No priority or change frequency: search engines ignore them (website#343).
 * A date is given only where the content has a real one (posts, docs and
 * showcases), never the build's time.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexable) notFound();
  const [blog, docs, authors, showcases] = await Promise.all([
    getContentTree('blogs'),
    getContentTree('docs'),
    getAuthors(),
    getShowcases(),
  ]);
  // These each have a share image of their own, at /og/<page>.png.
  const pictured: MetadataRoute.Sitemap = [
    'pricing',
    'get-found',
    'affiliates',
    'blog',
    'docs',
    'contact',
    'agents',
    'components',
    'examples',
    ...legalPages.map((page) => page.slug),
  ].map((page) => ({
    url: absoluteUrl(`/${page}`),
    images: [absoluteUrl(`/og/${page}.png`)],
  }));
  const pages: MetadataRoute.Sitemap = [
    '/',
    '/agents/tools',
    // Listed once something is published, so search engines don't find an
    // empty gallery.
    ...(showcases.length ? ['/showcases'] : []),
  ].map((path) => ({ url: absoluteUrl(path) }));
  // The free tools, each with its own share image.
  const tools: MetadataRoute.Sitemap = [
    { url: absoluteUrl(TOOLS_PATH), images: [absoluteUrl(TOOLS_IMAGE)] },
    ...TOOLS.map((tool) => ({
      url: absoluteUrl(toolPath(tool.slug)),
      images: [absoluteUrl(toolImage(tool))],
    })),
  ];
  // Each section's page, with its own share image.
  const sections: MetadataRoute.Sitemap = GALLERY.map((entry) => ({
    url: absoluteUrl(`/components/${entry.id}`),
    images: [absoluteUrl(sectionImage(entry.id))],
  }));
  // The example pages: each category, each layout, then each example with
  // its own share image.
  const examples: MetadataRoute.Sitemap = [
    ...CATEGORIES.map((category) => ({
      url: absoluteUrl(`/examples/${category.id}`),
      images: [absoluteUrl(`/og/examples-${category.id}.png`)],
    })),
    ...RECIPE_LIST.map((layout) => ({
      url: absoluteUrl(layoutPath(layout.id)),
    })),
    ...EXAMPLES.map((example) => ({
      url: absoluteUrl(examplePath(example)),
      images: [absoluteUrl(exampleImage(example))],
    })),
  ];
  // Published showcases only (getShowcases leaves drafts out).
  const showcasePages: MetadataRoute.Sitemap = showcases.map((item) => ({
    url: absoluteUrl(`/showcases/${item.slug}`),
    ...(item.publishedAt ? { lastModified: item.publishedAt } : {}),
    ...(item.coverImage ? { images: [absoluteUrl(item.coverImage)] } : {}),
  }));
  // Its categories, from the number of showcases that opens one to search.
  const showcaseCategories: MetadataRoute.Sitemap = categoryCounts(showcases)
    .filter((category) => category.count >= MIN_INDEXED)
    .map((category) => ({ url: absoluteUrl(categoryPath(category.id)) }));
  // Folder pages and posts, at the paths their Buildbase folders give them.
  const folders = [
    ...allFolders(blog).map((folder) => `/blog/${folder.path}`),
    ...allFolders(docs).map((folder) => `/docs/${folder.path}`),
  ].map((path) => ({ url: absoluteUrl(path) }));
  const entries = [
    ...blog.all.map((item) => ({ item, base: '/blog' })),
    ...docs.all.map((item) => ({ item, base: '/docs' })),
  ].map(({ item, base }) => {
    const modified = item.updatedAt ?? item.publishedAt;
    return {
      url: absoluteUrl(`${base}/${item.path}`),
      ...(modified ? { lastModified: modified } : {}),
      // Its own cover, for image search (website#337).
      ...(item.image ? { images: [absoluteUrl(item.image)] } : {}),
    };
  });
  // Authors with a published post, and the page that lists them.
  const writers = authors.filter((author) =>
    blog.all.some((post) => post.authorIds.includes(author.id))
  );
  const people: MetadataRoute.Sitemap = (
    writers.length
      ? ['/blog/author', ...writers.map((a) => `/blog/author/${a.username}`)]
      : []
  ).map((path) => ({
    url: absoluteUrl(path),
  }));
  return [
    ...pages,
    ...pictured,
    ...tools,
    ...sections,
    ...examples,
    ...showcaseCategories,
    ...showcasePages,
    ...folders,
    ...entries,
    ...people,
  ];
}
