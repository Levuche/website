/**
 * Tests for src/lib/agent-discovery.ts: robots.txt, the Link header, the
 * two catalogs under /.well-known, auth.md, the Personal Agent Protocol
 * manifest and the Markdown twins' rewrites. Run
 * with `npm run test:unit` (Node 22 reads the TypeScript file as it is).
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import {
  AI_BOT_USER_AGENTS,
  platformAuthorizationServerMetadata,
} from '@buildbase/sdk';
import {
  AGENT_SKILL_NAME,
  AGENT_SKILL_PATH,
  CONTENT_SIGNALS,
  MCP_SERVER,
  MARKDOWN_ACCEPT,
  MARKDOWN_PAGES,
  agentSkillMd,
  agentSkillsIndex,
  aiCatalog,
  apiCatalog,
  authMd,
  discoveryLinkHeader,
  mcpServerCard,
  personalAgentManifest,
  robotsText,
  signInMetadata,
} from '../src/lib/agent-discovery.ts';

const siteUrl = 'https://levuche.com';
const appUrl = 'https://app.levuche.com';
/** Made-up Buildbase settings: no real org id belongs in a test. */
const signIn = {
  serverUrl: 'https://api.console.buildbase.app',
  orgId: '0123456789abcdef01234567',
};

describe('robots.txt', () => {
  const production = robotsText({ siteUrl, indexable: true });
  const preview = robotsText({
    siteUrl: 'https://dev.levuche.com',
    indexable: false,
  });

  test('levuche.com lets every crawler in, but not /share/', () => {
    assert.match(production, /^User-agent: \*$/m);
    assert.equal(production.match(/^Allow: \/$/gm)?.length, 2);
    assert.equal(production.match(/^Disallow: \/share\/$/gm)?.length, 2);
    assert.doesNotMatch(production, /^Disallow: \/$/m);
  });

  test('levuche.com keeps crawlers off the address of a buyer’s order', () => {
    assert.equal(production.match(/^Disallow: \/order$/gm)?.length, 2);
  });

  test('levuche.com names the known AI crawlers, with the same rules', () => {
    const agents = production.match(/^User-agent: .+$/gm) ?? [];
    assert.equal(agents.length, 1 + AI_BOT_USER_AGENTS.length);
    for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot']) {
      assert.match(production, new RegExp(`^User-agent: ${bot}$`, 'm'), bot);
    }
  });

  test('levuche.com says search and AI answers yes, AI training no', () => {
    assert.match(
      production,
      /^User-agent: \*\nContent-Signal: search=yes, ai-input=yes, ai-train=no$/m
    );
    assert.equal(CONTENT_SIGNALS.aiTrain, false);
  });

  test('levuche.com names its sitemap, llms.txt and llms-full.txt', () => {
    assert.match(
      production,
      /^Sitemap: https:\/\/levuche\.com\/sitemap\.xml$/m
    );
    assert.match(production, /^# https:\/\/levuche\.com\/llms\.txt$/m);
    assert.match(production, /^# https:\/\/levuche\.com\/llms-full\.txt$/m);
  });

  test('the dev site and previews shut every crawler out', () => {
    assert.match(preview, /^User-agent: \*\nDisallow: \/$/m);
    assert.doesNotMatch(preview, /^Allow:/m);
    assert.doesNotMatch(preview, /^Sitemap:/im);
    assert.doesNotMatch(preview, /^Content-Signal:/m);
  });
});

describe('the Link header', () => {
  test('names llms.txt, the sitemap, the API catalog and the server card', () => {
    const header = discoveryLinkHeader({ appUrl, indexable: true });
    assert.match(
      header,
      /<\/llms\.txt>; rel="service-doc"; type="text\/plain"/
    );
    assert.match(
      header,
      /<\/llms-full\.txt>; rel="llms-full-txt"; type="text\/plain"/
    );
    assert.match(header, /<\/sitemap\.xml>; rel="sitemap"/);
    assert.match(
      header,
      /<\/\.well-known\/api-catalog>; rel="api-catalog"; type="application\/linkset\+json"/
    );
    assert.match(
      header,
      /<https:\/\/app\.levuche\.com\/mcp\/server-card>; rel="mcp-server"/
    );
  });

  test('names how an agent signs in: auth.md and the app’s metadata', () => {
    const header = discoveryLinkHeader({ appUrl, indexable: true });
    assert.match(
      header,
      /<\/auth\.md>; rel="describedby"; type="text\/markdown"/
    );
    // The app's own address: levuche.com serves no such metadata.
    assert.match(
      header,
      /<https:\/\/app\.levuche\.com\/\.well-known\/oauth-protected-resource\/mcp>; rel="oauth-protected-resource"/
    );
  });

  test('leaves out the sitemap where there is none', () => {
    const header = discoveryLinkHeader({ appUrl, indexable: false });
    assert.doesNotMatch(header, /sitemap/);
    assert.match(header, /rel="api-catalog"/);
  });
});

describe('/.well-known/api-catalog', () => {
  const { linkset } = apiCatalog({ siteUrl, appUrl });

  test('lists the app’s MCP server, with its card and sign-in metadata', () => {
    assert.equal(linkset.length, 1);
    const [api] = linkset;
    assert.equal(api.anchor, 'https://app.levuche.com/mcp');
    assert.ok(
      api['service-desc'].some(
        (link) => link.href === 'https://app.levuche.com/mcp/server-card'
      )
    );
    assert.deepEqual(
      api['service-meta'].map((link) => link.href),
      ['https://app.levuche.com/.well-known/oauth-protected-resource/mcp']
    );
  });

  test('points to the guides on this site', () => {
    const docs = new Set(linkset[0]['service-doc'].map((link) => link.href));
    assert.ok(docs.has('https://levuche.com/agents'));
    assert.ok(docs.has('https://levuche.com/agents/tools'));
  });
});

describe('/.well-known/ai-catalog.json', () => {
  const queries = ['Make me a page', 'Add a section'];
  const catalog = aiCatalog({ siteUrl, appUrl, queries });

  test('names levuche.com and the app’s MCP server by its card', () => {
    assert.equal(catalog.specVersion, '1.0');
    assert.equal(catalog.host.identifier, 'levuche.com');
    assert.equal(catalog.entries.length, 1);
    const [entry] = catalog.entries;
    assert.equal(entry.identifier, 'urn:air:app.levuche.com:mcp:levuche');
    assert.equal(entry.displayName, 'Levuche');
    assert.equal(entry.url, 'https://app.levuche.com/mcp/server-card');
    assert.deepEqual(entry.representativeQueries, queries);
  });
});

/** Buildbase's metadata, with the ways to register the console has on. */
const buildbaseMetadata = (switches, environment) =>
  platformAuthorizationServerMetadata(
    `https://api.console.buildbase.app/org/0123456789abcdef01234567${environment ? `-${environment}` : ''}`,
    switches
  );
const NOW_ON = {
  dynamicClientRegistration: true,
  clientIdMetadataDocuments: true,
};

describe('/auth.md', () => {
  const metadata = buildbaseMetadata(NOW_ON);
  const text = authMd({ siteUrl, appUrl, signIn, metadata });

  test('its first heading names the file, as auth.md readers expect', () => {
    assert.match(text, /^# Levuche auth\.md\n/);
  });

  test('sends agents to the app’s MCP server and its metadata', () => {
    assert.ok(text.includes('https://app.levuche.com/mcp (Streamable HTTP)'));
    assert.ok(
      text.includes(
        'https://app.levuche.com/.well-known/oauth-protected-resource/mcp'
      )
    );
    assert.ok(
      text.includes(
        'https://api.console.buildbase.app/.well-known/oauth-authorization-server/org/0123456789abcdef01234567'
      )
    );
  });

  // isitagentready.com passes an auth.md that stands on its own when it
  // names where to register and the credential an agent then holds.
  test('names where to register and the credential', () => {
    assert.match(
      text,
      /`POST https:\/\/api\.console\.buildbase\.app\/api\/v1\/auth\/oauth2\/register\?org=0123456789abcdef01234567`/
    );
    assert.match(text, /A Client ID Metadata Document/);
    assert.match(text, /access token/);
  });

  test('the dev site names the development environment', () => {
    const dev = authMd({
      siteUrl: 'https://dev.levuche.com',
      appUrl: 'https://app-dev.levuche.com',
      signIn: { ...signIn, environment: 'abcdefgh' },
      metadata: buildbaseMetadata(NOW_ON, 'abcdefgh'),
    });
    assert.match(dev, /register\?org=0123456789abcdef01234567-abcdefgh`/);
    assert.match(dev, /https:\/\/app-dev\.levuche\.com\/mcp/);
    assert.doesNotMatch(dev, /https:\/\/app\.levuche\.com/);
  });

  test('follows the switches in the Buildbase console', () => {
    const withSwitches = (switches) =>
      authMd({
        siteUrl,
        appUrl,
        signIn,
        metadata: buildbaseMetadata(switches),
      });
    assert.doesNotMatch(text, /Only the person's email address/);
    assert.match(
      withSwitches({ ...NOW_ON, agentRegistration: true }),
      /Only the person's email address[\s\S]*\/oauth2\/agent\/identity\?org=/
    );
    const off = withSwitches({});
    assert.doesNotMatch(off, /register\?org=|Metadata Document\./);
    assert.match(
      off,
      /Register as the authorization server metadata describes/
    );
  });

  test('says what a guest needs first, and offers no anonymous sign-in', () => {
    assert.match(text, /\*\*Continue as guest\*\*/);
    assert.match(text, /\*\*Save my page\*\*/);
    assert.doesNotMatch(text, /anonymous|identity_types_supported/i);
  });

  test('a build with no Buildbase settings names no made-up address', () => {
    const bare = authMd({
      siteUrl,
      appUrl,
      signIn: { ...signIn, orgId: '' },
      metadata: null,
    });
    assert.doesNotMatch(bare, /\/org\/|register\?org=|undefined|null/);
    assert.match(
      bare,
      /https:\/\/app\.levuche\.com\/\.well-known\/oauth-authorization-server/
    );
  });
});

describe('Buildbase’s sign-in metadata', () => {
  const answer =
    (body, status = 200) =>
    async () =>
      new Response(JSON.stringify(body), { status });

  test('is read from the org’s own address', async () => {
    const asked = [];
    const metadata = buildbaseMetadata(NOW_ON);
    const read = await signInMetadata(signIn, async (url) => {
      asked.push(url);
      return Response.json(metadata);
    });
    assert.deepEqual(read, metadata);
    assert.deepEqual(asked, [
      'https://api.console.buildbase.app/.well-known/oauth-authorization-server/org/0123456789abcdef01234567',
    ]);
  });

  test('is null when Buildbase is down, refuses or answers for another org', async () => {
    const down = async () => {
      throw new Error('down');
    };
    assert.equal(await signInMetadata(signIn, down), null);
    assert.equal(await signInMetadata(signIn, answer({}, 503)), null);
    assert.equal(await signInMetadata(signIn, answer(null)), null);
    assert.equal(
      await signInMetadata(signIn, answer(buildbaseMetadata({}, 'abcdefgh'))),
      null
    );
  });

  test('asks nothing on a build with no org id', async () => {
    const never = async () => assert.fail('asked');
    assert.equal(await signInMetadata({ ...signIn, orgId: '' }, never), null);
  });
});

describe('/.well-known/poppy.json', () => {
  test('says who runs the site, for signed-out browsing only', () => {
    assert.deepEqual(personalAgentManifest({ siteUrl, signIn }), {
      protocol_version: '1.0',
      organization: { name: 'Levuche', domain: 'levuche.com' },
      web: {},
    });
  });

  test('its domain is the host that serves it', () => {
    const { organization } = personalAgentManifest({
      siteUrl: 'https://dev.levuche.com',
      signIn: { ...signIn, orgId: '' },
    });
    assert.equal(organization.domain, 'dev.levuche.com');
  });
});

describe('Markdown twins', () => {
  test('the four pages and their twins', () => {
    assert.deepEqual(MARKDOWN_PAGES, [
      { page: '/', twin: '/index.md' },
      { page: '/pricing', twin: '/pricing.md' },
      { page: '/agents', twin: '/agents.md' },
      { page: '/agents/tools', twin: '/agents/tools.md' },
    ]);
  });

  // Next.js matches a `has` value against the whole header.
  const wants = (accept) => new RegExp(`^${MARKDOWN_ACCEPT}$`).test(accept);

  test('an agent asking for Markdown gets it', () => {
    assert.ok(wants('text/markdown'));
    assert.ok(wants('text/markdown, text/html;q=0.9'));
    assert.ok(wants('text/x-markdown'));
  });

  test('browsers keep getting HTML', () => {
    assert.ok(
      !wants(
        'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8'
      )
    );
    assert.ok(!wants('*/*'));
  });
});

describe('the server card and the Agent Skill', () => {
  test('the server card names the app’s MCP server', () => {
    const card = mcpServerCard({ siteUrl, appUrl });
    assert.equal(card.serverInfo.name, 'levuche');
    assert.equal(card.serverInfo.version, MCP_SERVER.version);
    assert.equal(card.transport.endpoint, `${appUrl}/mcp`);
  });

  test('the server card has the name and icon directories show', () => {
    const card = mcpServerCard({ siteUrl, appUrl });
    assert.equal(card.title, 'Levuche');
    assert.deepEqual(card.icons, [
      {
        src: `${siteUrl}${MCP_SERVER.iconPath}`,
        mimeType: 'image/png',
        sizes: ['512x512'],
      },
    ]);
    // The app's MCP Registry entry points at this file on levuche.com.
    const png = readFileSync(
      new URL(`../public${MCP_SERVER.iconPath}`, import.meta.url)
    );
    assert.equal(png.toString('latin1', 1, 4), 'PNG');
    assert.equal(png.readUInt32BE(16), 512);
    assert.equal(png.readUInt32BE(20), 512);
  });

  test('the skills index lists the skill with the digest of its SKILL.md', async () => {
    const index = await agentSkillsIndex({ siteUrl, appUrl });
    assert.equal(
      index.$schema,
      'https://schemas.agentskills.io/discovery/0.2.0/schema.json'
    );
    assert.equal(index.skills.length, 1);
    const [skill] = index.skills;
    assert.equal(skill.name, AGENT_SKILL_NAME);
    assert.match(skill.name, /^[a-z0-9-]+$/);
    assert.equal(skill.type, 'skill-md');
    assert.equal(skill.url, `${siteUrl}${AGENT_SKILL_PATH}`);
    const md = agentSkillMd({ siteUrl, appUrl });
    const hex = createHash('sha256').update(md).digest('hex');
    assert.equal(skill.digest, `sha256:${hex}`);
    assert.match(md, new RegExp(`^---\\nname: ${AGENT_SKILL_NAME}\\n`));
  });
});
