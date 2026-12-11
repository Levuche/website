import { GALLERY, GALLERY_GROUPS, galleryEntry, galleryInfo } from './gallery';
import { goalTitle, guideFor } from './gallery-guide';
import { absoluteUrl, site } from './site';

/*
 * What search engines, link previews and AI crawlers read about the gallery:
 * each section page's title, description, keywords and share picture, and
 * the structured data (schema.org JSON-LD) for /components, its section
 * pages and /agents. Built from the gallery and its guide, so a new section
 * gets all of it without a line here.
 */

/** Words every gallery page is found by. */
const GALLERY_WORDS = [
  'link in bio',
  'link in bio sections',
  'creator page',
  'Levuche',
];

/** A description for a meta tag: whole words, at most `max` characters. */
export function trimDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.]$/, '')}…`;
}

/**
 * Whole sentences, in order, for as long as they fit in `max` characters:
 * a description that never stops mid-sentence (website#339). The first is
 * cut to whole words only when it alone is too long.
 */
export function fitSentences(sentences: string[], max = 155): string {
  const [first = '', ...rest] = sentences;
  let text = trimDescription(first, max);
  // A first sentence that had to be cut ends there.
  if (text !== first) return text;
  for (const next of rest) {
    if (`${text} ${next}`.length > max) break;
    text = `${text} ${next}`;
  }
  return text;
}

/** A sentence's first letter in lower case, to follow "Good for". */
const lower = (line: string) => line.charAt(0).toLowerCase() + line.slice(1);

/** The share picture of a section's page (scripts/share-images/sections.mjs). */
export const sectionImage = (id: string) => `/og/components/${id}.png`;

/** A section page's title, description and keywords. */
export function sectionMeta(id: string) {
  const entry = galleryEntry(id);
  const info = galleryInfo(id);
  if (!entry) return null;
  const guide = guideFor(id);
  const summary = info?.summary ?? entry.name;
  const group = GALLERY_GROUPS.find((item) => item.id === entry.group)?.title;
  const goodFor = guide.goodFor[0]
    ? `Good for ${lower(guide.goodFor[0])}.`
    : '';
  return {
    name: entry.name,
    summary,
    title: `${entry.name} section for your link in bio`,
    description: fitSentences(
      [`${summary}.`, goodFor, 'Add it to your Levuche page.'].filter(Boolean)
    ),
    keywords: [
      entry.name,
      `${entry.name} section`,
      ...(group ? [group] : []),
      ...guide.keywords,
      ...guide.goals.map(goalTitle),
      ...GALLERY_WORDS,
    ],
    image: sectionImage(id),
  };
}

/** Keywords for /components. */
export const galleryKeywords = [
  'link in bio sections',
  'link in bio components',
  'link in bio examples',
  'creator page templates',
  ...GALLERY_GROUPS.map((group) => group.title),
  ...GALLERY.map((entry) => entry.name),
  'Levuche',
];

export const PUBLISHER = {
  '@type': 'Organization',
  name: site.name,
  url: absoluteUrl('/'),
  logo: absoluteUrl('/levuche-icon-512.png'),
};

/** Breadcrumbs from the home page, as schema.org BreadcrumbList. */
export function breadcrumbs(crumbs: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: site.name, path: '/' }, ...crumbs].map(
      (crumb, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path),
      })
    ),
  };
}

/** /components: a collection page listing every section in order. */
export function galleryJsonLd(description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': absoluteUrl('/components'),
        url: absoluteUrl('/components'),
        name: 'Every section for your page',
        description,
        image: absoluteUrl('/og/components.png'),
        inLanguage: 'en',
        isPartOf: {
          '@type': 'WebSite',
          name: site.name,
          url: absoluteUrl('/'),
        },
        publisher: PUBLISHER,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: GALLERY.length,
          itemListElement: GALLERY.map((entry, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: entry.name,
            url: absoluteUrl(`/components/${entry.id}`),
          })),
        },
        encoding: {
          '@type': 'MediaObject',
          contentUrl: absoluteUrl('/components.json'),
          encodingFormat: 'application/json',
        },
      },
      breadcrumbs([{ name: 'Every section', path: '/components' }]),
    ],
  };
}

/** A section's page: a web page about it, with its breadcrumbs. */
export function sectionJsonLd(id: string) {
  const meta = sectionMeta(id);
  if (!meta) return null;
  const guide = guideFor(id);
  const url = absoluteUrl(`/components/${id}`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: `${meta.name} section`,
        headline: meta.title,
        description: meta.description,
        keywords: [...new Set(meta.keywords)].join(', '),
        image: {
          '@type': 'ImageObject',
          url: absoluteUrl(meta.image),
          width: 1200,
          height: 630,
        },
        primaryImageOfPage: absoluteUrl(meta.image),
        inLanguage: 'en',
        isPartOf: {
          '@type': 'CollectionPage',
          '@id': absoluteUrl('/components'),
          name: 'Every section for your page',
        },
        about: guide.goals.map((goal) => ({
          '@type': 'Thing',
          name: goalTitle(goal),
        })),
        relatedLink: guide.related.map((other) =>
          absoluteUrl(`/components/${other}`)
        ),
        publisher: PUBLISHER,
      },
      breadcrumbs([
        { name: 'Every section', path: '/components' },
        { name: meta.name, path: `/components/${id}` },
      ]),
    ],
  };
}

/** /agents: a how-to for connecting an AI agent, with its breadcrumbs. */
export function agentsJsonLd({
  description,
  mcp,
  apps,
}: {
  description: string;
  mcp: string;
  apps: string[];
}) {
  const url = absoluteUrl('/agents');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': url,
        url,
        headline: 'Connect your AI agent to Levuche',
        description,
        image: absoluteUrl('/og/agents.png'),
        inLanguage: 'en',
        proficiencyLevel: 'Beginner',
        about: [
          { '@type': 'Thing', name: 'Model Context Protocol (MCP)' },
          ...apps.map((name) => ({ '@type': 'SoftwareApplication', name })),
        ],
        mentions: {
          '@type': 'WebAPI',
          name: 'Levuche MCP server',
          url: mcp,
          documentation: url,
        },
        publisher: PUBLISHER,
      },
      breadcrumbs([{ name: 'Connect your AI agent', path: '/agents' }]),
    ],
  };
}
