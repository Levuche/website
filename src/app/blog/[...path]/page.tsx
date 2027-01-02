import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { BlogSideList } from '@/components/content/blog-side-list';
import { CompareTable } from '@/components/content/compare-table';
import { EntryPage, folderCrumbs } from '@/components/content/entry-page';
import { FolderPage } from '@/components/content/folder-page';
import { SiteShell } from '@/components/site-shell';
import { authorPath } from '@/components/content/post-parts';
import { hubWords, listDescription } from '@/lib/blog-hubs';
import { compareTools } from '@/lib/compare-tools';
import {
  CONTENT,
  authorIdsOf,
  authorsOf,
  entriesUnder,
  findFolder,
  getAuthors,
  getCollection,
  getContentTree,
  getEntry,
  getTags,
  tagsOf,
} from '@/lib/content';
import { entryImage, pageMetadata } from '@/lib/metadata';
import { pageHref, pageOf, pagedTitle } from '@/lib/paging';
import {
  askedPage,
  metadataPage,
  pageOrNotFound,
  type SearchParams,
} from '@/lib/paging-route';
import { relatedPosts } from '@/lib/post';
import { readTogether } from '@/lib/read-all';
import { absoluteUrl } from '@/lib/site';
import { toolsForPost } from '@/lib/tools/pages';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<SearchParams>;
};

const DESCRIPTION = 'News, guides and stories from Levuche.';

/**
 * A path under /blog names a post (`folder/slug`) or a folder (`folder`), as
 * filed in Buildbase. Cached per request, so the metadata and the page share
 * one read. Everything a post or a folder shows is asked for at once.
 */
const load = cache(async (path: string) => {
  const [[tree, item], allAuthors, allTags] = await Promise.all([
    readTogether(
      () => getContentTree('blogs'),
      (coming) => getEntry('blogs', path, coming)
    ),
    getAuthors(),
    getTags('blogs'),
  ]);
  const folder = item ? null : findFolder(tree, path);
  const parent = path.split('/').slice(0, -1).join('/');
  const above = parent ? findFolder(tree, parent) : null;
  const parents = above ? [...above.parents, above.folder] : [];
  const link = item
    ? (tree.all.find((entry) => entry.id === item._id) ?? null)
    : null;
  const ids = item ? authorIdsOf(item) : [];
  const authors = authorsOf(ids, allAuthors);
  return {
    tree,
    item,
    folder,
    parents,
    link,
    authors,
    allAuthors,
    allTags,
  };
});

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
  const { tree, item, folder, link, authors, allTags } = await load(path);
  if (item) {
    const tags = tagsOf(link?.tagIds ?? [], allTags);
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
    const entries = tree.all.filter((entry) => ids.has(entry.id));
    const titles = (pageOf(entries, page)?.items ?? []).map(
      (entry) => entry.title
    );
    // Its own words (src/lib/blog-hubs.ts) on page 1; past that, and for a
    // folder with none, the posts on the page (website#336).
    const { name } = folder.folder;
    const words = hubWords(path);
    return pageMetadata({
      path: pageHref(`/blog/${path}`, page),
      title: pagedTitle(words?.title ?? `${name} · Blog`, page),
      description:
        (page === 1 && words?.description) ||
        listDescription(
          page > 1 ? `${name}, page ${page}` : `${name} on the Levuche blog`,
          titles
        ) ||
        DESCRIPTION,
      image: '/og/blog.png',
    });
  }
  return {};
}

export default async function BlogEntry({ params, searchParams }: Props) {
  const path = await pathOf(params);
  const { tree, item, folder, parents, link, authors, allAuthors, allTags } =
    await load(path);
  if (item) {
    const tags = tagsOf(link?.tagIds ?? [], allTags);
    const related = link ? relatedPosts(link, tree.all, suggestedOf(item)) : [];
    return (
      <SiteShell current="blog">
        <EntryPage
          item={item}
          path={path}
          base="/blog"
          crumbs={folderCrumbs('/blog', 'Blog', parents)}
          tags={tags}
          post={{ link, authors, related, tools: toolsForPost(item.title) }}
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
  // The one hub with a table of tools (website#336).
  const tools =
    path === 'compare' && paged.page === 1
      ? compareTools(await getCollection(CONTENT.collections.compareTools))
      : [];
  return (
    <SiteShell current="blog">
      <FolderPage
        folder={folder.folder}
        paged={paged}
        base="/blog"
        crumbs={folderCrumbs('/blog', 'Blog', folder.parents)}
        tags={allTags}
        authors={allAuthors}
        words={hubWords(path)}
        table={<CompareTable tools={tools} />}
        side={
          <BlogSideList
            folders={tree.folders}
            current={path}
            total={tree.all.length}
          />
        }
      />
    </SiteShell>
  );
}
