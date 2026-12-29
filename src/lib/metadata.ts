import type { Metadata } from 'next';
import { environmentId } from '@buildbase/sdk';
import { buildbase } from '@/lib/buildbase-config';
import { coverPath, pictureType } from '@/lib/cover-path';
import { fitDescription, keepsSiteSuffix } from '@/lib/seo-fit';
import { absoluteUrl, site } from '@/lib/site';

/** The brand share image (brand kit social/levuche-og-1200x630.png). */
const SHARE_IMAGE = '/og.png';

/**
 * A page's share image: one of the site's own (public/og.png, or a page's in
 * public/og/, made by scripts/share-images/make.py, or a post's cover at
 * /og/covers/) or an https image from elsewhere. The site's own and the
 * covers (docs/BLOG.md) are 1200x630; another image's size is left for the
 * reader to find.
 */
function shareImage(
  image: string,
  alt: string,
  size?: { width: number; height: number }
) {
  if (image.startsWith('/'))
    return {
      url: image,
      width: 1200,
      height: 630,
      alt,
      type: pictureType(image) ?? 'image/png',
    };
  return size?.width && size.height
    ? { url: image, width: size.width, height: size.height, alt }
    : { url: image, alt };
}

/**
 * A blog post's or doc's own cover: an https URL, but not the stand-in
 * Buildbase gives every new post (a grey box from placehold.co), which would
 * otherwise show as the cover and share image until someone uploads one. One
 * uploaded to Buildbase is a path on this site (/og/covers/, website#337).
 */
export function coverImage(image: string | undefined): string | null {
  if (!image || !/^https:\/\//.test(image)) return null;
  try {
    if (new URL(image).hostname === 'placehold.co') return null;
    const org = environmentId(buildbase.orgId, buildbase.environment);
    return coverPath(image, org) ?? image;
  } catch {
    return null;
  }
}

/** A blog post's or doc's own cover (see `coverImage`), else `fallback`. */
export function entryImage(image: string | undefined, fallback: string) {
  return coverImage(image) ?? fallback;
}

/** The blog's RSS feed (src/app/blog/rss.xml), linked in every page's head. */
/**
 * The not-found page's title, kept out of search (website#358). A route that
 * calls notFound() keeps its own metadata, so one that can 404 returns this.
 */
export const NOT_FOUND_METADATA: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

export const BLOG_FEED = {
  url: '/blog/rss.xml',
  title: `${site.name} Blog`,
} as const;

/**
 * Full metadata for one page: title, description, canonical URL, Open Graph
 * and Twitter card. Next.js does not deep-merge `openGraph`, `twitter` or
 * `alternates` from the layout, so every page sets the whole shape here.
 */
export function pageMetadata({
  path,
  title,
  description: written,
  absoluteTitle = false,
  image = SHARE_IMAGE,
  imageAlt,
  imageSize,
  keywords,
  types,
  article,
  profile,
}: {
  /** Path on the site, such as `/pricing`. */
  path: string;
  /** Page name. The layout adds `| Levuche` unless `absoluteTitle`. */
  title: string;
  description: string;
  absoluteTitle?: boolean;
  /**
   * The share image: a path on this site (`/og/pricing.png`) or an https URL.
   * The brand image when left out.
   */
  image?: string;
  /** What the share image shows, when that isn't the page's title. */
  imageAlt?: string;
  /** An https share image's size in pixels, when known, so cards fit it. */
  imageSize?: { width: number; height: number };
  /** Words people search for this page by, for the keywords meta tag. */
  keywords?: readonly string[];
  /**
   * Other forms of this page, linked from its head as alternates, such as
   * `{ 'application/json': '/components.json' }` for the section catalog.
   */
  types?: Record<string, string>;
  /**
   * A blog post: Open Graph type `article`, with its dates, authors' pages,
   * section (its folder) and tags.
   */
  article?: {
    publishedTime?: string | null;
    modifiedTime?: string | null;
    /** Absolute URLs of the authors' pages. */
    authors?: string[];
    section?: string | null;
    tags?: string[];
  };
  /** A person's page: Open Graph type `profile`. */
  profile?: { username: string };
}): Metadata {
  const share = shareImage(image, imageAlt ?? title, imageSize);
  const url = absoluteUrl(path);
  // A title too long for " | Levuche" goes without it, and a description
  // too long for search keeps its first whole sentences (website#519, #520).
  const bare = absoluteTitle || !keepsSiteSuffix(title, site.name);
  const fullTitle = bare ? title : `${title} | ${site.name}`;
  const description = fitDescription(written);
  return {
    title: bare ? { absolute: title } : title,
    description,
    ...(keywords?.length ? { keywords: [...new Set(keywords)] } : {}),
    alternates: {
      canonical: url,
      types: { 'application/rss+xml': [BLOG_FEED], ...types },
    },
    openGraph: {
      ...(article
        ? {
            type: 'article' as const,
            ...(article.publishedTime
              ? { publishedTime: article.publishedTime }
              : {}),
            ...(article.modifiedTime
              ? { modifiedTime: article.modifiedTime }
              : {}),
            ...(article.authors?.length ? { authors: article.authors } : {}),
            ...(article.section ? { section: article.section } : {}),
            ...(article.tags?.length ? { tags: article.tags } : {}),
          }
        : profile
          ? { type: 'profile' as const, username: profile.username }
          : { type: 'website' as const }),
      siteName: site.name,
      // British spelling and dates, as docs/BLOG.md asks (website#348).
      locale: 'en_GB',
      url,
      title: fullTitle,
      description,
      images: [share],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [{ url: share.url, alt: share.alt }],
    },
  };
}
