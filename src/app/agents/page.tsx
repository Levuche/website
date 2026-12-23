import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyLink } from '@/components/gallery/copy-link';
import { Container } from '@/components/marketing';
import { JsonLd } from '@/components/json-ld';
import { SiteShell } from '@/components/site-shell';
import { buttonVariants } from '@/components/ui/button';
import {
  AGENT_APPS,
  AGENT_PERMISSIONS,
  APP_SETUP,
  ASK_EXAMPLES,
  GUIDE_TOOLS,
  MCP_URL,
  mcpInstallLinks,
} from '@/lib/agents-guide';
import { TOOL_COUNT_LINE } from '@/lib/agent-tools';
import { agentsJsonLd } from '@/lib/gallery-seo';
import { pageMetadata } from '@/lib/metadata';
import { cn } from '@/lib/utils';

const description =
  'Connect Claude, ChatGPT, Cursor or any app that speaks MCP to Levuche, and have it build your link in bio page. Anything beyond your draft asks you first.';

export const metadata: Metadata = pageMetadata({
  path: '/agents',
  title: 'Connect your AI agent',
  image: '/og/agents.png',
  description,
  keywords: [
    'MCP server',
    'Model Context Protocol',
    'AI agent',
    'link in bio AI',
    ...AGENT_APPS.map((app) => `${app} MCP`),
    'Levuche MCP',
    'Levuche',
  ],
  types: { 'application/json': '/components.json' },
});

function Code({ children }: { children: string }) {
  return (
    <pre
      tabIndex={0}
      className="bg-lv-surface border-lv-line text-small m-0 overflow-x-auto rounded-lg border p-4"
    >
      <code>{children}</code>
    </pre>
  );
}

function Part({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex scroll-mt-4 flex-col gap-4"
    >
      <h2 id={`${id}-title`} className="text-title m-0">
        {title}
      </h2>
      {children}
    </section>
  );
}

const p = 'text-lv-text-2 text-body m-0 leading-relaxed';

/** A one-click install link, beside the setup it saves typing. */
const installButton = cn(buttonVariants({ variant: 'outline' }), 'self-start');

/**
 * The public guide to connecting an AI agent to Levuche's MCP server: a
 * short guide first, then each app, what an agent can do and the details a
 * developer needs. Facts come from the app's docs/AGENTS.md and
 * docs/help/ai-agents.md; keep them in step.
 */
