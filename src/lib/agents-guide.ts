/**
 * What the guide to connecting an AI agent shows, both as the page
 * (/agents) and as its Markdown twin (/agents.md): the server's address,
 * the apps it has steps for, what to ask, the tools in short, the
 * permissions and each app's setup. Facts come from the app's
 * docs/AGENTS.md and docs/help/ai-agents.md; keep them in step.
 */
import { buildMcpInstallLinks, type McpInstallLinks } from '@buildbase/sdk/mcp';
import { mcpUrl } from '@/lib/agent-discovery';
import { appUrl } from '@/lib/site';

/** Levuche's MCP server: the app's address plus /mcp (docs/AGENTS.md in the app). */
export const MCP_URL = mcpUrl(appUrl);

/** The apps the guide has steps for. */
export const AGENT_APPS = [
  'Claude',
  'ChatGPT',
  'Claude Code',
  'Cursor',
  'VS Code',
];

/** What a creator might ask an agent, in their words. */
export const ASK_EXAMPLES = [
  'Make me a page for my cooking classes, with my Instagram and a booking section.',
  'Add a questions and answers section with these five questions.',
  'Change my links to show as a grid of two, and put my newsletter first.',
  'Take this picture from my website and put it at the top.',
];

/**
 * The main tools only, in the words the creator uses. The full list is
 * /agents/tools, so the guide says these aren't all (website#296).
 */
export const GUIDE_TOOLS: { name: string; does: string; permission: string }[] =
  [
    {
      name: 'list_sites',
      does: 'Lists your pages, with their address and whether they’re live.',
      permission: 'Read',
    },
    {
      name: 'get_page',
      does: 'Reads one page of your draft: its sections, in order, with their settings.',
      permission: 'Read',
    },
    {
      name: 'search',
      does: 'Finds the pages and sections of your drafts that hold some words.',
      permission: 'Read',
    },
    {
      name: 'fetch',
      does: 'Reads one page or section that search found, as plain text.',
      permission: 'Read',
    },
    {
      name: 'get_selling_status',
      does: 'Tells where selling stands on a page and what still holds it back. It changes nothing.',
      permission: 'Read',
    },
    {
      name: 'list_sections',
      does: 'Lists the kinds of section a page can hold.',
      permission: 'Read',
    },
    {
      name: 'get_section_schema',
      does: 'Gives one kind of section’s settings, as JSON Schema.',
      permission: 'Read',
    },
    {
      name: 'add_section',
      does: 'Adds a section to your draft, at the end or in a place you choose.',
      permission: 'Edit',
    },
    {
      name: 'update_section',
      does: 'Changes some settings of a section.',
      permission: 'Edit',
    },
    {
      name: 'remove_section',
      does: 'Takes a section out of your draft.',
      permission: 'Edit',
    },
    {
      name: 'reorder_sections',
      does: 'Puts a page’s sections in a new order.',
      permission: 'Edit',
    },
    {
      name: 'upload_picture',
      does: 'Brings in a picture from a public web address, kept with your page’s own pictures.',
      permission: 'Edit',
    },
    {
      name: 'publish_site',
      does: 'Checks what still needs a fix and gives you the link to publish. It never publishes.',
      permission: 'Edit',
    },
    {
      name: 'publish_draft',
      does: 'Publishes your draft. It asks you first, unless you allow it without asking.',
      permission: 'Your live page',
    },
    {
      name: 'delete_site',
      does: 'Deletes a page, which you can bring back for 30 days. It asks you first, unless you allow it.',
      permission: 'Deleting',
    },
    {
      name: 'buy_site',
      does: 'Asks you to buy a page. It always waits for you, and you pay yourself.',
      permission: 'Buying',
    },
    {
      name: 'buy_section_pack',
      does: 'Asks you to buy a section pack for a page, so its sections can go live. It always waits for you, and you pay yourself.',
      permission: 'Buying',
    },
  ];

/**
 * The seven permissions the server's sign-in can grant, one short line
 * each. A first sign-in asks for the first two; the others are asked for
 * the first time a tool needs one (the app's src/lib/agent/stack.ts).
 */
export const AGENT_PERMISSIONS: { scope: string; means: string }[] = [
  { scope: 'sites:read', means: 'Read your pages, drafts and settings.' },
  {
    scope: 'sites:edit',
    means: 'Change your drafts. Nothing goes live until you publish.',
  },
  {
    scope: 'sites:live',
    means:
      'Publish, go back to an earlier version, take a page offline or hide it from search, make short links and publish policies.',
  },
  {
    scope: 'sites:manage',
    means:
      'Make a page, change its address or preview link, and ask for a paused page to be looked at again.',
  },
  {
    scope: 'sites:delete',
    means: 'Delete a page, which comes back for 30 days, or bring one back.',
  },
  {
    scope: 'sites:team',
    means: 'See and change who works on a page. Admins only.',
  },
  {
    scope: 'sites:billing',
    means:
      'Ask you to buy a page or a section pack for a page. It always waits for you to pay.',
  },
];

/** The setup for the apps configured with a command or a file. */
export const APP_SETUP = {
  claudeCode: `claude mcp add --transport http levuche ${MCP_URL}`,
  cursor: JSON.stringify(
    { mcpServers: { levuche: { url: MCP_URL } } },
    null,
    2
  ),
  vscode: JSON.stringify(
    { servers: { levuche: { type: 'http', url: MCP_URL } } },
    null,
    2
  ),
};

/**
 * One-click installs for Cursor and VS Code, among others: null when the
 * app's address isn't one an app would install (plain http other than
 * localhost), and the guide then shows only the setup above.
 */
export function mcpInstallLinks(): McpInstallLinks | null {
  try {
    return buildMcpInstallLinks({ name: 'levuche', url: MCP_URL });
  } catch {
    return null;
  }
}
