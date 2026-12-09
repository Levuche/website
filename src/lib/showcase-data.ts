/**
 * Showcases (/showcases): Levuche pages we built with the Levuche MCP, each
 * with a case study. One record per entry in the Buildbase collection
 * `showcases` (docs/BUILDBASE.md lists its fields). This file turns a record
 * into a `Showcase` and orders and filters them; it has no `@/` imports so
 * its unit test (showcase-data.test.ts) loads it with plain Node.
 *
 * Buildbase collections have no list-of-objects or free list field, so
 * `screenshots` and `image_sizes` are JSON in text fields, and `tools_used`
 * and `tags` are comma separated. A field that can't be read is left out
 * (and a record without what a page needs is dropped), never a crash.
 */

export const DEVICES = ['computer', 'tablet', 'phone'] as const;
export type Device = (typeof DEVICES)[number];

export const RELATIONSHIPS = {
  'our-product': 'Our product',
  'demo-public-info': 'Demo from public info',
} as const;
export type Relationship = keyof typeof RELATIONSHIPS;

export interface ShowcaseScreenshot {
  src: string;
  alt: string;
  caption: string;
  device: Device;
}

/** One stored image's size and its WebP copies, by width in pixels. */
export interface ImageSize {
  width: number;
  height: number;
  webp: Record<string, string>;
}

export interface Showcase {
  id: string;
  title: string;
  slug: string;
  summary: string;
  brandName: string;
  brandUrl: string;
  relationship: Relationship;
  coverImage: string;
  screenshots: ShowcaseScreenshot[];
  toolsUsed: string[];
  tags: string[];
  /** The case study, MDX. */
  body: string;
  status: 'draft' | 'published';
  publishedAt: string | null;
  order: number | null;
  /** Keyed by the image's stored URL. */
  imageSizes: Record<string, ImageSize>;
  /** When the record was made, for picking one of two with the same slug. */
  createdAt: string;
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Where a showcase's pictures may come from: Buildbase's storage, where
 * the import script puts them, or this site itself (a path starting with
 * one `/`, which the e2e stand-in uses). Anything else is dropped, so an
 * entry can't pull pictures from other sites.
 */
export function allowedImage(src: unknown): src is string {
  if (typeof src !== 'string' || !src) return false;
  if (/^\/(?!\/)/.test(src)) return !src.includes('..');
  try {
    const url = new URL(src);
    return (
      url.protocol === 'https:' &&
      url.hostname === 'storage.googleapis.com' &&
      url.pathname.startsWith('/buildbase/')
    );
  } catch {
    return false;
  }
}

/** A list field: a JSON list, or words split on commas. */
export function readList(value: unknown): string[] {
  if (Array.isArray(value))
    return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value !== 'string') return [];
  const text = value.trim();
  if (text.startsWith('[')) {
    try {
      return readList(JSON.parse(text));
    } catch {
      return [];
    }
  }
  return text
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

function readJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

/** `screenshots`: entries without an allowed src or an alt are dropped. */
export function readScreenshots(value: unknown): ShowcaseScreenshot[] {
  const list = readJson(value);
  if (!Array.isArray(list)) return [];
  return list.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const { src, alt, caption, device } = item as Record<string, unknown>;
    if (!allowedImage(src) || typeof alt !== 'string' || !alt.trim()) return [];
    return [
      {
        src,
        alt: alt.trim(),
        caption: typeof caption === 'string' ? caption.trim() : '',
        device: readDevice(device),
      },
    ];
  });
}

export function readDevice(value: unknown): Device {
  return DEVICES.includes(value as Device) ? (value as Device) : 'computer';
}

/** `image_sizes`, as the import script writes it. */
export function readImageSizes(value: unknown): Record<string, ImageSize> {
  const map = readJson(value);
  if (!map || typeof map !== 'object' || Array.isArray(map)) return {};
  const out: Record<string, ImageSize> = {};
  for (const [src, raw] of Object.entries(map as Record<string, unknown>)) {
    if (!raw || typeof raw !== 'object') continue;
    const { width, height, webp } = raw as Record<string, unknown>;
    const copies: Record<string, string> = {};
    if (webp && typeof webp === 'object')
      for (const [w, url] of Object.entries(webp as Record<string, unknown>))
        if (/^\d+$/.test(w) && allowedImage(url)) copies[w] = url;
    out[src] = {
      width: Number(width) || 0,
      height: Number(height) || 0,
      webp: copies,
    };
  }
  return out;
}

