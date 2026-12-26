import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from '@/components/content/entry-page';
import { EntryList, FolderList } from '@/components/content/entry-list';
import { Pager } from '@/components/content/pager';
import { SearchBox } from '@/components/content/search-box';
import type { AuthorLink, EntryLink, FolderNode, TagLink } from '@/lib/content';
import type { Paged } from '@/lib/paging';

/**
 * A Buildbase folder's own page: its name, its sub-folders and its posts.
 * Docs show the pages filed directly in the folder; the blog shows every
 * post in the folder and the folders under it, newest first. A long list
 * shows 20 a page (#203); the sub-folders show on page 1. A folder can have
 * its own heading and a few lines about it (`words`), and `groups` splits
 * the list under headings. The blog passes `side`, its list of topics.
 */
export function FolderPage({
  folder,
  paged,
  base,
  crumbs,
  tags,
  authors,
  words,
  groups,
  table,
  side,
}: {
  folder: FolderNode;
  /** This page of the folder's entries. */
  paged: Paged<EntryLink>;
  base: '/blog' | '/docs';
  crumbs: Crumb[];
  /** The blog's tags and authors, for each card. */
  tags?: TagLink[];
  authors?: AuthorLink[];
  /** Its heading and what it's about; its name alone without them. */
  words?: { title: string; intro: string; about: string[] } | null;
  /** This page's entries under headings, in place of one list. */
  groups?: { title: string; items: EntryLink[] }[];
  /** Shown above the list on page 1, such as the table of tools. */
  table?: ReactNode;
  /** The blog's topics, beside the posts, in place of the sub-folders. */
  side?: ReactNode;
}) {
  const isBlog = base === '/blog';
  const entries = paged.items;
  return (
    <div className="max-w-layout px-gutter mx-auto flex w-full min-w-0 flex-col gap-8 pt-7 pb-16">
      <div className="flex flex-col gap-2.5">
        <Breadcrumbs crumbs={crumbs} current={folder.name} />
        <h1 className="text-h1 m-0">{words?.title ?? folder.name}</h1>
        {words && paged.page === 1 ? (
          <p className="text-lv-text-2 text-body max-w-form m-0 leading-relaxed">
            {words.intro}
          </p>
        ) : null}
      </div>
      <SearchBox
        base={base}
        folder={{ path: folder.path, name: folder.name }}
      />
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-7">
        {side}
        <div className="flex min-w-0 flex-1 flex-col gap-8">
          {!side && paged.page === 1 && folder.folders.length > 0 ? (
            <FolderList
              folders={folder.folders}
              base={base}
              noun={
                isBlog
                  ? { one: 'post', many: 'posts' }
                  : { one: 'page', many: 'pages' }
              }
            />
          ) : null}
          {paged.page === 1 ? table : null}
          {groups?.map((group) => (
            <section key={group.title} className="flex flex-col gap-4">
              <h2 className="text-h3 m-0">{group.title}</h2>
              <EntryList items={group.items} base={base} showDate={isBlog} />
            </section>
          ))}
          {!groups && entries.length > 0 ? (
            <EntryList
              items={entries}
              base={base}
              showDate={isBlog}
              columns={side ? 2 : 3}
              headingLevel={2}
              tags={tags}
              authors={authors}
            />
          ) : null}
          <Pager paged={paged} path={`${base}/${folder.path}`} />
          {words && words.about.length > 0 && paged.page === 1 ? (
            <section
              aria-labelledby="about-folder"
              className="border-lv-line max-w-form flex flex-col gap-3 border-t pt-8"
            >
              <h2 id="about-folder" className="text-h3 m-0">
                About these {isBlog ? 'posts' : 'pages'}
              </h2>
              {words.about.map((text) => (
                <p
                  key={text}
                  className="text-lv-text-2 text-body m-0 leading-relaxed"
                >
                  {text}
                </p>
              ))}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
