import Link from 'next/link';
import { GetStarted } from '@/components/auth-buttons';
import { EntryList, formatDate } from '@/components/content/entry-list';
import type { AuthorLink, EntryLink } from '@/lib/content';
import type { Heading } from '@/lib/markdown';
import { wasUpdated } from '@/lib/post';
import { site } from '@/lib/site';

/*
 * The parts a blog post adds around its Markdown body (docs/BLOG.md):
 * byline, the short answer, contents, the author's card, posts to read next
 * and the way to start a page.
 */

/** An author's page on this site. */
export const authorPath = (author: Pick<AuthorLink, 'username'>) =>
  `/blog/author/${author.username}`;

/** Initials for an author with no picture. */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function AuthorAvatar({
  author,
  size,
}: {
  author: AuthorLink;
  size: 'sm' | 'lg';
}) {
  const box = size === 'sm' ? 'size-10' : 'size-16';
  return author.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={author.image}
      alt=""
      width={size === 'sm' ? 40 : 64}
      height={size === 'sm' ? 40 : 64}
      className={`${box} shrink-0 rounded-full object-cover`}
      loading="lazy"
    />
  ) : (
    <span
      aria-hidden="true"
      className={`bg-lv-accent-soft text-lv-on-accent-soft ${box} text-ui flex shrink-0 items-center justify-center rounded-full font-bold`}
    >
      {initials(author.name)}
    </span>
  );
}

/** Who wrote it, when, how long it takes, and its folder. */
export function Byline({
  authors,
  publishedAt,
  updatedAt,
  minutes,
  folder,
}: {
  authors: AuthorLink[];
  publishedAt: string | null;
  updatedAt: string | null;
  minutes: number;
  folder: { name: string; path: string } | null;
}) {
  const published = formatDate(publishedAt);
  const updated = wasUpdated(publishedAt, updatedAt)
    ? formatDate(updatedAt)
    : null;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      {authors.length > 0 ? (
        <div className="flex items-center gap-3">
          <AuthorAvatar author={authors[0]} size="sm" />
          <p className="text-ui m-0">
            <span className="sr-only">By </span>
            {authors.map((author, i) => (
              <span key={author.id}>
                {i > 0 ? (i === authors.length - 1 ? ' and ' : ', ') : null}
                <Link
                  href={authorPath(author)}
                  className="text-lv-link font-semibold"
                  rel="author"
                >
                  {author.name}
                </Link>
              </span>
            ))}
          </p>
        </div>
      ) : null}
      {/* " · " between the parts, so they stay apart read as text too
          (website#356). */}
      <p className="text-lv-text-3 text-small m-0">
        {published && publishedAt ? (
          <>
            <time dateTime={publishedAt}>{published}</time>
            {' · '}
          </>
        ) : null}
        {updated && updatedAt ? (
          <>
            <span>
              Updated <time dateTime={updatedAt}>{updated}</time>
            </span>
            {' · '}
          </>
        ) : null}
        <span>{minutes} min read</span>
        {folder ? (
          <>
            {' · '}
            <Link
              href={`/blog/${folder.path}`}
              className="text-lv-link underline underline-offset-2"
            >
              {folder.name}
            </Link>
          </>
        ) : null}
      </p>
    </div>
  );
}

/** The post's description, as the short answer people (and AI) read first. */
/**
 * A thin bar along the top of the window that fills as you read the post,
 * so a reader can see how far they are. Pure CSS (a scroll-driven
 * animation in globals.css, `.lv-reading-progress`): no script, and
 * browsers without scroll timelines simply don't show it.
 */
export function ReadingProgress() {
  return <div aria-hidden="true" className="lv-reading-progress" />;
}

export function Summary({ text }: { text: string }) {
  return (
    <aside
      aria-label="In short"
      className="bg-lv-surface-2 border-lv-line rounded-card flex flex-col gap-1.5 border p-5"
    >
      <p className="text-small text-lv-text-2 m-0 font-bold tracking-wide uppercase">
        In short
      </p>
      <p className="text-body m-0 leading-relaxed">{text}</p>
    </aside>
  );
}

