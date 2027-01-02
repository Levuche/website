import type { BlogPost, DocPage } from '@buildbase/sdk/server';
import Link from 'next/link';
import { ArticleHtml } from '@/components/article-html';
import { JsonLd } from '@/components/json-ld';
import { DocFeedback } from '@/components/content/doc-feedback';
import { formatDate } from '@/components/content/entry-list';
import { SearchBox } from '@/components/content/search-box';
import {
  Byline,
  Contents,
  PostCta,
  ReadingProgress,
  RelatedPosts,
  Summary,
  WrittenBy,
  authorPath,
} from '@/components/content/post-parts';
import { TagList } from '@/components/content/tag-list';
import { ToolList } from '@/components/tools/tool-list';
import type { AuthorLink, EntryLink, TagLink } from '@/lib/content';
import { withoutFrontMatter } from '@/lib/front-matter';
import { cn } from '@/lib/utils';
import { renderMarkdown } from '@/lib/markdown';
import { coverImage } from '@/lib/metadata';
import { questionsOf } from '@/lib/post';
import { withoutRepeatedLead } from '@/lib/repeated-lead';
import { variedExamples } from '@/lib/section-use';
import { absoluteUrl, site } from '@/lib/site';
import type { ToolPage } from '@/lib/tools/pages';

/** What a blog post adds to the page: its authors, posts to read next and free tools. */
export interface PostExtras {
  /** The post as the blog's list has it (folder, reading time). */
  link: EntryLink | null;
  authors: AuthorLink[];
  related: EntryLink[];
  /** Free tools that go with it, or none. */
  tools: readonly ToolPage[];
}

export interface Crumb {
  label: string;
  href: string;
}

/** A doc's neighbours in its folder, in the folder's order. */
export interface PageTurn {
  previous: EntryLink | null;
  next: EntryLink | null;
}

/** The pages before and after `id` in `entries` (already in order). */
export function pageTurn(entries: EntryLink[], id: string): PageTurn {
  const at = entries.findIndex((entry) => entry.id === id);
  if (at < 0) return { previous: null, next: null };
  return {
    previous: entries[at - 1] ?? null,
    next: entries[at + 1] ?? null,
  };
}

