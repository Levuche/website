/**
 * What levuche.com tells crawlers and AI agents about itself (#173): the
 * robots.txt rules with their Content Signals, the Link header every page
 * sends, the two catalogs under /.well-known that point at the app's MCP
 * server, and which pages answer `Accept: text/markdown` with a Markdown
 * twin. Built with @buildbase/sdk's discovery builders.
 *
 * Every address is passed in and the SDK's root is the only import, so
 * next.config.ts and the unit tests (scripts/agent-discovery.test.mjs) load
 * this file as it is.
 */
import {
  AI_BOT_USER_AGENTS,
  aiCatalogIdentifier,
  aiCatalogJson,
  apiCatalogJson,
  formatLinkHeader,
  markdownTwinPath,
  robotsTxt,
  siteDiscoveryLinks,
} from '@buildbase/sdk';

/**
 * How crawlers may use levuche.com (contentsignals.org): in search results
 * and in AI answers, yes; to train AI models, no. One place to change it.
 */
export const CONTENT_SIGNALS = {
  search: true,
  aiInput: true,
  aiTrain: false,
} as const;

/** The media type of an MCP server card, as the SDK's AI Catalog names it. */
const SERVER_CARD_TYPE = 'application/mcp-server-card+json';

/** The app's MCP server: the app's address plus /mcp. */
export const mcpUrl = (appUrl: string) => `${appUrl}/mcp`;

/** The server card the app serves next to its MCP server. */
export const mcpServerCardUrl = (appUrl: string) =>
  `${mcpUrl(appUrl)}/server-card`;

/**
 * robots.txt. On levuche.com: every crawler may read everything but
 * /share/ (only the frames share pictures are taken from), with the
 * Content Signals and the sitemap, and the known AI crawlers named in a
 * group of their own with the same rules. On the dev site and previews: nothing,
 * and no sitemap.
 */
export function robotsText({
  siteUrl,
  indexable,
}: {
  siteUrl: string;
  indexable: boolean;
}): string {
  if (!indexable) {
    return robotsTxt({
      siteUrl,
      comment: 'Not for search engines: the dev site or a preview.',
      policies: [{ userAgent: '*', disallow: ['/'] }],
      aiBots: [],
      sitemaps: [],
    });
  }
  const rules = { allow: ['/'], disallow: ['/share/'] };
  return robotsTxt({
    siteUrl,
    comment: [
      'Levuche. A guide to this site for AI agents:',
      `${siteUrl}/llms.txt`,
    ],
    policies: [{ userAgent: '*', ...rules }],
    contentSignals: CONTENT_SIGNALS,
    // The known AI crawlers get a group of their own with the same rules:
    // it changes nothing for them, but readiness checkers (Buildbase's agent
    // doctor) look for a group that names them.
    aiBots: [{ userAgent: [...AI_BOT_USER_AGENTS], ...rules }],
    sitemaps: [`${siteUrl}/sitemap.xml`],
  });
}

/**
 * The Link header (RFC 8288) every page sends: llms.txt, the sitemap (not
 * on the dev site and previews, which have none), the API catalog and the
 * app's MCP server card.
 */
export function discoveryLinkHeader({
  appUrl,
  indexable,
}: {
  appUrl: string;
  indexable: boolean;
}): string {
  return formatLinkHeader([
    ...siteDiscoveryLinks({
      llmsTxt: true,
      sitemap: indexable,
      apiCatalog: true,
    }),
    {
      href: mcpServerCardUrl(appUrl),
      rel: 'mcp-server',
      type: SERVER_CARD_TYPE,
    },
  ]);
}

/**
 * /.well-known/api-catalog (RFC 9727): Levuche's one API for agents, the
 * app's MCP server, with its server card and tool list, its sign-in
 * metadata (RFC 9728) and the guides on this site.
 */
export function apiCatalog({
  siteUrl,
  appUrl,
}: {
  siteUrl: string;
  appUrl: string;
}) {
  return apiCatalogJson([
    {
      anchor: mcpUrl(appUrl),
      title: 'Levuche MCP server',
      serviceDesc: [
        {
          href: mcpServerCardUrl(appUrl),
          type: SERVER_CARD_TYPE,
          title: 'MCP server card',
        },
        {
          href: `${appUrl}/api/agent/tools`,
          type: 'application/json',
          title: 'Every tool, with its arguments',
        },
      ],
      serviceMeta: {
        href: `${appUrl}/.well-known/oauth-protected-resource/mcp`,
        type: 'application/json',
        title: 'OAuth protected resource metadata',
      },
      serviceDoc: [
        {
          href: `${siteUrl}/agents`,
          type: 'text/html',
          title: 'Connect your AI agent',
        },
        {
          href: `${siteUrl}/agents.md`,
          type: 'text/markdown',
          title: 'Connect your AI agent',
        },
        {
          href: `${siteUrl}/agents/tools`,
          type: 'text/html',
          title: 'What AI agents can do',
        },
        {
          href: `${siteUrl}/agents/tools.md`,
          type: 'text/markdown',
          title: 'What AI agents can do',
        },
      ],
    },
  ]);
}

/**
 * /.well-known/ai-catalog.json: the app's MCP server as an AI Catalog
 * entry, by its server card, with what a creator might ask it.
 */
export function aiCatalog({
  siteUrl,
  appUrl,
  queries = [],
}: {
  siteUrl: string;
  appUrl: string;
  queries?: readonly string[];
}) {
  return aiCatalogJson({
    host: {
      displayName: 'Levuche',
      identifier: new URL(siteUrl).hostname,
      documentationUrl: `${siteUrl}/agents`,
    },
    entries: [
      {
        identifier: aiCatalogIdentifier(
          new URL(appUrl).hostname,
          'mcp',
          'levuche'
        ),
        displayName: 'Levuche',
        type: SERVER_CARD_TYPE,
        url: mcpServerCardUrl(appUrl),
        description:
          'Build and edit your Levuche creator page. Changes stay in your draft until you press Publish in Levuche.',
        representativeQueries: [...queries],
      },
    ],
  });
}

/** The media type the catalog at /.well-known/ai-catalog.json is sent as. */
export const AI_CATALOG_CONTENT_TYPE = 'application/ai-catalog+json';

/**
 * The pages with a Markdown twin: a request for one whose Accept header
 * names `text/markdown` is answered with the twin (next.config.ts). Each
 * twin is also at its own address, such as /pricing.md.
 */
export const MARKDOWN_PAGES = ['/', '/pricing', '/agents', '/agents/tools'].map(
  (page) => ({ page, twin: markdownTwinPath(page) as string })
);

/**
 * The Accept values that get a twin, as the regular expression a Next.js
 * `has` condition takes: any that names text/markdown (or text/x-markdown).
 * Browsers never send it, so they keep getting HTML.
 */
export const MARKDOWN_ACCEPT = '.*text/(?:x-)?markdown.*';
