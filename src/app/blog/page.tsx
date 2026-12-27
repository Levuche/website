import type { Metadata } from 'next';
import { RssIcon } from 'lucide-react';
import { BlogSideList } from '@/components/content/blog-side-list';
import { EntryList } from '@/components/content/entry-list';
import { Pager } from '@/components/content/pager';
import { SearchBox } from '@/components/content/search-box';
import { SiteShell } from '@/components/site-shell';
import { BLOG_HOME, listDescription } from '@/lib/blog-hubs';
import { getAuthors, getContentTree, getTags } from '@/lib/content';
import { BLOG_FEED, pageMetadata } from '@/lib/metadata';
import { pageHref, pageOf, pagedTitle } from '@/lib/paging';
import {
  askedPage,
  metadataPage,
  pageOrNotFound,
  type SearchParams,
} from '@/lib/paging-route';

// Read from Buildbase on each request (cached by the SDK client).
export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<SearchParams> };

/** Page 2 and on have their own address and title (#203). */
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const page = metadataPage(await searchParams);
  const { all } = await getContentTree('blogs');
  const titles = (pageOf(all, page)?.items ?? []).map((post) => post.title);
  return pageMetadata({
    path: pageHref('/blog', page),
    title: pagedTitle(BLOG_HOME.title, page),
    image: '/og/blog.png',
    description:
      (page > 1 &&
        listDescription(`Page ${page} of the Levuche blog`, titles)) ||
      BLOG_HOME.description,
  });
}

export default async function BlogIndex({ searchParams }: Props) {
  // Every published post, newest first, with the blog's topics beside them.
  const [tree, tags, authors] = await Promise.all([
    getContentTree('blogs'),
    getTags('blogs'),
    getAuthors(),
  ]);
  // 20 a page, newest first (#203).
  const paged = pageOrNotFound(
    tree.all,
    askedPage(await searchParams, '/blog')
  );
  const items = paged.items;
  return (
    <SiteShell current="blog">
      <div className="max-w-layout px-gutter mx-auto flex flex-col gap-8 pt-7 pb-16">
        <div className="flex flex-col gap-2.5">
          <h1 className="text-h1 m-0">{BLOG_HOME.title}</h1>
          <p className="text-lv-text-2 text-body m-0 leading-relaxed">
            {BLOG_HOME.intro}
          </p>
          {/* A file, not a page: a plain link, so the browser downloads or
              hands it to a feed reader. */}
          <a
            href={BLOG_FEED.url}
            className="text-lv-link text-ui inline-flex w-fit items-center gap-1.5 font-semibold"
          >
            <RssIcon aria-hidden="true" className="size-4" />
            Follow in a news reader
          </a>
        </div>
        {items.length > 0 ? <SearchBox base="/blog" /> : null}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-7">
          {tree.folders.length > 0 ? (
            <BlogSideList folders={tree.folders} total={tree.all.length} />
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-8">
            {items.length > 0 ? (
              <EntryList
                items={items}
                base="/blog"
                showDate={true}
                columns={2}
                headingLevel={2}
                tags={tags}
                authors={authors}
              />
            ) : (
              <p className="text-lv-text-2 m-0">
                No posts yet. Check back soon.
              </p>
            )}
            <Pager paged={paged} path="/blog" />
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