/** The relationship field: its stored value, or its label. */
export function readRelationship(value: unknown): Relationship | null {
  const text = String(value ?? '')
    .trim()
    .toLowerCase();
  if (text === 'our-product' || text === 'our product') return 'our-product';
  if (
    text === 'demo-public-info' ||
    text === 'demo built from public info' ||
    text === 'demo'
  )
    return 'demo-public-info';
  return null;
}

const text = (value: unknown) =>
  typeof value === 'string' ? value.trim() : '';

/** A record's data as a Showcase, or null when it lacks what a page needs. */
export function toShowcase(
  data: Record<string, unknown>,
  meta: { id?: string; createdAt?: string } = {}
): Showcase | null {
  const slug = text(data.slug);
  const title = text(data.title);
  const body = typeof data.body === 'string' ? data.body : '';
  const relationship = readRelationship(data.relationship);
  if (!SLUG_PATTERN.test(slug) || !title || !body.trim() || !relationship)
    return null;
  const brandUrl = text(data.brand_url);
  const order = Number(data.order);
  const published = text(data.published_at);
  return {
    id: meta.id ?? slug,
    title,
    slug,
    summary: text(data.summary),
    brandName: text(data.brand_name),
    brandUrl: /^https?:\/\//.test(brandUrl) ? brandUrl : '',
    relationship,
    coverImage: allowedImage(data.cover_image) ? data.cover_image : '',
    screenshots: readScreenshots(data.screenshots),
    toolsUsed: readList(data.tools_used),
    tags: readList(data.tags),
    body,
    status: text(data.status) === 'published' ? 'published' : 'draft',
    publishedAt:
      published && !Number.isNaN(Date.parse(published)) ? published : null,
    order:
      data.order === '' || data.order == null || !Number.isFinite(order)
        ? null
        : order,
    imageSizes: readImageSizes(data.image_sizes),
    createdAt: meta.createdAt ?? '',
  };
}

/**
 * The gallery's order: entries with an `order` first (lowest first), then
 * newest `published_at` first, then title. One entry per slug: when two
 * records share one, the newest record wins.
 */
export function orderShowcases(list: Showcase[]): Showcase[] {
  const bySlug = new Map<string, Showcase>();
  for (const item of list) {
    const seen = bySlug.get(item.slug);
    if (!seen || item.createdAt > seen.createdAt) bySlug.set(item.slug, item);
  }
  return [...bySlug.values()].sort((a, b) => {
    if (a.order !== null || b.order !== null) {
      if (a.order === null) return 1;
      if (b.order === null) return -1;
      if (a.order !== b.order) return a.order - b.order;
    }
    const at = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const bt = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    if (at !== bt) return bt - at;
    return a.title.localeCompare(b.title);
  });
}

/** Every tag in use, sorted, with how many entries carry it. */
export function tagCounts(list: Showcase[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const item of list)
    for (const tag of new Set(item.tags))
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => a.tag.localeCompare(b.tag));
}

/**
 * Levuche share links and showcase links expire (24 hours and 30 days), so
 * an entry never links to one. True for an address that is one: anything
 * on levuche.page (and its dev host) with a share or showcase path or a
 * preview key, or a /claim or /s/ link on the app.
 */
export function expiringLevucheLink(href: string): boolean {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return false;
  }
  const host = url.hostname.toLowerCase();
  const onPages =
    host === 'levuche.page' ||
    host.endsWith('.levuche.page') ||
    host === 'sites-dev.levuche.com' ||
    host.endsWith('.sites-dev.levuche.com');
  const onApp = /^app(-dev)?\.levuche\.com$/.test(host);
  if (onPages)
    return (
      /\/(share|showcase|s|preview)(\/|$)/i.test(url.pathname) ||
      [...url.searchParams.keys()].some((k) =>
        /^(share|preview|showcase|token|key)$/i.test(k)
      )
    );
  if (onApp) return /^\/(claim|share|showcase|s)(\/|$)/i.test(url.pathname);
  return false;
}
