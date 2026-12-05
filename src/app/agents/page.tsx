import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyLink } from '@/components/gallery/copy-link';
import { Container } from '@/components/marketing';
import { JsonLd } from '@/components/json-ld';
import { SiteShell } from '@/components/site-shell';
import { agentsJsonLd } from '@/lib/gallery-seo';
import { pageMetadata } from '@/lib/metadata';
import { appUrl } from '@/lib/site';

const description =
  'Connect Claude, ChatGPT, Cursor or any app that speaks MCP to Levuche, and have it build your link in bio page. Anything beyond your draft asks you first.';

/** The apps the guide has steps for. */
const APPS = ['Claude', 'ChatGPT', 'Claude Code', 'Cursor', 'VS Code'];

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
    ...APPS.map((app) => `${app} MCP`),
    'Levuche MCP',
    'Levuche',
  ],
  types: { 'application/json': '/components.json' },
});

/** Levuche's MCP server: the app's address plus /mcp (docs/AGENTS.md in the app). */
const MCP_URL = `${appUrl}/mcp`;

/** What each tool does, in the words the creator uses. */
const TOOLS: { name: string; does: string; permission: string }[] = [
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
];

function Code({ children }: { children: string }) {
  return (
    <pre
      tabIndex={0}
      className="bg-lv-card border-lv-border text-small m-0 overflow-x-auto rounded-lg border p-4"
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

/**
 * The public guide to connecting an AI agent to Levuche's MCP server: a
 * short guide first, then each app, what an agent can do and the details a
 * developer needs. Facts come from the app's docs/AGENTS.md and
 * docs/help/ai-agents.md; keep them in step.
 */
export default function AgentsPage() {
  const cursor = JSON.stringify(
    { mcpServers: { levuche: { url: MCP_URL } } },
    null,
    2
  );
  const vscode = JSON.stringify(
    { servers: { levuche: { type: 'http', url: MCP_URL } } },
    null,
    2
  );
  return (
    <SiteShell current="agents">
      <JsonLd data={agentsJsonLd({ description, mcp: MCP_URL, apps: APPS })} />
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
          <Code>{`claude mcp add --transport http levuche ${MCP_URL}`}</Code>
          <p className={p}>
            Then run <code>/mcp</code> in Claude Code to sign in.
          </p>
          <h3 className="text-lead m-0 font-bold">Cursor</h3>
          <p className={p}>
            Add this to <code>~/.cursor/mcp.json</code>, or to{' '}
            <code>.cursor/mcp.json</code> in a project:
          </p>
          <Code>{cursor}</Code>
          <h3 className="text-lead m-0 font-bold">VS Code</h3>
          <p className={p}>
            Add this to <code>.vscode/mcp.json</code>:
          </p>
          <Code>{vscode}</Code>
          <h3 className="text-lead m-0 font-bold">Any other app</h3>
          <p className={p}>
            Any app that connects to MCP servers over HTTP and signs in with
            OAuth works: give it the address above.
          </p>
        </Part>

        <Part id="ask" title="What to ask">
          <ul className="text-body m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed">
            <li>
              “Make me a page for my cooking classes, with my Instagram and a
              booking section.”
            </li>
            <li>
              “Add a questions and answers section with these five questions.”
            </li>
            <li>
              “Change my links to show as a grid of two, and put my newsletter
              first.”
            </li>
            <li>“Take this picture from my website and put it at the top.”</li>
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
            asks you first in Levuche unless you allow it without asking. Buying
            always waits for you.
          </p>
          <div
            tabIndex={0}
            role="region"
            aria-label="Tools"
            className="overflow-x-auto"
          >
            <table className="text-small w-full border-collapse text-left">
              <thead>
                <tr className="border-lv-border border-b">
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
                {TOOLS.map((tool) => (
                  <tr key={tool.name} className="border-lv-border border-b">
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
              sign-in server and the permissions: <code>sites:read</code> to
              read pages and <code>sites:edit</code> to change drafts. A token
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
              is a short map of this site for AI agents.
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
        </Part>
      </Container>
    </SiteShell>
  );
}
