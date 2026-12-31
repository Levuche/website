import { breadcrumbs, PUBLISHER } from '../gallery-seo';
import { sceneWords } from '../home/scene';
import { absoluteUrl, site } from '../site';
import { TOOLS, type ToolPage } from './pages';
import { toolPath, TOOLS_PATH } from './paths';

/*
 * What search engines and link previews read about the free tools: each
 * page's share picture, and the structured data (schema.org JSON-LD) for
 * /tools and each tool. Built from the tools' own pages, so a new tool gets
 * all of it once its picture is made (scripts/share-images/tools.mjs).
 */

/** In Google. The heading on the page stays TOOLS_HEADING. */
export const TOOLS_TITLE = 'Free tools for creators and small sellers';
export const TOOLS_HEADING = 'Free tools for people who sell from one link';
export const TOOLS_DESCRIPTION =
  'Price calculators, a price list maker, a media kit maker, a WhatsApp link maker and fee calculators. Free, no account, and any answer can become a page.';

export const TOOLS_IMAGE = '/og/tools.png';
export const toolImage = ({ slug }: Pick<ToolPage, 'slug'>) =>
  `/og/tools/${slug}.png`;

/** What a tool's share picture shows. */
export const toolImageAlt = ({ name, art }: ToolPage) =>
  `${name}, free from ${site.name}. ${sceneWords(art.things)}.`;

const picture = (path: string) => ({
  '@type': 'ImageObject',
  url: absoluteUrl(path),
  width: 1200,
  height: 630,
});

/** /tools: a collection page that lists every tool in order. */
export function toolsJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': absoluteUrl(TOOLS_PATH),
        url: absoluteUrl(TOOLS_PATH),
        name: TOOLS_TITLE,
        description: TOOLS_DESCRIPTION,
        image: picture(TOOLS_IMAGE),
        inLanguage: 'en',
        isPartOf: {
          '@type': 'WebSite',
          name: site.name,
          url: absoluteUrl('/'),
        },
        publisher: PUBLISHER,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: TOOLS.length,
          itemListElement: TOOLS.map((tool, at) => ({
            '@type': 'ListItem',
            position: at + 1,
            name: tool.name,
            url: absoluteUrl(toolPath(tool.slug)),
          })),
        },
      },
      breadcrumbs([{ name: 'Free tools', path: TOOLS_PATH }]),
    ],
  };
}

/** One tool: an app that costs nothing, and where it is on the site. */
export function toolJsonLd(tool: ToolPage) {
  const url = absoluteUrl(toolPath(tool.slug));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': url,
        url,
        name: tool.name,
        description: tool.description,
        image: picture(toolImage(tool)),
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        inLanguage: 'en',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        isPartOf: { '@id': absoluteUrl(TOOLS_PATH) },
        publisher: PUBLISHER,
      },
      breadcrumbs([
        { name: 'Free tools', path: TOOLS_PATH },
        { name: tool.name, path: toolPath(tool.slug) },
      ]),
    ],
  };
}

/** Each tool as a Markdown list, for AI agents. */
export const toolLines = () =>
  TOOLS.map(
    ({ name, slug, description }) =>
      `- [${name}](${absoluteUrl(toolPath(slug))}): ${description}`
  ).join('\n');

/** The free tools' part of /llms.txt. */
export const toolsLlms = () =>
  [
    '## Free tools',
    '',
    `- [All the free tools](${absoluteUrl(TOOLS_PATH)}): ${TOOLS_DESCRIPTION}`,
    toolLines(),
    '',
  ].join('\n');
