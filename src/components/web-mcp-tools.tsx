'use client';

import type { WebMcpTool } from '@buildbase/sdk';
import { WebMcpTools } from '@buildbase/sdk/react';
import { appUrl, siteUrl } from '@/lib/site';

/**
 * The pages an in-page agent can read as Markdown, with their twins
 * (MARKDOWN_PAGES in src/lib/agent-discovery.ts; kept here as a plain list
 * so the browser bundle doesn't pull in the SDK's server builders).
 */
const MARKDOWN_TWINS: Record<string, string> = {
  '/': '/index.md',
  '/pricing': '/pricing.md',
  '/agents': '/agents.md',
  '/agents/tools': '/agents/tools.md',
};

/** Pages an in-page agent can open. */
const PAGES = ['/', '/pricing', '/agents', '/agents/tools', '/blog', '/docs'];

/**
 * The WebMCP tools levuche.com offers an AI agent working in the visitor's
 * browser: where Levuche's MCP server is, a page as Markdown, and opening
 * a page. None of them changes anything; creating or editing a page is the
 * MCP server's, after the creator signs in.
 */
const TOOLS: WebMcpTool[] = [
  {
    name: 'get_levuche_mcp_server',
    description:
      "Where Levuche's MCP server is and how an agent connects to it to build and edit a creator's page.",
    inputSchema: { type: 'object', properties: {} },
    annotations: { title: 'Levuche MCP server', readOnlyHint: true },
    execute: () => ({
      endpoint: `${appUrl}/mcp`,
      transport: 'streamable-http',
      serverCard: `${appUrl}/mcp/server-card`,
      signIn: `${appUrl}/auth.md`,
      tools: `${siteUrl}/agents/tools`,
      setupGuide: `${siteUrl}/agents`,
    }),
  },
  {
    name: 'read_levuche_page',
    description:
      'Read one of the main levuche.com pages (home, pricing, the AI agent guide or the tool list) as Markdown.',
    inputSchema: {
      type: 'object',
      properties: {
        page: {
          type: 'string',
          enum: Object.keys(MARKDOWN_TWINS),
          description: 'The page to read, by its path.',
        },
      },
      required: ['page'],
    },
    annotations: { title: 'Read a page', readOnlyHint: true },
    execute: async ({ page }: { page?: string }) => {
      const twin = page ? MARKDOWN_TWINS[page] : undefined;
      if (!twin)
        return { error: 'Unknown page.', pages: Object.keys(MARKDOWN_TWINS) };
      const response = await fetch(twin, {
        headers: { Accept: 'text/markdown' },
      });
      return response.ok
        ? await response.text()
        : { error: `${twin} answered ${response.status}.` };
    },
  },
  {
    name: 'open_levuche_page',
    description: 'Open a levuche.com page in this tab.',
    inputSchema: {
      type: 'object',
      properties: {
        page: {
          type: 'string',
          enum: PAGES,
          description: 'The page to open, by its path.',
        },
      },
      required: ['page'],
    },
    annotations: { title: 'Open a page', readOnlyHint: true },
    execute: ({ page }: { page?: string }) => {
      if (!page || !PAGES.includes(page))
        return { error: 'Unknown page.', pages: PAGES };
      window.location.assign(page);
      return { opened: page };
    },
  },
];

/**
 * Registers the tools with the browser on every page (WebMCP,
 * `document.modelContext.registerTool`), so an agent in the visitor's
 * browser, and readiness checkers, find them. Does nothing in a browser
 * without WebMCP.
 */
export function LevucheWebMcpTools() {
  return <WebMcpTools tools={TOOLS} />;
}
