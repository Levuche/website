import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { EntryPage, folderCrumbs } from '@/components/content/entry-page';
import { FolderPage } from '@/components/content/folder-page';
import { SiteShell } from '@/components/site-shell';
import { authorPath } from '@/components/content/post-parts';
import {
  authorIdsOf,
  authorsOf,
  entriesUnder,
  findFolder,
  getAuthors,
  getContentTree,
  getEntry,
  getTags,
  tagsOf,
} from '@/lib/content';
import { entryImage, pageMetadata } from '@/lib/metadata';
import { pageHref, pagedTitle } from '@/lib/paging';
import {
  askedPage,
  metadataPage,
  pageOrNotFound,
  type SearchParams,
} from '@/lib/paging-route';
import { relatedPosts } from '@/lib/post';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<SearchParams>;
};

const DESCRIPTION = 'News, guides and stories from Levuche.';

/**
 * A path under /blog names a post (`folder/slug`) or a folder (`folder`), as
 * filed in Buildbase. Cached per request, so the metadata and the page share
 * one read.
 */
const load = cache(async (path: string) => {
  const tree = await getContentTree('blogs');
  const item = await getEntry('blogs', path, tree);
  const folder = item ? null : findFolder(tree, path);
  const parent = path.split('/').slice(0, -1).join('/');
  const above = parent ? findFolder(tree, parent) : null;
  const parents = above ? [...above.parents, above.folder] : [];
  const link = item
    ? (tree.all.find((entry) => entry.id === item._id) ?? null)
    : null;
  const ids = item ? authorIdsOf(item) : [];
  const authors = ids.length ? authorsOf(ids, await getAuthors()) : [];
  return { tree, item, folder, parents, link, authors };
});

/**
 * A blog folder's own description (website#336): the folder and the titles
 * of its posts, as many whole titles as fit in 155 characters.
 */
function folderDescription(name: string, titles: string[]): string {
  if (!titles.length) return DESCRIPTION;
  let text = `${name} on the Levuche blog: ${titles[0]}`;
  for (const title of titles.slice(1)) {
    if (`${text}; ${title}; and more.`.length > 155) {
      return `${text}; and more.`;
    }
    text = `${text}; ${title}`;
  }
  return text.length > 155 ? DESCRIPTION : `${text}.`;
}

/** The posts picked under Suggested blogs in Buildbase, by id. */
function suggestedOf(item: object): string[] {
  const ids = (item as { suggestedBlogs?: unknown }).suggestedBlogs;
  return Array.isArray(ids)
    ? ids.filter((id): id is string => typeof id === 'string')
    : [];
}

async function pathOf(params: Props['params']) {
  return (await params).path.map(decodeURIComponent).join('/');
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const path = await pathOf(params);
  const { tree, item, folder, link, authors } = await load(path);
  if (item) {
    const tags = link?.tagIds.length
      ? tagsOf(link.tagIds, await getTags('blogs'))
      : [];
    return pageMetadata({
      path: `/blog/${path}`,
      title: item.seo?.title || item.title,
      description: item.seo?.description || item.description || DESCRIPTION,
      // The thumbnail set on it in Buildbase, else the blog's image.
      image: entryImage(item.image, '/og/blog.png'),
      keywords: item.seo?.keywords,
      article: {
        publishedTime: item.publishedAt,
        modifiedTime:
          typeof item.updatedAt === 'string' ? item.updatedAt : null,
        authors: authors.map((author) => absoluteUrl(authorPath(author))),
        section: link?.folder?.name ?? null,
        tags: tags.map((tag) => tag.title),
      },
    });
  }
  if (folder) {
    const page = metadataPage(await searchParams);
    const ids = new Set(entriesUnder(folder.folder).map((entry) => entry.id));
    const titles = tree.all
      .filter((entry) => ids.has(entry.id))
      .map((entry) => entry.title);
    return pageMetadata({
      path: pageHref(`/blog/${path}`, page),
      title: pagedTitle(`${folder.folder.name} · Blog`, page),
      description: folderDescription(folder.folder.name, titles),
      image: '/og/blog.png',
    });
  }
  return {};
}

export default async function BlogEntry({ params, searchParams }: Props) {
  const path = await pathOf(params);
  const { tree, item, folder, parents, link, authors } = await load(path);
  if (item) {
    const tags = link?.tagIds.length
      ? tagsOf(link.tagIds, await getTags('blogs'))
      : [];
    const related = link ? relatedPosts(link, tree.all, suggestedOf(item)) : [];
    return (
      <SiteShell current="blog">
        <EntryPage
          item={item}
          path={path}
          base="/blog"
          crumbs={folderCrumbs('/blog', 'Blog', parents)}
          tags={tags}
          post={{ link, authors, related }}
        />
      </SiteShell>
    );
  }
  if (!folder) notFound();
  // Newest first, in the order the full list already has.
  const ids = new Set(entriesUnder(folder.folder).map((entry) => entry.id));
  const entries = tree.all.filter((entry) => ids.has(entry.id));
  // 20 a page (#203).
  const paged = pageOrNotFound(
    entries,
    askedPage(await searchParams, `/blog/${path}`)
  );
  const [tags, allAuthors] = await Promise.all([
    getTags('blogs'),
    getAuthors(),
  ]);
  return (
    <SiteShell current="blog">
      <FolderPage
        folder={folder.folder}
        paged={paged}
        base="/blog"
        crumbs={folderCrumbs('/blog', 'Blog', folder.parents)}
        tags={tags}
        authors={allAuthors}
      />
    </SiteShell>
  );
}
