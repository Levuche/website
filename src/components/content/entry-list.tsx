import Link from 'next/link';
import type { AuthorLink, EntryLink, FolderNode, TagLink } from '@/lib/content';
import { authorsOf, entriesUnder, tagsOf } from '@/lib/content';

export function formatDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString('en-GB', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      });
}

/** "A", "A and B", "A, B and C". */
function namesOf(authors: AuthorLink[]): string {
  const names = authors.map((author) => author.name);
  return names.length > 1
    ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
    : (names[0] ?? '');
}

/** An author's picture, or their initials, small enough for a card. */
function CardAvatar({ author }: { author: AuthorLink }) {
  return author.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={author.image}
      alt=""
      width={24}
      height={24}
      className="border-lv-surface size-6 shrink-0 rounded-full border-2 object-cover"
      loading="lazy"
    />
  ) : (
    <span
      aria-hidden="true"
      className="bg-lv-accent-soft text-lv-on-accent-soft border-lv-surface flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-[0.625rem] font-bold"
    >
      {author.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('')}
    </span>
  );
}

/**
 * Cards for the blog and docs index pages. Each card is one link, so its
 * tags and authors are plain text here; the post page links them. Each
 * title is a heading, so the list can be read from the page's outline
 * (website#357): h2 straight under the page's title, h3 inside a section
 * that has its own h2.
 */
export function EntryList({
  items,
  base,
  showDate,
  columns = 3,
  headingLevel = 3,
  tags = [],
  authors = [],
}: {
  items: EntryLink[];
  base: '/blog' | '/docs';
  showDate: boolean;
  /** Three across on wide screens, two beside a side list, or one. */
  columns?: 1 | 2 | 3;
  /** The level of each title in the page's outline. */
  headingLevel?: 2 | 3;
  /** The blog's tags, to show each post's own on its card. */
  tags?: TagLink[];
  /** The blog's authors, to show who wrote each post. */
  authors?: AuthorLink[];
}) {
  const grid = columns > 1;
  const Title = `h${headingLevel}` as const;
  return (
    <ul
      className={
        grid
          ? `m-0 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''}`
          : 'm-0 grid list-none grid-cols-1 gap-4 p-0'
      }
    >
      {items.map((item, i) => {
        const date = showDate ? formatDate(item.publishedAt) : null;
        // The cover only in the grid: in a one-column list it would fill
        // the screen.
        const image = grid ? item.image : null;
        const itemTags = tags.length ? tagsOf(item.tagIds, tags) : [];
        const writers = authors.length
          ? authorsOf(item.authorIds, authors)
          : [];
        return (
          <li key={item.id} className="m-0">
            <Link
              href={`${base}/${item.path}`}
              className="bg-lv-surface border-lv-line text-lv-text hover:border-lv-brand rounded-card flex h-full flex-col overflow-hidden border no-underline"
            >
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt=""
                  width={1200}
                  height={630}
                  className="border-lv-line aspect-[1200/630] w-full border-b object-cover"
                  // The page's own list starts near its top, so its first
                  // cover comes at once: waiting for it is what a phone
                  // spends longest on. The rest load as they get near.
                  {...(headingLevel === 2 && i === 0
                    ? { fetchPriority: 'high' as const }
                    : { loading: 'lazy' as const })}
                  data-testid="entry-cover"
                />
              ) : null}
              <div className="flex flex-1 flex-col gap-2 p-6">
                {/* {' '} keeps the date, title and summary apart in the
                    link's name (website#356). */}
                {date ? (
                  <span className="text-lv-text-3 text-small">{date}</span>
                ) : null}{' '}
                <Title className="text-lead m-0 font-bold">{item.title}</Title>{' '}
                {item.description ? (
                  <span className="text-lv-text-2 text-body leading-relaxed">
                    {item.description}
                  </span>
                ) : null}
                {itemTags.length > 0 ? (
                  <span
                    className="flex flex-wrap gap-1.5 pt-1"
                    data-testid="entry-tags"
                  >
                    {itemTags.map((tag) => (
                      <span
                        key={tag.id}
                        className="bg-lv-surface-2 text-lv-text-2 text-small rounded-full px-2.5 py-0.5 font-semibold"
                      >
                        #{tag.title}
                      </span>
                    ))}
                  </span>
                ) : null}
                {writers.length > 0 ? (
                  <span className="mt-auto flex items-center gap-2 pt-2">
                    <span className="flex gap-1">
                      {writers.map((author) => (
                        <CardAvatar key={author.id} author={author} />
                      ))}
                    </span>
                    <span
                      className="text-lv-text-2 text-small"
                      data-testid="entry-authors"
                    >
                      By {namesOf(writers)}
                    </span>
                  </span>
                ) : null}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Links to folders, named as in Buildbase, with how many posts each holds. */
export function FolderList({
  folders,
  base,
  noun,
}: {
  folders: FolderNode[];
  base: '/blog' | '/docs';
  noun: { one: string; many: string };
}) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
      {folders.map((folder) => {
        const count = entriesUnder(folder).length;
        return (
          <li key={folder.id} className="m-0">
            <Link
              href={`${base}/${folder.path}`}
              className="bg-lv-surface border-lv-line text-lv-text hover:border-lv-brand text-ui inline-flex items-center gap-2 rounded-full border px-4 py-2 font-semibold no-underline"
            >
              {folder.name}{' '}
              <span className="text-lv-text-3 font-normal">
                {count} {count === 1 ? noun.one : noun.many}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
