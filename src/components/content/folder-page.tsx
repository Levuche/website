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
 * shows 20 a page (#203); the sub-folders show on page 1.
 */
export function FolderPage({
  folder,
  paged,
  base,
  crumbs,
  tags,
  authors,
}: {
  folder: FolderNode;
  /** This page of the folder's entries. */
  paged: Paged<EntryLink>;
  base: '/blog' | '/docs';
  crumbs: Crumb[];
  /** The blog's tags and authors, for each card. */
  tags?: TagLink[];
  authors?: AuthorLink[];
}) {
  const isBlog = base === '/blog';
  const entries = paged.items;
  return (
    <div className="max-w-layout px-gutter mx-auto flex w-full min-w-0 flex-col gap-8 pt-7 pb-16">
      <div className="flex flex-col gap-2.5">
        <Breadcrumbs crumbs={crumbs} current={folder.name} />
        <h1 className="text-h1 m-0">{folder.name}</h1>
      </div>
      <SearchBox
        base={base}
        folder={{ path: folder.path, name: folder.name }}
      />
      {paged.page === 1 && folder.folders.length > 0 ? (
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
      {entries.length > 0 ? (
        <EntryList
          items={entries}
          base={base}
          showDate={isBlog}
          tags={tags}
          authors={authors}
        />
      ) : null}
      <Pager paged={paged} path={`${base}/${folder.path}`} />
    </div>
  );
}
