import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import {
  AGENT_TOOLS_URL,
  type AgentTool,
  agentToolCatalog,
  exampleCall,
  type JsonSchema,
  typeText,
} from '@/lib/agent-tools';
import { pageMetadata } from '@/lib/metadata';

// Read from the app on each visit, so the page lists what agents can do now.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  path: '/agents/tools',
  title: 'What AI agents can do',
  image: '/og/agents.png',
  description:
    'Every tool an AI agent can use on Levuche’s MCP server: what it does, what it needs and what it takes, with an example call.',
});

const p = 'text-lv-text-2 text-body m-0 leading-relaxed';

/** The short words for what a tool does to the creator's page. */
function effect(tool: AgentTool) {
  if (tool.read_only) return 'Reads';
  if (tool.destructive) return 'Removes';
  return 'Changes the draft';
}

function Arguments({ schema }: { schema: JsonSchema }) {
  const entries = Object.entries(schema.properties ?? {});
  if (!entries.length)
    return <p className="text-lv-text-2 text-small m-0">Takes no arguments.</p>;
  const required = new Set(schema.required ?? []);
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Arguments"
      className="overflow-x-auto"
    >
      <table className="text-small w-full border-collapse text-left">
        <thead>
          <tr className="border-lv-border border-b">
            <th scope="col" className="py-2 pr-4">
              Argument
            </th>
            <th scope="col" className="py-2 pr-4">
              Type
            </th>
            <th scope="col" className="py-2">
              What it is
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map(([name, property]) => (
            <tr key={name} className="border-lv-border border-b">
              <th scope="row" className="py-2 pr-4 align-top font-normal">
                <code>{name}</code>
                {required.has(name) ? (
                  <span className="text-lv-text-2"> (required)</span>
                ) : null}
              </th>
              <td className="py-2 pr-4 align-top">
                <code className="break-all">{typeText(property)}</code>
              </td>
              <td className="text-lv-text-2 py-2 align-top">
                {property.description ?? ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Tool({ tool }: { tool: AgentTool }) {
  return (
    <article
      id={tool.name}
      aria-labelledby={`${tool.name}-title`}
      className="border-lv-border flex scroll-mt-4 flex-col gap-3 rounded-lg border p-4"
    >
      <h3 id={`${tool.name}-title`} className="text-lead m-0 font-bold">
        <code>{tool.name}</code>
        <span className="text-lv-text-2 font-normal"> · {tool.title}</span>
      </h3>
      <p className={p}>{tool.description}</p>
      <p className="text-small m-0">
        <strong>{effect(tool)}</strong>
        {tool.open_world ? ', reaches the web' : ''}
        {tool.scopes.length ? (
          <>
            {' · Needs '}
            {tool.scopes.map((scope, i) => (
              <span key={scope}>
                {i ? ', ' : ''}
                <code>{scope}</code>
              </span>
            ))}
          </>
        ) : null}
      </p>
      <Arguments schema={tool.input_schema} />
      <details>
        <summary className="text-small cursor-pointer font-semibold">
          Example call
        </summary>
        <pre
          tabIndex={0}
          className="bg-lv-card border-lv-border text-small m-0 mt-2 overflow-x-auto rounded-lg border p-4"
        >
          <code>{JSON.stringify(exampleCall(tool), null, 2)}</code>
        </pre>
      </details>
    </article>
  );
}

/**
 * The public list of every tool an AI agent can use, read from the app
 * (src/lib/agent-tools.ts), with what each takes and an example call.
 * /agents is the guide to connecting; this is the reference.
 */
export default async function AgentToolsPage() {
  const { catalog } = await agentToolCatalog();
  const groups = [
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

  return (
    <SiteShell>
      <Container className="max-w-article flex flex-col gap-12 pt-7 pb-16">
        <div className="flex flex-col gap-3">
          <h1 className="text-title m-0">What AI agents can do</h1>
          <p className="text-lv-text-2 text-lead m-0">
            Every tool an AI agent can use on Levuche’s MCP server, what it
            needs and what it takes. An agent works as you, only on pages you
            can edit, and anything beyond your draft asks you first unless you
            allow it without asking.
          </p>
          <p className={p}>
            To connect one, follow{' '}
            <Link href="/agents" className="text-lv-link font-semibold">
              the guide to connecting your AI agent
            </Link>
            . The server’s address is <code>{catalog.mcp_url}</code>.
          </p>
        </div>

        <section aria-labelledby="scopes-title" className="flex flex-col gap-3">
          <h2 id="scopes-title" className="text-title m-0">
            Permissions
          </h2>
          <p className={p}>
            You allow these when you connect an agent. Each tool needs one.
          </p>
          <ul className="text-body m-0 flex flex-col gap-2 pl-5 leading-relaxed">
            {Object.entries(catalog.scopes).map(([scope, means]) => (
              <li key={scope}>
                <code>{scope}</code>: {means}
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label="Tools on this page">
          <ul className="text-body m-0 flex flex-wrap gap-x-4 gap-y-2 p-0">
            {groups.map((group) => (
              <li key={group.key} className="list-none">
                <a
                  href={`#${group.key}`}
                  className="text-lv-link font-semibold"
                >
                  {group.name}
                </a>
              </li>
            ))}
            <li className="list-none">
              <a href="#prompts" className="text-lv-link font-semibold">
                Prompts
              </a>
            </li>
          </ul>
        </nav>

        {groups.map((group) => (
          <section
            key={group.key}
            id={group.key}
            aria-labelledby={`${group.key}-title`}
            className="flex scroll-mt-4 flex-col gap-4"
          >
            <h2 id={`${group.key}-title`} className="text-title m-0">
              {group.name}
            </h2>
            {group.tools.map((tool) => (
              <Tool key={tool.name} tool={tool} />
            ))}
          </section>
        ))}

        <section
          id="prompts"
          aria-labelledby="prompts-title"
          className="flex scroll-mt-4 flex-col gap-4"
        >
          <h2 id="prompts-title" className="text-title m-0">
            Prompts
          </h2>
          {catalog.prompts.map((prompt) => (
            <div key={prompt.name} className="flex flex-col gap-2">
              <h3 className="text-lead m-0 font-bold">
                <code>{prompt.name}</code>
                <span className="text-lv-text-2 font-normal">
                  {' '}
                  · {prompt.title}
                </span>
              </h3>
              <p className={p}>{prompt.description}</p>
              <ul className="text-small m-0 flex flex-col gap-1 pl-5">
                {prompt.arguments.map((argument) => (
                  <li key={argument.name}>
                    <code>{argument.name}</code>
                    {argument.required ? ' (required)' : ''}:{' '}
                    {argument.description}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section
          aria-labelledby="developers-title"
          className="flex flex-col gap-3"
        >
          <h2 id="developers-title" className="text-title m-0">
            For developers
          </h2>
          <p className={p}>
            This list is also JSON, built from the server itself, at{' '}
            <a href={AGENT_TOOLS_URL} className="text-lv-link font-semibold">
              {AGENT_TOOLS_URL}
            </a>
            . Anyone can read it, without signing in. Each section’s settings,
            with how it looks, are in{' '}
            <Link href="/components" className="text-lv-link font-semibold">
              every section for your page
            </Link>
            , and <code>get_section_catalog</code> gives them all to an agent in
            one call.
          </p>
        </section>
      </Container>
    </SiteShell>
  );
}