/** Previous and next links at the foot of a doc, within its folder. */
function PageTurnLinks({ turn }: { turn: PageTurn }) {
  if (!turn.previous && !turn.next) return null;
  const card =
    'border-lv-line rounded-card hover:border-lv-text-3 flex flex-col gap-1 border px-5 py-4 no-underline';
  return (
    <nav
      aria-label="Previous and next"
      data-page-turn
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      {turn.previous ? (
        <Link href={`/docs/${turn.previous.path}`} rel="prev" className={card}>
          <span className="text-lv-text-3 text-small">Previous</span>
          <span className="text-lv-link font-semibold">
            {turn.previous.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden="true" className="max-sm:hidden" />
      )}
      {turn.next ? (
        <Link
          href={`/docs/${turn.next.path}`}
          rel="next"
          className={cn(card, 'sm:text-right')}
        >
          <span className="text-lv-text-3 text-small">Next</span>
          <span className="text-lv-link font-semibold">{turn.next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}

/**
 * Links back up the folder tree: the index, then each folder above a page,
 * then the page itself (`current`), not a link and marked
 * `aria-current="page"`, as in the WAI-ARIA breadcrumb pattern. The
 * separators are drawn, not read (website#357).
 */
export function Breadcrumbs({
  crumbs,
  current,
}: {
  crumbs: Crumb[];
  /** The page's own title, the last crumb. */
  current?: string;
}) {
  const separator = (
    <span aria-hidden="true" className="text-lv-text-3">
      /
    </span>
  );
  return (
    <nav aria-label="Breadcrumb">
      <ol className="text-small m-0 flex list-none flex-wrap items-center gap-1.5 p-0">
        {crumbs.map((crumb, i) => (
          <li key={crumb.href} className="m-0 flex items-center gap-1.5">
            {i > 0 ? separator : null}
            <Link
              href={crumb.href}
              className="text-lv-link inline-flex min-h-6 items-center font-semibold"
            >
              {crumb.label}
            </Link>
          </li>
        ))}
        {current ? (
          <li className="m-0 flex min-w-0 items-center gap-1.5">
            {crumbs.length > 0 ? separator : null}
            <span aria-current="page" className="text-lv-text-2 min-w-0">
              {current}
            </span>
          </li>
        ) : null}
      </ol>
    </nav>
  );
}

/**
 * One blog post or doc page: title, cover, On this page (3 or more `##`
 * headings) and the Markdown body, with FAQPage JSON-LD from a Questions
 * section. A doc also gets previous and next links in its folder. A blog
 * post also gets its byline, the short answer (its description), contents, its
 * authors' cards, posts to read next and the way to start a page, with
 * BlogPosting, BreadcrumbList and (from its FAQ section) FAQPage JSON-LD.
 */
export function EntryPage({
  item,
  path,
  base,
  crumbs,
  tags = [],
  post,
  turn,
  section,
}: {
  item: BlogPost | DocPage;
  path: string;
  base: '/blog' | '/docs';
  /** The index and the folders above this page, outermost first. */
  crumbs: Crumb[];
  /** Its public tags, each linking to the others that carry it. */
  tags?: TagLink[];
  /** A blog post's authors and related posts. */
  post?: PostExtras;
  /** A doc's previous and next pages in its folder. */
  turn?: PageTurn;
  /** The section a help doc covers, linked to its page (#211). */
  section?: { id: string; name: string };
}) {
  // Front matter (a doc's `order:` and the like) is never drawn.
  const isPost = base === '/blog';
  // A doc shows its description as the lead, so a body that opens with the
  // same paragraph drops it (website#526).
  const markdown = isPost
    ? withoutFrontMatter(item.content)
    : withoutRepeatedLead(withoutFrontMatter(item.content), item.description);
  const body = renderMarkdown(markdown);
  const date = isPost && !post ? formatDate(item.publishedAt) : null;
  const image = coverImage(item.image);
  // Example pages with the section, each from another category (#335).
  const seenOn = section ? variedExamples(section.id, 3) : [];
  const url = absoluteUrl(`${base}/${path}`);
  const updatedAt = typeof item.updatedAt === 'string' ? item.updatedAt : null;
  const authors = post?.authors ?? [];
  // Posts and docs alike: a Questions section becomes FAQPage data.
  const questions = questionsOf(markdown);
  const keywords = [
    ...(item.seo?.keywords ?? []),
    ...tags.map((tag) => tag.title),
  ].filter(Boolean);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': isPost ? 'BlogPosting' : 'TechArticle',
    headline: item.title,
    description: item.description || body.text.slice(0, 160),
    url,
    mainEntityOfPage: url,
    ...(item.publishedAt ? { datePublished: item.publishedAt } : {}),
    ...(updatedAt ? { dateModified: updatedAt } : {}),
    image: absoluteUrl(image ?? (isPost ? '/og/blog.png' : '/og/docs.png')),
    ...(authors.length
      ? {
          author: authors.map((author) => ({
            '@type': 'Person',
            name: author.name,
            url: absoluteUrl(authorPath(author)),
            ...(author.image ? { image: author.image } : {}),
            ...(author.role ? { jobTitle: author.role } : {}),
            ...(author.links.length
              ? { sameAs: author.links.map((link) => link.url) }
              : {}),
          })),
        }
      : {}),
    ...(post?.link?.folder ? { articleSection: post.link.folder.name } : {}),
    ...(keywords.length ? { keywords: [...new Set(keywords)].join(', ') } : {}),
    ...(isPost && body.text
      ? { wordCount: body.text.split(/\s+/).filter(Boolean).length }
      : {}),
    inLanguage: 'en',
    publisher: {
      '@type': 'Organization',
      name: site.name,
      url: absoluteUrl('/'),
      logo: absoluteUrl('/levuche-icon-512.png'),
    },
  };
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      ...crumbs.map((crumb) => ({ name: crumb.label, href: crumb.href })),
      { name: item.title, href: `${base}/${path}` },
    ].map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.href),
    })),
  };
  const faq = questions.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: questions.map((q) => ({
          '@type': 'Question',
          name: q.question,
          acceptedAnswer: { '@type': 'Answer', text: q.answer },
        })),
      }
    : null;

  // w-full: with auto margins in the docs grid the article would size to
  // its content, so a wide table stretched it past a phone's screen instead
  // of scrolling inside it (#507).
  return (
    <article className="max-w-article px-gutter mx-auto flex w-full min-w-0 flex-col gap-5 pt-6 pb-14">
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbs} />
      {faq ? <JsonLd data={faq} /> : null}
      {post ? <ReadingProgress /> : null}
      <Breadcrumbs crumbs={crumbs} current={item.title} />
      <h1 className="text-h1 m-0">{item.title}</h1>
      {date ? <p className="text-lv-text-3 text-small m-0">{date}</p> : null}
      {post ? (
        <Byline
          authors={authors}
          publishedAt={item.publishedAt}
          updatedAt={updatedAt}
          minutes={post.link?.minutes ?? 1}
          folder={post.link?.folder ?? null}
        />
      ) : null}
      {item.description && post ? <Summary text={item.description} /> : null}
      {item.description && !post ? (
        <p className="text-lv-text-2 text-body m-0 leading-relaxed">
          {item.description}
        </p>
      ) : null}
      {section ? (
        <p className="text-body m-0">
          <Link
            href={`/components/${section.id}`}
            prefetch={false}
            className="text-lv-link font-semibold"
          >
            Try {section.name} and copy it to your page
          </Link>
        </p>
      ) : null}
      {seenOn.length > 0 ? (
        <p className="text-lv-text-2 text-body m-0" data-seen-on>
          See it on example pages:{' '}
          {seenOn.map((example, i) => (
            <span key={example.href}>
              {i === 0 ? '' : i === seenOn.length - 1 ? ' and ' : ', '}
              <Link
                href={example.href}
                prefetch={false}
                className="text-lv-link underline underline-offset-2"
              >
                {example.name}
              </Link>
            </span>
          ))}
          .
        </p>
      ) : null}
      {image ? (
        // Covers are made 1200x630 (docs/BLOG.md): the size keeps its place
        // while it loads, and another shape still shows whole. Not lazy, as
        // it is at the top of the page.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={`Cover picture for “${item.title}”`}
          width={1200}
          height={630}
          decoding="async"
          fetchPriority="high"
          className="rounded-card h-auto w-full"
          data-testid="page-cover"
        />
      ) : null}
      <Contents headings={body.headings} />
      <ArticleHtml html={body.html} />
      <TagList tags={tags} base={base} />
      <WrittenBy authors={authors} />
      {post?.tools.length ? (
        <section aria-labelledby="post-tools" className="flex flex-col gap-4">
          <h2 id="post-tools" className="text-h3 m-0">
            Free tools for this
          </h2>
          <ToolList tools={post.tools} />
        </section>
      ) : null}
      {post ? <PostCta /> : null}
      {post ? <RelatedPosts items={post.related} /> : null}
      {turn ? <PageTurnLinks turn={turn} /> : null}
      {/* "Was this helpful?" on every doc (#214). */}
      {base === '/docs' ? <DocFeedback page={`/docs/${path}`} /> : null}
      {/* The docs have a search box beside every page; the blog has it here. */}
      {base === '/blog' ? (
        <SearchBox base="/blog" className="border-lv-line border-t pt-6" />
      ) : null}
    </article>
  );
}

/** Crumbs for a page or folder: the index, then the given folders. */
export function folderCrumbs(
  base: '/blog' | '/docs',
  indexLabel: string,
  folders: { name: string; path: string }[]
): Crumb[] {
  return [
    { label: indexLabel, href: base },
    ...folders.map((folder) => ({
      label: folder.name,
      href: `${base}/${folder.path}`,
    })),
  ];
}
