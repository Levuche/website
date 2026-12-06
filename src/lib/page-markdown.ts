/**
 * The Markdown twins of the pages agents read most (#173). A request for
 * the home page, pricing, /agents or /agents/tools whose Accept header
 * names text/markdown is rewritten to its twin (next.config.ts), and each
 * twin is at its own address too: /index.md, /pricing.md, /agents.md and
 * /agents/tools.md.
 *
 * Each twin reads what its page reads: Buildbase Content and Billing for
 * the home page and pricing, src/lib/agents-guide.ts for /agents and the
 * app's tool list for /agents/tools. The pages' fixed words are written
 * here as well: keep them in step (the e2e tests compare the headings).
 */
import type { Faq } from '@buildbase/sdk/server';
import {
  AGENT_TOOLS_URL,
  type AgentTool,
  agentToolCatalog,
  exampleCall,
  toolEffect,
  toolGroups,
  typeText,
} from '@/lib/agent-tools';
import {
  AGENT_PERMISSIONS,
  APP_SETUP,
  ASK_EXAMPLES,
  GUIDE_TOOLS,
  MCP_URL,
  mcpInstallLinks,
} from '@/lib/agents-guide';
import {
  type Offer,
  addOnOffer,
  compareRows,
  getAddOns,
  getPlanGroup,
  planOffer,
} from '@/lib/billing';
import {
  CONTENT,
  getCollection,
  getFaqs,
  getTestimonials,
} from '@/lib/content';
import { absoluteUrl } from '@/lib/site';

/** A twin's answer: Markdown that may differ by Accept, pointing at its page. */
export function markdownResponse(markdown: string, page: string): Response {
  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      // The page is the address to index and link to, not its twin.
      Link: `<${absoluteUrl(page)}>; rel="canonical"`,
    },
  });
}

/** Blocks joined by blank lines, empty ones left out, ending in a newline. */
function doc(blocks: (string | false | null | undefined)[]): string {
  return `${blocks.filter(Boolean).join('\n\n')}\n`;
}

/** Text on one line, for a heading, a list item or a table cell. */
const line = (text: string | undefined) =>
  (text ?? '').replace(/\s+/g, ' ').trim();

/** A table cell: one line, with backslashes and pipes escaped. */
const cell = (text: string) => line(text).replace(/[\\|]/g, '\\$&');

