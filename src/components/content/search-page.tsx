import Link from 'next/link';
import { Breadcrumbs } from '@/components/content/entry-page';
import { FolderList, formatDate } from '@/components/content/entry-list';
import { Pager } from '@/components/content/pager';
import { SearchBox } from '@/components/content/search-box';
import { TagList } from '@/components/content/tag-list';
import { foundLine, type SearchKind } from '@/lib/found-line';
import type { Paged } from '@/lib/paging';
import type { SearchItem, SiteSearch } from '@/lib/site-search';

const GROUP_TITLES: Record<SearchKind, string> = {
  section: 'Sections',
  doc: 'Docs',
  post: 'Blog posts',
};

/**
 * The results of a blog or docs search, or of picking a tag, 20 a page
 * (#203). Matching folders and tags show on page 1. A docs search lists
 * sections, then docs, then posts, under a heading each (#207).
 */
export function SearchPage({
  search,
  paged,
  query: words,
  base,
}: {
  search: SiteSearch;
  /** This page of `search.items`. */
  paged: Paged<SearchItem>;
  /** The search's `q`, `tag` and `in`, kept on every page's link. */
  query: Record<string, string | undefined>;
  base: '/blog' | '/docs';
}) {
  const isBlog = base === '/blog';
  const index = isBlog ? 'Blog' : 'Docs';
  const noun = isBlog
    ? { one: 'post', many: 'posts' }
    : { one: 'page', many: 'pages' };
  const { result, counts } = search;
  const { query, tag, folder } = result;
  const firstPage = paged.page === 1;
  const entries = paged.items;
  const folders = firstPage ? result.folders : [];
  const tags = firstPage ? result.tags : [];
  const heading = tag
    ? `${isBlog ? 'Posts' : 'Pages'} tagged ${tag.title}`
    : query
      ? `Results for “${query}”`
      : `Search the ${index.toLowerCase()}`;
  const found = search.items.length;
  const total = found + result.folders.length + result.tags.length;
  // Headings only when the results are of more than one kind.
  const kinds = (['section', 'doc', 'post'] as const).filter(
    (kind) => counts[kind] > 0
  );
  const grouped = kinds.length > 1;
  const groups = kinds
    .map((kind) => ({
      kind,
      items: entries.filter((item) => item.kind === kind),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="max-w-layout px-gutter mx-auto flex w-full min-w-0 flex-col gap-8 pt-7 pb-16">
      <div className="flex flex-col gap-4">
        <Breadcrumbs
          crumbs={[
            { label: index, href: base },
            ...(folder
              ? [{ label: folder.name, href: `${base}/${folder.path}` }]
              : []),
          ]}
        />
        <h1 className="text-h1 m-0">{heading}</h1>
        {folder ? (
          <p className="text-lv-text-2 m-0">In {folder.name}.</p>
        ) : null}
        <SearchBox base={base} query={query} folder={folder ?? undefined} />
      </div>

      {query || tag ? (
        <p role="status" className="text-lv-text-2 m-0">
          {total === 0
            ? `Nothing matched. Try other words${folder ? ', or search all of the ' + index.toLowerCase() : ''}.`
            : foundLine(counts, isBlog ? 'post' : 'doc')}
        </p>
      ) : null}

      {folders.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-h3 m-0">Folders</h2>
          <FolderList folders={folders} base={base} noun={noun} />
        </section>
      ) : null}

      {tags.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-h3 m-0">Tags</h2>
          <TagList tags={tags} base={base} label="Matching tags" />
        </section>
      ) : null}

      {groups.map((group) => {
        const list = (
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {group.items.map((item) => (
              <ResultCard key={item.id} item={item} />
            ))}
          </ul>
        );
        return grouped ? (
          <section
            key={group.kind}
            className="flex flex-col gap-3"
            data-results={group.kind}
          >
            <h2 className="text-h3 m-0">{GROUP_TITLES[group.kind]}</h2>
            {list}
          </section>
        ) : (
          <div key={group.kind} data-results={group.kind}>
            {list}
          </div>
        );
      })}

      <Pager paged={paged} path={`${base}/search`} query={words} />

      {folder && total === 0 && query ? (
        <Link
          href={`${base}/search?q=${encodeURIComponent(query)}`}
          className="text-lv-link font-semibold"
        >
          Search all of the {index.toLowerCase()}
        </Link>
      ) : null}
    </div>
  );
}

/** One result: a section, a doc or a post. */
function ResultCard({ item }: { item: SearchItem }) {
  const date = item.kind === 'post' ? formatDate(item.publishedAt) : null;
  return (
    <li className="m-0">
      <Link
        href={item.href}
        className="bg-lv-surface border-lv-line text-lv-text hover:border-lv-brand rounded-card flex flex-col gap-1.5 border p-5 no-underline"
      >
        <span className="text-lead font-bold">{item.title}</span>
        {date || item.label ? (
          <span className="text-lv-text-3 text-small">
            {item.label ? `Section · ${item.label}` : date}
          </span>
        ) : null}
        {item.snippet ? (
          <span className="text-lv-text-2 text-body leading-relaxed">
            {item.snippet}
          </span>
        ) : null}
      </Link>
    </li>
  );
}