export default function AgentsPage() {
  const install = mcpInstallLinks();
  return (
    <SiteShell current="agents">
      <JsonLd
        data={agentsJsonLd({ description, mcp: MCP_URL, apps: AGENT_APPS })}
      />
      <Container className="max-w-article flex flex-col gap-12 pt-7 pb-16">
        <div className="flex flex-col gap-3">
          <h1 className="text-title m-0">Connect your AI agent</h1>
          <p className="text-lv-text-2 text-lead m-0">
            Connect Claude, ChatGPT or any app that speaks MCP to Levuche, and
            ask it to build your page: add sections, change them, put them in
            order and bring in pictures. Anything beyond your draft, such as
            publishing, asks you first.
          </p>
        </div>

        <Part id="quick" title="The short guide">
          <ol className="text-body m-0 flex list-decimal flex-col gap-3 pl-5 leading-relaxed">
            <li>
              Copy Levuche’s server address:
              <div className="mt-2 flex flex-col gap-2">
                <Code>{MCP_URL}</Code>
                <CopyLink
                  link={MCP_URL}
                  name="Levuche’s server address"
                  label="Copy address"
                  copiedTitle="Address copied"
                  copied="Add it as a connector in your AI app."
                />
              </div>
            </li>
            <li>
              Add it in your AI app as a connector (some apps call it an MCP
              server). The steps for each app are below.
            </li>
            <li>
              Your AI app opens a Levuche sign-in. Sign in, look over what it
              asks to do, and allow it.
            </li>
            <li>
              Ask it for what you’d like, such as “Add my three newest videos to
              my page”. When it’s done, open the link it gives you, look over
              its changes and choose <strong>Publish</strong>.
            </li>
          </ol>
          <p className={p}>
            Signed in to Levuche? The same steps are under{' '}
            <strong>AI agents</strong> in your account menu, where you can also
            see and disconnect your agents.
          </p>
        </Part>

        <Part id="apps" title="In your AI app">
          <h3 className="text-lead m-0 font-bold">Claude</h3>
          <p className={p}>
            In Claude on the web or the desktop app, open{' '}
            <strong>Settings</strong>, then <strong>Connectors</strong>, and
            choose <strong>Add custom connector</strong>. Name it Levuche, paste
            the address and choose <strong>Connect</strong>.
          </p>
          <h3 className="text-lead m-0 font-bold">ChatGPT</h3>
          <p className={p}>
            Where your ChatGPT plan offers custom connectors, add one in its
            settings with the address above, then sign in to Levuche when it
            asks.
          </p>
          <h3 className="text-lead m-0 font-bold">Claude Code</h3>
          <Code>{APP_SETUP.claudeCode}</Code>
          <p className={p}>
            Then run <code>/mcp</code> in Claude Code to sign in.
          </p>
          <h3 className="text-lead m-0 font-bold">Cursor</h3>
          {install && (
            <a href={install.cursor.deeplink} className={installButton}>
              Add to Cursor
            </a>
          )}
          <p className={p}>
            {install ? 'Or add' : 'Add'} this to <code>~/.cursor/mcp.json</code>
            , or to <code>.cursor/mcp.json</code> in a project:
          </p>
          <Code>{APP_SETUP.cursor}</Code>
          <h3 className="text-lead m-0 font-bold">VS Code</h3>
          {install && (
            <a href={install.vscode.webLink} className={installButton}>
              Add to VS Code
            </a>
          )}
          <p className={p}>
            {install ? 'Or add' : 'Add'} this to <code>.vscode/mcp.json</code>:
          </p>
          <Code>{APP_SETUP.vscode}</Code>
          <h3 className="text-lead m-0 font-bold">Any other app</h3>
          <p className={p}>
            Any app that connects to MCP servers over HTTP and signs in with
            OAuth works: give it the address above.
          </p>
        </Part>

        <Part id="ask" title="What to ask">
          <ul className="text-body m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed">
            {ASK_EXAMPLES.map((ask) => (
              <li key={ask}>“{ask}”</li>
            ))}
          </ul>
          <p className={p}>
            Many apps also offer the <code>build_my_page</code> prompt: say what
            your page is for, and the agent works through it step by step. To
            see every section it can add, and how each one looks, open{' '}
            <Link href="/components" className="text-lv-link font-semibold">
              every section for your page
            </Link>
            .
          </p>
        </Part>

        <Part id="tools" title="What an agent can do">
          <p className={p}>
            An agent works on your draft as you would in the editor, and only on
            pages you can edit. It can also publish, go back to an earlier
            version, take a page offline, make short links, publish a policy,
            make or delete a page and change who works on it, but each of these
            asks you first in Levuche unless you allow it without asking. It can
            search your pages and tell you where selling stands. Buying a page
            or a section pack always waits for you.
          </p>
          <p className={p}>These are the main tools. {TOOL_COUNT_LINE}</p>
          <div
            tabIndex={0}
            role="region"
            aria-label="Main tools"
            className="overflow-x-auto"
          >
            <table className="text-small w-full min-w-120 border-collapse text-left">
              <thead>
                <tr className="border-lv-line border-b">
                  <th scope="col" className="py-2 pr-4">
                    Tool
                  </th>
                  <th scope="col" className="py-2 pr-4">
                    What it does
                  </th>
                  <th scope="col" className="py-2">
                    Needs
                  </th>
                </tr>
              </thead>
              <tbody>
                {GUIDE_TOOLS.map((tool) => (
                  <tr key={tool.name} className="border-lv-line border-b">
                    <th scope="row" className="py-2 pr-4 align-top font-normal">
                      <code>{tool.name}</code>
                    </th>
                    <td className="text-lv-text-2 py-2 pr-4 align-top">
                      {tool.does}
                    </td>
                    <td className="py-2 align-top">{tool.permission}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={p}>
            See{' '}
            <Link href="/agents/tools" className="text-lv-link font-semibold">
              every tool, with its arguments and an example call
            </Link>
            .
          </p>
        </Part>

        <Part id="safe" title="You stay in charge">
          <ul className="text-body m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed">
            <li>
              Anything beyond your draft, such as publishing, deleting a page or
              changing your team, asks you first: the agent gives you a link,
              and nothing happens until you confirm it in Levuche. Under{' '}
              <strong>AI agents</strong> you can let a group of these happen
              without asking. Buying always waits for you.
            </li>
            <li>
              The Publish screen lists every change an agent made, with its
              links written out in full, so you can see where each one goes.
            </li>
            <li>
              If the agent changes your draft again while you’re looking,
              nothing is published until you’ve seen its new changes.
            </li>
            <li>
              An agent can only use pictures it brought in with{' '}
              <code>upload_picture</code> or ones your page already has.
            </li>
            <li>
              To disconnect it, open <strong>AI agents</strong> from your
              account menu and choose <strong>Disconnect</strong>. It loses
              access at once.
            </li>
          </ul>
        </Part>

        <Part id="developers" title="For developers">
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
              sign-in server and the permissions below. A first sign-in asks for{' '}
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
              is a short map of this site for AI agents, and{' '}
              <a href="/llms-full.txt" className="text-lv-link font-semibold">
                /llms-full.txt
              </a>{' '}
              holds every blog post and help doc in full.
            </li>
            <li>
              <strong>Tools:</strong>{' '}
              <Link href="/agents/tools" className="text-lv-link font-semibold">
                What AI agents can do
              </Link>{' '}
              lists every tool from the server itself, with its arguments as
              JSON Schema and an example call.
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
          <h3 className="text-lead m-0 font-bold">Permissions</h3>
          <ul className="text-body m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed">
            {AGENT_PERMISSIONS.map(({ scope, means }) => (
              <li key={scope}>
                <code>{scope}</code>: {means}
              </li>
            ))}
          </ul>
        </Part>
      </Container>
    </SiteShell>
  );
}