function table(head: string[], rows: string[][]): string {
  const row = (cells: string[]) => `| ${cells.map(cell).join(' | ')} |`;
  return [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');
}

const code = (text: string) => `\`${text}\``;

const fence = (language: string, text: string) =>
  `\`\`\`${language}\n${text}\n\`\`\``;

/** A title and its text, as one list item. */
const titled = (item: { title?: string; body?: string }) =>
  [item.title && `**${line(item.title)}**`, line(item.body)]
    .filter(Boolean)
    .join(': ');

/** A Buildbase FAQ collection: each question, then its Markdown answer. */
function questions(faqs: Faq[]): string[] {
  if (!faqs.length) return [];
  return [
    '## Questions',
    ...faqs.flatMap((faq) => [
      `### ${line(faq.question)}`,
      (faq.answer ?? '').trim(),
    ]),
  ];
}

/** An add-on's description as its card shows it: one point a line. */
function points(text: string | undefined): string {
  return (text ?? '')
    .split('\n')
    .map((point) => point.replace(/^\s*[-*]\s+/, '').trim())
    .filter(Boolean)
    .map((point) => `- ${point}`)
    .join('\n');
}

/** An offer's price and what it's per, as its card shows it. */
function price(offer: Offer): string {
  if (offer.once)
    return `**${offer.once}** ${offer.payerType === 'workspace' ? 'once per page' : 'once'}`;
  if (offer.isFree) return `**${offer.monthly || offer.yearly}**`;
  return [
    offer.monthly && `**${offer.monthly}** a month`,
    offer.yearly && `**${offer.yearly}** a year`,
  ]
    .filter(Boolean)
    .join(', or ');
}

type Item = { title?: string; body?: string; order?: number };

/** The home page (src/app/page.tsx). */
export async function homeMarkdown(): Promise<string> {
  const [steps, features, addOns, testimonials, faqs] = await Promise.all([
    getCollection<Item>(CONTENT.collections.homeSteps),
    getCollection<Item>(CONTENT.collections.homeFeatures),
    getAddOns(),
    getTestimonials(),
    getFaqs(CONTENT.faqs.home),
  ]);
  // The home card shows the first add-on on sale, as the page does.
  const addOn = addOns.find((item) => addOnOffer(item) !== null);
  const offer = addOn ? addOnOffer(addOn) : null;
  const count = steps.length === 3 ? 'three' : steps.length;
  return doc([
    '# Your link in bio, now a website.',
    'Levuche turns your Instagram link into a small website of your own, in your brand. Pay $9 once. No monthly fee.',
    'Selling your packs, prompts and guides is coming soon.',
    `[Get started](${absoluteUrl('/dashboard')})`,
    steps.length > 0 &&
      `## Live in ${count} ${steps.length === 1 ? 'step' : 'steps'}`,
    steps.length > 0 &&
      steps.map((step, i) => `${i + 1}. ${titled(step)}`).join('\n'),
    '## Pages made with Levuche',
    `Example pages for food, fitness, music, coaching, shops and more. Pick a category, open one, and see how it’s put together: [example pages](${absoluteUrl('/examples')}).`,
    features.length > 0 && '## Everything your page needs',
    features.length > 0 &&
      features.map((feature) => `- ${titled(feature)}`).join('\n'),
    '## Build your page from ready sections',
    `Your profile, links, videos, reviews and more. Each one takes your look and colour, and you can change or copy any of them: [every section for your page](${absoluteUrl('/components')}).`,
    testimonials.length > 0 && '## What creators say',
    ...testimonials.map((item) => {
      const role = [item.position, item.company?.name]
        .filter(Boolean)
        .join(', ');
      return `> ${line(item.content)}\n>\n> ${[item.name, role].filter(Boolean).join(', ')}`;
    }),
    '## Pay once. No monthly fee.',
    '$9 once for each page keeps it online. Selling is coming soon, and you’ll see what it costs before you turn it on.',
    offer ? price(offer) : 'See the plans and what each one includes.',
    addOn && points(addOn.description),
    `[Pricing details](${absoluteUrl('/pricing')})`,
    ...questions(faqs),
  ]);
}

/** The pricing page (src/app/pricing/page.tsx). */
export async function pricingMarkdown(): Promise<string> {
  const [addOns, group, faqs] = await Promise.all([
    getAddOns(),
    getPlanGroup(),
    getFaqs(CONTENT.faqs.pricing),
  ]);
  const plans = group.plans.filter((plan) => planOffer(plan) !== null);
  const planOffers = plans.map(planOffer).filter((o): o is Offer => o !== null);
  const sold = addOns.flatMap((addOn) => {
    const offer = addOnOffer(addOn);
    return offer ? [{ offer, description: addOn.description }] : [];
  });
  const offers = [
    ...sold,
    ...planOffers.map((offer) => ({ offer, description: '' })),
  ];
  const columns = planOffers.map((o) => o.name);
  const rows = columns.length > 1 ? compareRows(plans, group.items) : [];
  const onlyOnce = offers.length > 0 && offers.every(({ offer }) => offer.once);
  return doc([
    '# One price for your page',
    onlyOnce && 'Pay once. No monthly fee.',
    offers.length === 0 &&
      'Plans are being finalised. Get started now and pick one when you’re ready to publish.',
    ...offers.flatMap(({ offer, description }) => [
      `## ${line(offer.name)}`,
      offer.badge && `*${line(offer.badge)}*`,
      price(offer),
      points(description),
    ]),
    `[Get started](${absoluteUrl('/dashboard')})`,
    rows.length > 0 && columns.length > 0 && '## Compare plans',
    rows.length > 0 &&
      columns.length > 0 &&
      table(
        ['Feature', ...columns],
        rows.map((row) => [row.name, ...row.values])
      ),
    ...questions(faqs),
  ]);
}

/** The guide to connecting an AI agent (src/app/agents/page.tsx). */
export function agentsMarkdown(): string {
  const install = mcpInstallLinks();
  return doc([
    '# Connect your AI agent',
    'Connect Claude, ChatGPT or any app that speaks MCP to Levuche, and ask it to build your page: add sections, change them, put them in order and bring in pictures. Anything beyond your draft, such as publishing, asks you first.',
    '## The short guide',
    [
      `1. Copy Levuche’s server address: ${code(MCP_URL)}`,
      '2. Add it in your AI app as a connector (some apps call it an MCP server). The steps for each app are below.',
      '3. Your AI app opens a Levuche sign-in. Sign in, look over what it asks to do, and allow it.',
      '4. Ask it for what you’d like, such as “Add my three newest videos to my page”. When it’s done, open the link it gives you, look over its changes and choose **Publish**.',
    ].join('\n'),
    'Signed in to Levuche? The same steps are under **AI agents** in your account menu, where you can also see and disconnect your agents.',
    '## In your AI app',
    '### Claude',
    'In Claude on the web or the desktop app, open **Settings**, then **Connectors**, and choose **Add custom connector**. Name it Levuche, paste the address and choose **Connect**.',
    '### ChatGPT',
    'Where your ChatGPT plan offers custom connectors, add one in its settings with the address above, then sign in to Levuche when it asks.',
    '### Claude Code',
    fence('sh', APP_SETUP.claudeCode),
    `Then run ${code('/mcp')} in Claude Code to sign in.`,
    '### Cursor',
    install && `[Add to Cursor](${install.cursor.deeplink})`,
    `${install ? 'Or add' : 'Add'} this to ${code('~/.cursor/mcp.json')}, or to ${code('.cursor/mcp.json')} in a project:`,
    fence('json', APP_SETUP.cursor),
    '### VS Code',
    install && `[Add to VS Code](${install.vscode.webLink})`,
    `${install ? 'Or add' : 'Add'} this to ${code('.vscode/mcp.json')}:`,
    fence('json', APP_SETUP.vscode),
    '### Any other app',
    'Any app that connects to MCP servers over HTTP and signs in with OAuth works: give it the address above.',
    '## What to ask',
    ASK_EXAMPLES.map((ask) => `- “${ask}”`).join('\n'),
    `Many apps also offer the ${code('build_my_page')} prompt: say what your page is for, and the agent works through it step by step. To see every section it can add, and how each one looks, open [every section for your page](${absoluteUrl('/components')}).`,
    '## What an agent can do',
    'An agent works on your draft as you would in the editor, and only on pages you can edit. It can also publish, go back to an earlier version, take a page offline, make short links, publish a policy, make or delete a page and change who works on it, but each of these asks you first in Levuche unless you allow it without asking. It can search your pages and tell you where selling stands. Buying a page or a section pack always waits for you.',
    table(
      ['Tool', 'What it does', 'Needs'],
      GUIDE_TOOLS.map((tool) => [code(tool.name), tool.does, tool.permission])
    ),
    `See [every tool, with its arguments and an example call](${absoluteUrl('/agents/tools')}).`,
    '## You stay in charge',
    [
      '- Anything beyond your draft, such as publishing, deleting a page or changing your team, asks you first: the agent gives you a link, and nothing happens until you confirm it in Levuche. Under **AI agents** you can let a group of these happen without asking. Buying always waits for you.',
      '- The Publish screen lists every change an agent made, with its links written out in full, so you can see where each one goes.',
      '- If the agent changes your draft again while you’re looking, nothing is published until you’ve seen its new changes.',
      `- An agent can only use pictures it brought in with ${code('upload_picture')} or ones your page already has.`,
      '- To disconnect it, open **AI agents** from your account menu and choose **Disconnect**. It loses access at once.',
    ].join('\n'),
    '## For developers',
    'The MCP server is Levuche’s API for agents. There’s no other public API: anything that speaks MCP can use it.',
    [
      `- **Address:** ${code(MCP_URL)}, MCP over HTTP.`,
      `- **Sign-in:** OAuth. The server’s ${code('/.well-known/oauth-protected-resource/mcp')} names the sign-in server and the permissions below. A first sign-in asks for ${code('sites:read')} and ${code('sites:edit')}; each other permission is asked for the first time a tool needs it. A token lasts an hour.`,
      `- **Sections:** each kind has a type, such as ${code('creator-header')} or ${code('link-list')}, and its settings as JSON Schema from ${code('get_section_schema')}. Every section’s page in the [gallery](${absoluteUrl('/components')}) shows its type and settings ready to send.`,
      `- **Catalog:** [/components.json](${absoluteUrl('/components.json')}) lists every section: its type, what it’s for, its settings as the JSON Schema ${code('get_section_schema')} gives, and an example ready for ${code('add_section')}. [/llms.txt](${absoluteUrl('/llms.txt')}) is a short map of this site for AI agents, and [/llms-full.txt](${absoluteUrl('/llms-full.txt')}) holds every blog post and help doc in full.`,
      `- **Tools:** [What AI agents can do](${absoluteUrl('/agents/tools')}) lists every tool from the server itself, with its arguments as JSON Schema and an example call.`,
      `- **Checks:** a setting a section doesn’t have, or a value that doesn’t fit, is refused with ${code('invalid_settings')} and nothing is saved. Required settings still empty come back as ${code('still_needs')}; the section stays off the live page until they’re filled. A section changed by someone else meanwhile answers ${code('conflict')}: read it again and retry.`,
      `- **Limits:** 120 calls a minute for each creator and agent; past that, ${code('429')} with ${code('Retry-After: 60')}. A tool without its permission answers ${code('403 insufficient_scope')}.`,
      `- **Pictures:** public JPEG, PNG or WebP, up to 5 MB and 4096 pixels a side, through ${code('upload_picture')}.`,
    ].join('\n'),
    '### Permissions',
    AGENT_PERMISSIONS.map(
      ({ scope, means }) => `- ${code(scope)}: ${means}`
    ).join('\n'),
  ]);
}

/** One tool, as /agents/tools shows it. */
function toolMarkdown(tool: AgentTool): string {
  const args = Object.entries(tool.input_schema.properties ?? {});
  const required = new Set(tool.input_schema.required ?? []);
  const needs = tool.scopes.length
    ? ` · Needs ${tool.scopes.map(code).join(', ')}`
    : '';
  return doc([
    `### ${code(tool.name)} · ${line(tool.title)}`,
    line(tool.description),
    `**${toolEffect(tool)}**${tool.open_world ? ', reaches the web' : ''}${needs}`,
    args.length
      ? table(
          ['Argument', 'Type', 'What it is'],
          args.map(([name, schema]) => [
            `${code(name)}${required.has(name) ? ' (required)' : ''}`,
            code(typeText(schema)),
            schema.description ?? '',
          ])
        )
      : 'Takes no arguments.',
    'Example call:',
    fence('json', JSON.stringify(exampleCall(tool), null, 2)),
  ]).trimEnd();
}

/** Every tool an agent can use (src/app/agents/tools/page.tsx). */
export async function agentToolsMarkdown(): Promise<string> {
  const { catalog } = await agentToolCatalog();
  return doc([
    '# What AI agents can do',
    'Every tool an AI agent can use on Levuche’s MCP server, what it needs and what it takes. An agent works as you, only on pages you can edit, and anything beyond your draft asks you first unless you allow it without asking.',
    `To connect one, follow [the guide to connecting your AI agent](${absoluteUrl('/agents')}). The server’s address is ${code(catalog.mcp_url)}.`,
    '## Permissions',
    'You allow these when you connect an agent. Each tool needs one.',
    Object.entries(catalog.scopes)
      .map(([scope, means]) => `- ${code(scope)}: ${line(means)}`)
      .join('\n'),
    ...toolGroups(catalog).flatMap((group) => [
      `## ${line(group.name)}`,
      ...group.tools.map(toolMarkdown),
    ]),
    '## Prompts',
    ...catalog.prompts.flatMap((prompt) => [
      `### ${code(prompt.name)} · ${line(prompt.title)}`,
      line(prompt.description),
      prompt.arguments
        .map(
          (argument) =>
            `- ${code(argument.name)}${argument.required ? ' (required)' : ''}: ${line(argument.description)}`
        )
        .join('\n'),
    ]),
    '## For developers',
    `This list is also JSON, built from the server itself, at ${AGENT_TOOLS_URL}. Anyone can read it, without signing in. Each section’s settings, with how it looks, are in [every section for your page](${absoluteUrl('/components')}), and ${code('get_section_catalog')} gives them all to an agent in one call.`,
  ]);
}
