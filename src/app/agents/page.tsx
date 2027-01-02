import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyLink } from '@/components/gallery/copy-link';
import { Container } from '@/components/marketing';
import { JsonLd } from '@/components/json-ld';
import { SiteShell } from '@/components/site-shell';
import { buttonVariants } from '@/components/ui/button';
import {
  AGENT_APPS,
  APP_SETUP,
  ASK_EXAMPLES,
  CAN_DO,
  GLAMA_URL,
  MCP_URL,
  mcpInstallLinks,
} from '@/lib/agents-guide';
import { agentsJsonLd } from '@/lib/gallery-seo';
import { pageMetadata } from '@/lib/metadata';
import { cn } from '@/lib/utils';

const description =
  'Tell Claude or ChatGPT what you want and it builds your link in bio page. Your AI edits the draft. You approve anything that goes live.';

export const metadata: Metadata = pageMetadata({
  path: '/agents',
  title: 'Build your page with Claude or ChatGPT',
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
 * The public guide to building a page by chatting with an AI app, for
 * creators first (website#381): how to connect one, what to ask, what stays
 * with them, then the steps for each app. The tools and what a developer
 * needs are on /agents/tools. Facts come from the app's docs/AGENTS.md and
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
          <h1 className="text-title m-0">
            Build your page by chatting with Claude or ChatGPT
          </h1>
          <p className="text-lv-text-2 text-lead m-0">
            Say what you’d like in your own words. Your AI app adds the
            sections, writes the words, puts them in order and brings in your
            pictures.
          </p>
          <p className="text-lead m-0 font-semibold">
            Your AI edits the draft. You approve anything that goes live.
          </p>
        </div>

        <Part id="quick" title="Connect it in four steps">
          <ol className="text-body m-0 flex list-decimal flex-col gap-3 pl-5 leading-relaxed">
            <li>
              Copy this address. It’s how your AI app finds Levuche:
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
              Add it in your AI app’s settings as a connector. The steps for{' '}
              <a href="#apps" className="text-lv-link font-semibold">
                Claude, ChatGPT and other apps
              </a>{' '}
              are below.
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
            <strong>AI assistants</strong> in your account menu, where you can
            also see and disconnect your assistants.
          </p>
        </Part>

        <Part id="ask" title="What to ask">
          <ul className="text-body m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed">
            {ASK_EXAMPLES.map((ask) => (
              <li key={ask}>“{ask}”</li>
            ))}
          </ul>
          <p className={p}>
            You can also start from a page you like: every{' '}
            <Link href="/examples" className="text-lv-link font-semibold">
              example page
            </Link>{' '}
            has a prompt to copy. To see what your AI app can add, and how each
            part looks, open{' '}
            <Link href="/components" className="text-lv-link font-semibold">
              every section for your page
            </Link>
            .
          </p>
        </Part>

        <Part id="can" title="What it can do">
          <ul className="text-body m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed">
            {CAN_DO.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className={p}>
            It works only on pages you can edit yourself. The full list is on{' '}
            <Link href="/agents/tools" className="text-lv-link font-semibold">
              What AI assistants can do
            </Link>
            .
          </p>
        </Part>

        <Part id="safe" title="You stay in charge">
          <ul className="text-body m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed">
            <li>
              Publishing, deleting a page or changing your team waits for you:
              your AI app gives you a link, and nothing happens until you
              confirm it in Levuche. Under <strong>AI assistants</strong> you
              can let some of these happen without asking. Buying always waits.
            </li>
            <li>
              The Publish screen lists every change an assistant made, with its
              links written out in full, so you can see where each one goes.
            </li>
            <li>
              If the assistant changes your draft again while you’re looking,
              nothing is published until you’ve seen its new changes.
            </li>
            <li>
              It can only use pictures it brought in for you, or ones your page
              already has.
            </li>
            <li>
              To disconnect it, open <strong>AI assistants</strong> from your
              account menu and choose <strong>Disconnect</strong>. It loses
              access at once.
            </li>
          </ul>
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
        </Part>

        <Part id="coding" title="In a coding app">
          <p className={p}>
            If you use an app made for writing code, connect it with a command
            or a few lines in its settings file.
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
            {/* words-ok: MCP. It’s what the menu is called in some AI apps. */}
            Any app that can connect to other services works. Look for
            connectors or MCP servers in its settings, and give it the address
            above. See{' '}
            <Link href="/agents/tools" className="text-lv-link font-semibold">
              every tool, with its arguments and an example call
            </Link>
            , and what a developer needs, on a page of their own.
          </p>
          <p className={p}>
            Levuche is also listed on{' '}
            <a href={GLAMA_URL} className="text-lv-link font-semibold">
              Glama
            </a>
            , a directory of services that AI apps can connect to.
          </p>
        </Part>
      </Container>
    </SiteShell>
  );
}
