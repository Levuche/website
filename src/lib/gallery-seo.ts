import {
  GALLERY,
  GALLERY_GROUPS,
  galleryEntry,
  galleryInfo,
  sectionTitle,
} from './gallery';
import { goalTitle, guideFor } from './gallery-guide';
import { fitSentences } from './seo-fit';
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

export { fitSentences, trimDescription } from './seo-fit';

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
    heading: sectionTitle(entry),
    title: `${sectionTitle(entry)} section for your link in bio`,
    description: fitSentences(
      [`${summary}.`, goodFor, 'Add it to your Levuche page.'].filter(Boolean)
    ),
    keywords: [
      sectionTitle(entry),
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

/** The gallery's title and heading, with the words people search. */
export const GALLERY_TITLE = 'Link in bio sections for your page';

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
        name: GALLERY_TITLE,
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
            name: sectionTitle(entry),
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
        name: `${meta.heading} section`,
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
          name: GALLERY_TITLE,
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
        { name: meta.heading, path: `/components/${id}` },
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
        headline: 'Build your page by chatting with Claude or ChatGPT',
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
          documentation: absoluteUrl('/agents/tools'),
        },
        publisher: PUBLISHER,
      },
      breadcrumbs([{ name: 'AI agents', path: '/agents' }]),
    ],
  };
}
