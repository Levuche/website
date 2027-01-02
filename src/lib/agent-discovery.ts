/**
 * What levuche.com tells crawlers and AI agents about itself (#173): the
 * robots.txt rules with their Content Signals, the Link header every page
 * sends, the two catalogs under /.well-known that point at the app's MCP
 * server, how an agent signs in (auth.md), the Personal Agent Protocol
 * manifest, and which pages answer `Accept: text/markdown` with a Markdown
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
  authMdRegistrationSteps,
  authorizationServerMetadataUrl,
  buildPersonalAgentManifest,
  environmentId,
  formatLinkHeader,
  markdownTwinPath,
  mcpServerCardJson,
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

/**
 * The MCP server's sign-in metadata (RFC 9728), which the app serves. Only
 * the app may: the metadata at a host's own address names that host's API,
 * and levuche.com has none that takes an agent's token.
 */
export const protectedResourceUrl = (appUrl: string) =>
  `${appUrl}/.well-known/oauth-protected-resource/mcp`;

/** The server card the app serves next to its MCP server. */
export const mcpServerCardUrl = (appUrl: string) =>
  `${mcpUrl(appUrl)}/server-card`;

/**
 * robots.txt. On levuche.com: every crawler may read everything but
 * /share/ (only the frames share pictures are taken from) and /order (a
 * buyer's own order, src/lib/order-door.ts), with the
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
  const rules = { allow: ['/'], disallow: ['/share/', '/order'] };
  return robotsTxt({
    siteUrl,
    comment: [
      'Levuche. A guide to this site for AI agents, and every blog post and help doc in full:',
      `${siteUrl}/llms.txt`,
      `${siteUrl}/llms-full.txt`,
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
 * on the dev site and previews, which have none), llms-full.txt, the API
 * catalog, the app's MCP server card and its sign-in metadata, and auth.md.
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
      llmsFullTxt: true,
      apiCatalog: true,
    }),
    {
      href: mcpServerCardUrl(appUrl),
      rel: 'mcp-server',
      type: SERVER_CARD_TYPE,
    },
    {
      href: protectedResourceUrl(appUrl),
      rel: 'oauth-protected-resource',
      type: 'application/json',
    },
    { href: '/auth.md', rel: 'describedby', type: 'text/markdown' },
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
        href: protectedResourceUrl(appUrl),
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
          title: 'What AI assistants can do',
        },
        {
          href: `${siteUrl}/agents/tools.md`,
          type: 'text/markdown',
          title: 'What AI assistants can do',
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

/**
 * The app's MCP server as it names itself (the app's MCP_SERVER in
 * src/lib/agent/catalog.ts): this site's copy of the server card says the
 * same. Change both together. The icon is this site's own file, and the
 * app's MCP Registry entry points at it on levuche.com: keep it in public/.
 */
export const MCP_SERVER = {
  name: 'levuche',
  title: 'Levuche',
  version: '0.1.1',
  description:
    'Build and edit your Levuche creator page. Changes stay in your draft until you press Publish.',
  iconPath: '/levuche-icon-512.png',
} as const;

/** Where checkers and agents look for a site's MCP server card (SEP-1649). */
export const MCP_SERVER_CARD_PATH = '/.well-known/mcp/server-card.json';

/**
 * /.well-known/mcp/server-card.json: a copy of the app's server card.
 * Readiness checkers look for the card on the site they scan, not where
 * the Link header points, so levuche.com serves one too. The endpoint is
 * still the app's, where the server answers.
 */
export function mcpServerCard({
  siteUrl,
  appUrl,
}: {
  siteUrl: string;
  appUrl: string;
}) {
  return mcpServerCardJson({
    name: MCP_SERVER.name,
    version: MCP_SERVER.version,
    title: MCP_SERVER.title,
    description: MCP_SERVER.description,
    endpoint: mcpUrl(appUrl),
    capabilities: { tools: true, prompts: true },
    documentationUrl: `${siteUrl}/agents`,
    websiteUrl: siteUrl,
    icons: [
      {
        src: `${siteUrl}${MCP_SERVER.iconPath}`,
        mimeType: 'image/png',
        sizes: ['512x512'],
      },
    ],
  });
}