/**
 * Links to the post's sections, for posts with three or more. Open on wide
 * screens (`lg`) and folded on narrower ones, where it would push the post
 * down (website#357). Both are in the HTML and CSS shows one, so nothing
 * moves when the page loads and the server and browser agree; the hidden
 * one is `display: none`, so it's out of the tab order and not read.
 */
export function Contents({ headings }: { headings: Heading[] }) {
  const sections = headings.filter((heading) => heading.depth === 2);
  if (sections.length < 3) return null;
  const list = (
    <ol className="text-small m-0 flex flex-col gap-1.5 pl-5">
      {sections.map((heading) => (
        <li key={heading.id}>
          <a href={`#${heading.id}`} className="text-lv-link">
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <details className="border-lv-line rounded-card group border px-5 py-3 lg:hidden">
        <summary className="text-ui cursor-pointer py-1 font-semibold">
          On this page
        </summary>
        <nav aria-label="On this page" className="pt-2">
          {list}
        </nav>
      </details>
      <nav
        aria-label="On this page"
        className="border-lv-line rounded-card border px-5 py-3 max-lg:hidden"
      >
        <p aria-hidden="true" className="text-ui m-0 py-1 font-semibold">
          On this page
        </p>
        <div className="pt-2">{list}</div>
      </nav>
    </>
  );
}

/** One author's picture, name, role, bio and links. */
function AuthorDetails({
  author,
  heading,
}: {
  author: AuthorLink;
  heading?: string;
}) {
  return (
    <>
      <AuthorAvatar author={author} size="lg" />
      <div className="flex min-w-0 flex-col gap-1.5">
        {heading ? (
          <p className="text-small text-lv-text-3 m-0">{heading}</p>
        ) : null}
        <p className="text-lead m-0 font-bold">
          <Link href={authorPath(author)} className="text-lv-text">
            {author.name}
          </Link>
        </p>
        {author.role ? (
          <p className="text-lv-text-2 text-small m-0">{author.role}</p>
        ) : null}
        {author.bio ? (
          <p className="text-body m-0 leading-relaxed">{author.bio}</p>
        ) : null}
        {author.links.length > 0 ? (
          <ul className="text-small m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
            {author.links.map((link) => (
              <li key={link.url} className="m-0">
                <a
                  href={link.url}
                  className="text-lv-link"
                  target="_blank"
                  rel="me noopener noreferrer"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </>
  );
}

const authorBox =
  'bg-lv-surface border-lv-line rounded-card flex gap-4 border p-5';

/** The author's card at the top of their page. */
export function AuthorCard({
  author,
  heading,
}: {
  author: AuthorLink;
  heading?: string;
}) {
  return (
    <section
      aria-label={heading ?? `About ${author.name}`}
      className={authorBox}
    >
      <AuthorDetails author={author} heading={heading} />
    </section>
  );
}

/**
 * Who wrote a post, under it: one "Written by" region however many authors
 * there are, each with their card in a list (website#357: two authors made
 * two regions with the same name).
 */
export function WrittenBy({ authors }: { authors: AuthorLink[] }) {
  if (authors.length === 0) return null;
  if (authors.length === 1) {
    return <AuthorCard author={authors[0]!} heading="Written by" />;
  }
  return (
    <section aria-labelledby="written-by" className="flex flex-col gap-3">
      <p id="written-by" className="text-small text-lv-text-3 m-0">
        Written by
      </p>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {authors.map((author) => (
          <li key={author.id} className={authorBox}>
            <AuthorDetails author={author} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Up to three posts to read next. */
export function RelatedPosts({ items }: { items: EntryLink[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="read-next" className="flex flex-col gap-4">
      <h2 id="read-next" className="text-h3 m-0">
        Read next
      </h2>
      <EntryList items={items} base="/blog" showDate={false} columns={1} />
    </section>
  );
}

/** The way to start a page, at the end of every post. */
export function PostCta() {
  return (
    <section
      aria-labelledby="post-cta"
      className="bg-lv-surface-2 rounded-card flex flex-col items-start gap-3 p-6"
    >
      <h2 id="post-cta" className="text-h3 m-0">
        Make your own page
      </h2>
      <p className="text-body text-lv-text-2 m-0 leading-relaxed">
        {site.description}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <GetStarted />
        <Link href="/examples" className="text-lv-link text-ui font-semibold">
          See example pages
        </Link>
      </div>
    </section>
  );
}
