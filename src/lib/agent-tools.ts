/**
 * The tools an AI agent can use at Levuche's MCP server, for
 * /agents/tools. The app publishes them at `${appUrl}/api/agent/tools`
 * (src/lib/agent/catalog.ts in the app), built from the server itself, so
 * the page reads them from there. When the app can't be reached, the page
 * shows agent-tools.json, a copy of that answer kept here: update it with
 * `curl -s https://app.levuche.com/api/agent/tools > src/lib/agent-tools.json`
 * when the app's tools change.
 */
import { appUrl } from '@/lib/site';
import saved from './agent-tools.json';

export interface JsonSchema {
  type?: string | string[];
  description?: string;
  enum?: unknown[];
  items?: JsonSchema;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  pattern?: string;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
}

export interface AgentTool {
  name: string;
  title: string;
  description: string;
  group: string | null;
  read_only: boolean;
  destructive: boolean;
  idempotent: boolean;
  open_world: boolean;
  scopes: string[];
  input_schema: JsonSchema;
}

export interface AgentPrompt {
  name: string;
  title: string;
  description: string;
  arguments: { name: string; description: string; required: boolean }[];
}

export interface AgentToolCatalog {
  mcp_url: string;
  scopes: Record<string, string>;
  groups: Record<string, string>;
  tools: AgentTool[];
  prompts: AgentPrompt[];
}

/** Where the app publishes its tools. */
export const AGENT_TOOLS_URL = `${appUrl}/api/agent/tools`;

const isCatalog = (value: unknown): value is AgentToolCatalog => {
  const catalog = value as AgentToolCatalog | null;
  return (
    typeof catalog === 'object' &&
    catalog !== null &&
    typeof catalog.mcp_url === 'string' &&
    Array.isArray(catalog.tools) &&
    catalog.tools.length > 0 &&
    catalog.tools.every(
      (tool) =>
        typeof tool?.name === 'string' &&
        typeof tool.description === 'string' &&
        typeof tool.input_schema === 'object'
    ) &&
    Array.isArray(catalog.prompts) &&
    typeof catalog.groups === 'object' &&
    typeof catalog.scopes === 'object'
  );
};

/** The copy kept here, pointed at this site's app. */
export const savedCatalog = (): AgentToolCatalog => ({
  ...(saved as unknown as AgentToolCatalog),
  mcp_url: `${appUrl}/mcp`,
});

/**
 * How many tools there are, for the guide, whose table shows only the main
 * ones. Rounded down to ten from the saved copy, so it stays true when the
 * app adds a few before the copy is refreshed.
 */
export const TOOL_COUNT_LINE = `There are more than ${
  Math.floor((saved.tools.length - 1) / 10) * 10
} in all.`;

/**
 * The app's tools as it serves them now, or the saved copy when the app
 * doesn't answer in time or answers something else.
 */
export async function agentToolCatalog(): Promise<{
  catalog: AgentToolCatalog;
  live: boolean;
}> {
  try {
    const response = await fetch(AGENT_TOOLS_URL, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4000),
      cache: 'no-store',
    });
    if (response.ok) {
      const catalog: unknown = await response.json();
      if (isCatalog(catalog)) return { catalog, live: true };
    }
  } catch {
    // The app is down or out of reach: show the saved copy.
  }
  return { catalog: savedCatalog(), live: false };
}

/**
 * The catalog's tools by group, in the catalog's order, with any tool that
 * has no group last, under More. Groups with no tools are left out.
 */
export function toolGroups(catalog: AgentToolCatalog) {
  return [
    ...Object.entries(catalog.groups),
    ...(catalog.tools.some((tool) => !tool.group)
      ? [['other', 'More'] as [string, string]]
      : []),
  ]
    .map(([key, name]) => ({
      key,
      name,
      tools: catalog.tools.filter((tool) => (tool.group ?? 'other') === key),
    }))
    .filter((group) => group.tools.length);
}

/** The short words for what a tool does to the creator's page. */
export function toolEffect(tool: AgentTool) {
  if (tool.read_only) return 'Reads';
  if (tool.destructive) return 'Removes';
  return 'Changes the draft';
}

/** A schema's type, in words a developer reads at a glance. */
export function typeText(schema: JsonSchema): string {
  if (schema.enum?.length)
    return schema.enum.map((value) => JSON.stringify(value)).join(' | ');
  const type = [schema.type ?? 'any'].flat().join(' | ');
  return type === 'array' && schema.items
    ? `${typeText(schema.items)}[]`
    : type;
}

/** Example values for the arguments most tools share. */
const EXAMPLES: Record<string, unknown> = {
  site_id: '<site_id from list_sites>',
  section_id: '<section_id from get_page>',
  path: 'about',
  type: 'link-list',
  url: 'https://example.com/photo.jpg',
  request_key: 'photo-1',
  settings: { title: 'My links' },
  position: 0,
};

/**
 * An example tools/call for a tool: its required arguments, with a
 * typical value for each.
 */
export function exampleCall(tool: AgentTool) {
  const args: Record<string, unknown> = {};
  for (const name of tool.input_schema.required ?? []) {
    const schema = tool.input_schema.properties?.[name] ?? {};
    args[name] =
      EXAMPLES[name] ??
      schema.enum?.[0] ??
      (schema.type === 'array'
        ? []
        : schema.type === 'object'
          ? {}
          : schema.type === 'boolean'
            ? true
            : schema.type === 'number' || schema.type === 'integer'
              ? 0
              : '…');
  }
  // upload_picture takes url or data, one of the two: show url.
  if (tool.input_schema.properties?.url && !('url' in args))
    args.url = EXAMPLES.url;
  return {
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name: tool.name, arguments: args },
  };
}