/** The site's one Agent Skill: connecting an agent to Levuche. */
export const AGENT_SKILL_NAME = 'levuche-connect';

/** Where the skill's SKILL.md is served. */
export const AGENT_SKILL_PATH = `/.well-known/agent-skills/${AGENT_SKILL_NAME}/SKILL.md`;

/** The Agent Skills Discovery schema the index follows (RFC v0.2.0). */
const AGENT_SKILLS_SCHEMA =
  'https://schemas.agentskills.io/discovery/0.2.0/schema.json';

const AGENT_SKILL_DESCRIPTION =
  "Connect an AI agent to a creator's Levuche page through the Levuche MCP server, and know what it may change.";

/** The skill's SKILL.md. */
export function agentSkillMd({
  siteUrl,
  appUrl,
}: {
  siteUrl: string;
  appUrl: string;
}): string {
  return [
    '---',
    `name: ${AGENT_SKILL_NAME}`,
    `description: ${AGENT_SKILL_DESCRIPTION}`,
    '---',
    '',
    '# Connecting an agent to Levuche',
    '',
    `Levuche's MCP server is at ${mcpUrl(appUrl)} (Streamable HTTP). Its server card is at ${mcpServerCardUrl(appUrl)}.`,
    '',
    `1. Connect to ${mcpUrl(appUrl)}. The server asks the creator to sign in to Levuche and allow your agent; how that works is at ${appUrl}/auth.md.`,
    `2. Every tool, with its arguments, is listed at ${appUrl}/api/agent/tools and explained at ${siteUrl}/agents/tools.`,
    "3. Changes go to the creator's draft. Nothing goes live until the creator publishes it in Levuche, unless they chose to allow it.",
    '',
    `The setup guide for each AI app is at ${siteUrl}/agents. Never ask the creator for passwords or payment details: buying always happens on their own checkout page.`,
    '',
  ].join('\n');
}

/** Where Buildbase signs people in: public settings, as in buildbase-config. */
interface SignInServer {
  serverUrl: string;
  /** Empty on a build with no Buildbase settings. */
  orgId: string;
  environment?: string;
}

/** Buildbase's address for this org's sign-in, or null with no org id. */
const signInIssuer = ({ serverUrl, orgId, environment }: SignInServer) =>
  orgId
    ? `${serverUrl.replace(/\/+$/, '')}/org/${environmentId(orgId, environment)}`
    : null;

/**
 * Buildbase's own sign-in metadata (RFC 8414), read live. It says which ways
 * of registering an agent are switched on in the console (Authentication >
 * Agent readiness), so no copy of those switches is kept here. Null with no
 * org id, and when Buildbase doesn't answer in time or answers for another
 * org.
 */
export async function signInMetadata(
  signIn: SignInServer,
  get: typeof fetch = fetch
): Promise<Record<string, unknown> | null> {
  const issuer = signInIssuer(signIn);
  const url = issuer && authorizationServerMetadataUrl(issuer);
  if (!url) return null;
  try {
    const response = await get(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4000),
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const metadata = (await response.json()) as Record<string, unknown> | null;
    return metadata?.issuer === issuer ? metadata : null;
  } catch {
    return null;
  }
}

/**
 * /auth.md: how an agent signs in to work on a creator's page. Agents look
 * for it on the site they were given, so levuche.com has one, though the
 * sign-in itself is the app's. The registration steps are Buildbase's own
 * (`authMdRegistrationSteps`), from its live metadata; without that they
 * are left to the metadata's address. Its first heading names the file, as readers of auth.md expect.
 */
