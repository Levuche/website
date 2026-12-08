import type { MetadataRoute } from 'next';
import { notFound } from 'next/navigation';
import { allFolders, getAuthors, getContentTree } from '@/lib/content';
import { CATEGORIES, EXAMPLES, examplePath } from '@/lib/examples';
import { GALLERY } from '@/lib/gallery';
import { sectionImage } from '@/lib/gallery-seo';
import { legalPages } from '@/lib/legal';
import { absoluteUrl, isIndexable } from '@/lib/site';

// Lists the blog posts and docs in Buildbase, so it is built per request.
export const dynamic = 'force-dynamic';

/**
 * sitemap.xml: every public page, on levuche.com only. The dev site and
 * preview links have no sitemap at all (404), so nothing lists their pages.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexable) notFound();
  const [blog, docs, authors] = await Promise.all([
    getContentTree('blogs'),
    getContentTree('docs'),
    getAuthors(),
  ]);
  const pages: MetadataRoute.Sitemap = [
    '/',
    '/pricing',
    '/affiliates',
    '/blog',
    '/docs',
    '/contact',
    '/agents',
    '/agents/tools',
    '/components',
    '/examples',
    ...legalPages.map((page) => `/${page.slug}`),
  ].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: path === '/' || path === '/blog' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path === '/pricing' ? 0.8 : 0.5,
  }));
  // Each section's page, with its own share image.
  const sections: MetadataRoute.Sitemap = GALLERY.map((entry) => ({
    url: absoluteUrl(`/components/${entry.id}`),
    changeFrequency: 'monthly',
    priority: 0.5,
    images: [absoluteUrl(sectionImage(entry.id))],
  }));
  // The example pages: each category, then each example with its
  // category's share image.
  const examples: MetadataRoute.Sitemap = [
    ...CATEGORIES.map((category) => ({
      url: absoluteUrl(`/examples/${category.id}`),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
      images: [absoluteUrl(`/og/examples-${category.id}.png`)],
    })),
    ...EXAMPLES.map((example) => ({
      url: absoluteUrl(examplePath(example)),
      changeFrequency: 'monthly' as const,
      priority: 0.4,
      images: [absoluteUrl(`/og/examples-${example.category}.png`)],
    })),
  ];
  // Folder pages and posts, at the paths their Buildbase folders give them.
  const folders = [
    ...allFolders(blog).map((folder) => `/blog/${folder.path}`),
    ...allFolders(docs).map((folder) => `/docs/${folder.path}`),
  ].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: 'weekly' as const,
    priority: 0.5,
  }));
  const entries = [
    ...blog.all.map((item) => ({ item, base: '/blog' })),
    ...docs.all.map((item) => ({ item, base: '/docs' })),
  ].map(({ item, base }) => {
    const modified = item.updatedAt ?? item.publishedAt;
    return {
      url: absoluteUrl(`${base}/${item.path}`),
      ...(modified ? { lastModified: modified } : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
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
    changeFrequency: 'monthly' as const,
    priority: 0.3,
  }));
  return [
    ...pages,
    ...sections,
    ...examples,
    ...folders,
    ...entries,
    ...people,
  ];
}
