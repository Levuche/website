import type { BlogPost, DocPage } from '@buildbase/sdk/server';
import Link from 'next/link';
import { ArticleHtml } from '@/components/article-html';
import { JsonLd } from '@/components/json-ld';
import { formatDate } from '@/components/content/entry-list';
import { SearchBox } from '@/components/content/search-box';
import {
  AuthorCard,
  Byline,
  Contents,
  PostCta,
  ReadingProgress,
  RelatedPosts,
  Summary,
  authorPath,
} from '@/components/content/post-parts';
import { TagList } from '@/components/content/tag-list';
import type { AuthorLink, EntryLink, TagLink } from '@/lib/content';
import { renderMarkdown } from '@/lib/markdown';
import { coverImage } from '@/lib/metadata';
import { questionsOf } from '@/lib/post';
import { absoluteUrl, site } from '@/lib/site';

/** What a blog post adds to the page: its authors and posts to read next. */
export interface PostExtras {
  /** The post as the blog's list has it (folder, reading time). */
  link: EntryLink | null;
  authors: AuthorLink[];
  related: EntryLink[];
}

export interface Crumb {
  label: string;
  href: string;
}

/** Links back up the folder tree: the index, then each folder above a page. */
export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="text-small m-0 flex list-none flex-wrap items-center gap-1.5 p-0">
        {crumbs.map((crumb, i) => (
          <li key={crumb.href} className="m-0 flex items-center gap-1.5">
            {i > 0 ? (
              <span aria-hidden="true" className="text-lv-text-3">
                /
              </span>
            ) : null}
            <Link href={crumb.href} className="text-lv-link font-semibold">
              {crumb.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * One blog post or doc page: title, cover and the Markdown body. A blog post
 * also gets its byline, the short answer (its description), contents, its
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
}) {
  const body = renderMarkdown(item.content);
  const isPost = base === '/blog';
  const date = isPost && !post ? formatDate(item.publishedAt) : null;
  const image = coverImage(item.image);
  const url = absoluteUrl(`${base}/${path}`);
  const updatedAt = typeof item.updatedAt === 'string' ? item.updatedAt : null;
  const authors = post?.authors ?? [];
  const questions = isPost ? questionsOf(item.content) : [];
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
    image: image ?? absoluteUrl(isPost ? '/og/blog.png' : '/og/docs.png'),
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

  return (
    <article className="max-w-article px-gutter mx-auto flex flex-col gap-5 pt-6 pb-14">
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbs} />
      {faq ? <JsonLd data={faq} /> : null}
      {post ? <ReadingProgress /> : null}
      <Breadcrumbs crumbs={crumbs} />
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
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          className="rounded-card w-full"
          loading="lazy"
        />
      ) : null}
      {post ? <Contents headings={body.headings} /> : null}
      <ArticleHtml html={body.html} />
      <TagList tags={tags} base={base} />
      {authors.map((author) => (
        <AuthorCard key={author.id} author={author} heading="Written by" />
      ))}
      {post ? <PostCta /> : null}
      {post ? <RelatedPosts items={post.related} /> : null}
      {/* The docs have a search box beside every page; the blog has it here. */}
      {base === '/blog' ? (
        <SearchBox base="/blog" className="border-lv-border border-t pt-6" />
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
