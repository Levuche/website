import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import {
  AGENT_TOOLS_URL,
  type AgentTool,
  agentToolCatalog,
  exampleCall,
  toolEffect,
  toolGroups,
} from '@/lib/agent-tools';
import {
  argumentText,
  ASKS_FIRST_NOTE,
  type JsonSchema,
  toolWords,
  typeText,
} from '@/lib/agent-tool-words';
import { MCP_URL } from '@/lib/agents-guide';
import { pageMetadata } from '@/lib/metadata';

// Read from the app on each visit, so the page lists what agents can do now.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  path: '/agents/tools',
  title: 'What AI assistants can do',
  image: '/og/agents.png',
  description:
    'Every tool an AI assistant can use on Levuche’s MCP server: what it does, what it needs and what it takes, with an example call.',
});

const p = 'text-lv-text-2 text-body m-0 leading-relaxed';

function Arguments({ tool, schema }: { tool: string; schema: JsonSchema }) {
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
      <table className="text-small w-full min-w-120 border-collapse text-left">
        <thead>
          <tr className="border-lv-line border-b">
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
            <tr key={name} className="border-lv-line border-b">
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
                {argumentText(tool, name, property)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Tool({ tool }: { tool: AgentTool }) {
  const { description, details, asksFirst } = toolWords(tool);
  return (
    <article
      id={tool.name}
      aria-labelledby={`${tool.name}-title`}
      className="border-lv-line flex scroll-mt-4 flex-col gap-3 rounded-lg border p-4"
    >
      <h3 id={`${tool.name}-title`} className="text-lead m-0 font-bold">
        <code>{tool.name}</code>
        <span className="text-lv-text-2 font-normal"> · {tool.title}</span>
      </h3>
      <p className={p}>{description}</p>
      {details ? (
        <p className="text-lv-text-2 text-small m-0">
          <strong>For the AI app:</strong> {details}
        </p>
      ) : null}
      <p className="text-small m-0">
        <strong>{toolEffect(tool)}</strong>
        {tool.open_world ? ', reaches the web' : ''}
        {asksFirst ? (
          <>
            {' · '}
            <strong>Asks first</strong>
          </>
        ) : null}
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
      <Arguments tool={tool.name} schema={tool.input_schema} />
      <details>
        <summary className="text-small cursor-pointer font-semibold">
          Example call
        </summary>
        <pre
          tabIndex={0}
          className="bg-lv-surface border-lv-line text-small m-0 mt-2 overflow-x-auto rounded-lg border p-4"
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
  const groups = toolGroups(catalog);

  return (
    <SiteShell>
      <Container className="max-w-article flex flex-col gap-12 pt-7 pb-16">
        <div className="flex flex-col gap-3">
          <h1 className="text-title m-0">What AI assistants can do</h1>
          <p className="text-lv-text-2 text-lead m-0">
            Every tool an AI assistant can use on Levuche’s MCP server, what it
            needs and what it takes. An assistant works as you, only on pages
            you can edit, and anything beyond your draft asks you first unless
            you allow it without asking.
          </p>
          <p className={p}>
            To connect one, follow{' '}
            <Link href="/agents" className="text-lv-link font-semibold">
              the guide to connecting your AI assistant
            </Link>
            . The server’s address is <code>{catalog.mcp_url}</code>.
          </p>
        </div>

        <section aria-labelledby="scopes-title" className="flex flex-col gap-3">
          <h2 id="scopes-title" className="text-title m-0">
            Permissions
          </h2>
          <p className={p}>
            You allow these when you connect an assistant. Each tool needs one.
          </p>
          <ul className="text-body m-0 flex flex-col gap-2 pl-5 leading-relaxed">
            {Object.entries(catalog.scopes).map(([scope, means]) => (
              <li key={scope}>
                <code>{scope}</code>: {means}
              </li>
            ))}
          </ul>
        </section>

        <p className={p}>{ASKS_FIRST_NOTE}</p>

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
            <li className="list-none">
              <a href="#developers" className="text-lv-link font-semibold">
                For developers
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
          id="developers"
          aria-labelledby="developers-title"
          className="flex scroll-mt-4 flex-col gap-3"
        >
          <h2 id="developers-title" className="text-title m-0">
            For developers
          </h2>
          <p className={p}>
            The MCP server is Levuche’s API for agents. There’s no other public
            API: anything that speaks MCP can use it.
          </p>
          <ul className="text-body m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed">
            <li>
              <strong>Address:</strong> <code>{MCP_URL}</code>, MCP over HTTP.
            </li>
            <li>
              <strong>Sign-in:</strong> OAuth. The server’s{' '}
              <code>/.well-known/oauth-protected-resource/mcp</code> names the
              sign-in server and the permissions above. A first sign-in asks for{' '}
              <code>sites:read</code> and <code>sites:edit</code>; each other
              permission is asked for the first time a tool needs it. A token
              lasts an hour.
            </li>
            <li>
              <strong>Sections:</strong> each kind has a type, such as{' '}
              <code>creator-header</code> or <code>link-list</code>, and its
              settings as JSON Schema from <code>get_section_schema</code>.
              Every section’s page in the{' '}
              <Link href="/components" className="text-lv-link font-semibold">
                gallery
              </Link>{' '}
              shows its type and settings ready to send.
            </li>
            <li>
              <strong>Catalog:</strong>{' '}
              <a href="/components.json" className="text-lv-link font-semibold">
                /components.json
              </a>{' '}
              lists every section: its type, what it’s for, its settings as the
              JSON Schema <code>get_section_schema</code> gives, and an example
              ready for <code>add_section</code>.{' '}
              <a href="/llms.txt" className="text-lv-link font-semibold">
                /llms.txt
              </a>{' '}
              is a short map of this site for AI assistants, and{' '}
              <a href="/llms-full.txt" className="text-lv-link font-semibold">
                /llms-full.txt
              </a>{' '}
              holds every blog post and help doc in full.
            </li>
            <li>
              <strong>Checks:</strong> a setting a section doesn’t have, or a
              value that doesn’t fit, is refused with{' '}
              <code>invalid_settings</code> and nothing is saved. Required
              settings still empty come back as <code>still_needs</code>; the
              section stays off the live page until they’re filled. A section
              changed by someone else meanwhile answers <code>conflict</code>:
              read it again and retry.
            </li>
            <li>
              <strong>Limits:</strong> 120 calls a minute for each creator and
              agent; past that, <code>429</code> with{' '}
              <code>Retry-After: 60</code>. A tool without its permission
              answers <code>403 insufficient_scope</code>.
            </li>
            <li>
              <strong>Pictures:</strong> public JPEG, PNG or WebP, up to 5 MB
              and 4096 pixels a side, through <code>upload_picture</code>.
            </li>
          </ul>
          <p className={p}>
            This list is also JSON, built from the server itself, at{' '}
            <a
              href={AGENT_TOOLS_URL}
              className="text-lv-link font-semibold wrap-anywhere"
            >
              {AGENT_TOOLS_URL}
            </a>
            . Anyone can read it, without signing in. Each section’s settings,
            with how it looks, are in{' '}
            <Link href="/components" className="text-lv-link font-semibold">
              every section for your page
            </Link>
            , and <code>get_section_catalog</code> gives them all to an
            assistant in one call.
          </p>
        </section>
      </Container>
    </SiteShell>
  );
}