export function authMd({
  siteUrl,
  appUrl,
  signIn,
  metadata,
}: {
  siteUrl: string;
  appUrl: string;
  signIn: SignInServer;
  /** What signInMetadata() read. */
  metadata: Record<string, unknown> | null;
}): string {
  const issuer = signInIssuer(signIn);
  const steps = metadata ? authMdRegistrationSteps(metadata) : '';
  return [
    '# Levuche auth.md',
    '',
    "How an AI agent signs in to Levuche to work on a creator's page for them.",
    '',
    `The pages on ${siteUrl} are open to read, with no sign-in. Agents sign in only to the Levuche MCP server, which is in the app:`,
    '',
    `- MCP server: ${mcpUrl(appUrl)} (Streamable HTTP)`,
    `- Protected resource metadata (RFC 9728): ${protectedResourceUrl(appUrl)}`,
    issuer
      ? `- Authorization server metadata (RFC 8414): ${authorizationServerMetadataUrl(issuer)}`
      : `- Authorization server metadata (RFC 8414): ${appUrl}/.well-known/oauth-authorization-server`,
    '',
    '## Signing in',
    '',
    `1. Call ${mcpUrl(appUrl)} without a token. It answers 401 and names the protected resource metadata.`,
    '2. Read that metadata: it lists the permissions and names the authorization server, which is Buildbase.',
    `3. Register your agent (below), then start an OAuth 2.1 authorization code flow with PKCE (S256) and \`${mcpUrl(appUrl)}\` as the \`resource\`.`,
    '4. The creator signs in and allows what you ask for. You can never do more than they can.',
    `5. Exchange the code for an access token and send it with every call. It works only for ${mcpUrl(appUrl)} and lasts an hour.`,
    '',
    '## Registering your agent',
    '',
    steps || 'Register as the authorization server metadata describes.',
    '',
    '## Guests',
    '',
    'A person can try Levuche without giving an email: **Continue as guest** on the sign-in page. A guest can make a page and change it, but can’t connect an agent yet, so no token is given for a guest. Ask them to press **Save my page** in Levuche and add their email. They keep the page, and you can connect after that.',
    '',
    'An agent can’t sign in as a guest itself, or without a person: every agent acts for someone who signed in and allowed it.',
    '',
    '## More',
    '',
    `- What each permission allows, and how a creator disconnects an agent: ${appUrl}/auth.md`,
    `- Every tool: ${siteUrl}/agents/tools.md`,
    `- Setup steps for each AI app: ${siteUrl}/agents.md`,
    '',
  ].join('\n');
}

/**
 * /.well-known/poppy.json, the Personal Agent Protocol manifest
 * (personalagentprotocol.org): who runs this site, and that a personal
 * agent may browse it signed out. It offers no sign-in, so the protocol has
 * /.well-known/oauth-protected-resource answer 404 here. Offering it needs
 * Buildbase's metadata to list levuche.com in `protected_resources` first.
 *
 * Buildbase's builder writes it; its draft version number is replaced by
 * 1.0, which reads a website-only manifest the same way.
 */
export function personalAgentManifest({
  siteUrl,
  signIn,
}: {
  siteUrl: string;
  signIn: SignInServer;
}): Record<string, unknown> {
  const built = buildPersonalAgentManifest({
    serverUrl: signIn.serverUrl,
    orgId: signIn.orgId,
    siteUrl,
    site: { name: MCP_SERVER.title },
  });
  if (!built) throw new Error(`No host in the site address: ${siteUrl}`);
  return { ...JSON.parse(built.body), protocol_version: '1.0' };
}

/** The SHA-256 of a text, as an Agent Skills index digest (`sha256:{hex}`). */
export async function sha256Digest(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(text)
  );
  const hex = Array.from(new Uint8Array(bytes), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('');
  return `sha256:${hex}`;
}

/**
 * /.well-known/agent-skills/index.json (Agent Skills Discovery RFC v0.2.0):
 * the one skill, with the digest of the SKILL.md this site serves.
 */
export async function agentSkillsIndex({
  siteUrl,
  appUrl,
}: {
  siteUrl: string;
  appUrl: string;
}) {
  return {
    $schema: AGENT_SKILLS_SCHEMA,
    skills: [
      {
        name: AGENT_SKILL_NAME,
        type: 'skill-md',
        description: AGENT_SKILL_DESCRIPTION,
        url: `${siteUrl}${AGENT_SKILL_PATH}`,
        digest: await sha256Digest(agentSkillMd({ siteUrl, appUrl })),
      },
    ],
  };
}
