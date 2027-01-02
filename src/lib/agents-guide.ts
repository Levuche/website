/**
 * What the guide to connecting an AI agent shows, both as the page
 * (/agents) and as its Markdown twin (/agents.md): the server's address,
 * the apps it has steps for, what to ask, what an agent can do in short and
 * each app's setup. Facts come from the app's
 * docs/AGENTS.md and docs/help/ai-agents.md; keep them in step.
 */
import { buildMcpInstallLinks, type McpInstallLinks } from '@buildbase/sdk/mcp';
import { mcpUrl } from '@/lib/agent-discovery';
import { appUrl } from '@/lib/site';

/** Levuche's MCP server: the app's address plus /mcp (docs/AGENTS.md in the app). */
export const MCP_URL = mcpUrl(appUrl);

/**
 * Levuche's listing on Glama, a directory of MCP servers. Keep a plain link
 * to it on /agents (no nofollow): punkpeye/awesome-remote-mcp-servers only
 * lists a server whose own site links back to its Glama listing.
 */
export const GLAMA_URL =
  'https://glama.ai/mcp/connectors/com.levuche.app/levuche';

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
 * What an agent can do, for creators. Every tool, and what a developer
 * needs, is on /agents/tools, read from the app.
 */
export const CAN_DO = [
  'Build a page from a few lines about you: add sections, fill them in and put them in order.',
  'Change what’s there: words, links, colours, fonts and layout.',
  'Bring in a picture from a web address you give it.',
  'Find something on your pages, and tell you how your visits and links are doing.',
  'Check your page before you publish, and tell you what still needs a fix.',
  'Publish, make a short link, take a page offline or make a new page, once you say yes in Levuche.',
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
