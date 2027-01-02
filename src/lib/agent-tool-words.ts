/*
 * How /agents/tools shows the app's tools to people (website#386). The app
 * writes each tool's words for the AI agent that reads them; here a few are
 * put more plainly, gaps in the arguments are filled, and what every tool
 * would repeat is said once. The app's own words win wherever it has them
 * for an argument, so a gap it fills later shows its text.
 *
 * Keep this file free of `@/` imports, so `node --test` runs it
 * (agent-tool-words.test.ts).
 */

export interface JsonSchema {
  type?: string | string[];
  title?: string;
  description?: string;
  enum?: unknown[];
  anyOf?: JsonSchema[];
  items?: JsonSchema;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  pattern?: string;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  minItems?: number;
  maxItems?: number;
}

/**
 * The groups only Levuche's own team can use: they answer nobody else, so a
 * list for creators leaves them out.
 */
const TEAM_GROUPS = ['team_only', 'showcase_publishers'];

/** The catalog without the tools a creator's agent can't use. */
export function creatorTools<
  T extends {
    groups: Record<string, string>;
    tools: { group: string | null }[];
  },
>(catalog: T): T {
  return {
    ...catalog,
    groups: Object.fromEntries(
      Object.entries(catalog.groups).filter(
        ([key]) => !TEAM_GROUPS.includes(key)
      )
    ),
    tools: catalog.tools.filter(
      ({ group }) => !group || !TEAM_GROUPS.includes(group)
    ),
  };
}

/** "Get My Profile" as "Get my profile", like every other tool's title. */
export function sentenceCase(title: string): string {
  const words = title.split(' ');
  return words.length > 1 && words.every((word) => /^[A-Z][a-z]*$/.test(word))
    ? [words[0], ...words.slice(1).map((word) => word.toLowerCase())].join(' ')
    : title;
}

/** What /agents/tools says once, above the tools. */
export const ASKS_FIRST_NOTE =
  'A tool marked “Asks first” waits for your yes. Your assistant gives you a link to a page in Levuche that shows what will change. Confirm does it, Decline stops it, and if you don’t answer, nothing changes. You can choose to allow that kind of step without being asked, but buying always asks.';

/** The sentences those tools all repeat for the agent. */
const REPEATED = [
  /\s*Only when the creator asked for it\./g,
  /\s*Depending on the creator[’']s choice in Levuche, it happens at once \(status done\) or waits for them to confirm \(status waiting_for_creator, with confirm_url to give them\)\./g,
  // The app's words since Levuche/app#1991 (`waitingWords` in its held.ts).
  /\s*By default it returns status waiting_for_creator with a confirm_url, and nothing happens until the creator confirms it in Levuche\. Where the creator has chosen in Levuche to allow it without asking, it happens at once \(status done\)\./g,
  /\s*A new request always returns status waiting_for_creator with a confirm_url, and nothing happens until the creator confirms it in Levuche\./g,
  /\s*It always waits for someone who may decide to confirm it in Levuche \(status waiting_for_creator, or [^)]*\)\./g,
  // Since Levuche/app#2007, in the part for people and the one for the app.
  /\s*Levuche (?:first asks the creator|always asks the creator first|always asks someone who may decide first)(?: \([^)]*\))?\. They get a link from the AI app [^.]*\./g,
  /\s*If they chose “Allow without asking” in Levuche, it is done right away\./g,
  /(?<=Details:)\s*while it waits, the answer has status waiting_for_creator[^.]*\. get_request says what came of it\./g,
  /\s*Allowed without asking, the answer has status done\./g,
];

/** What the app puts between a tool's words for people and for the AI app. */
const DETAILS = /\s*\n\nDetails:\s*/;

/**
 * A sentence that tells the agent when to use a tool that doesn't ask first
 * ("Remove a page only when the creator asked for it."). It says nothing to
 * the person reading, so it is left out too.
 */
const TO_THE_AGENT = /\s*[A-Z][^.]* only when the creator asked for it\./g;

/** Plainer words for the two tools whose own are hard to follow. */
const PLAIN: Record<string, string> = {
  set_design:
    'Changes how the site looks: its look, colours, fonts, text size, background, spacing, corners and motion. Send only what to change. A new look brings its own colours, fonts and shapes, so send any of your own with it or after it. Words are adjusted just enough to stay readable on their colour, and nothing moves for visitors who ask for less motion. Saved in the draft; the creator publishes. get_design lists the choices.',
  set_sharing:
    'Changes how the site shows up elsewhere: its title and description in search results and apps, the picture beside its link, its icon, and the colour of the browser bar on phones. It can also tag links to other sites, so those sites see that visitors came from this page. Pictures are addresses from upload_picture. Send only what to change; null goes back to the usual one. Saved in the draft; the creator publishes.',
};

/**
 * A tool's description for people, what only the AI app needs (since
 * Levuche/app#2007, where the app says it apart), and whether the tool asks
 * the creator first.
 */
export function toolWords(tool: { name: string; description: string }): {
  description: string;
  details?: string;
  asksFirst: boolean;
} {
  const own = REPEATED.reduce(
    (text, sentence) => text.replace(sentence, ''),
    tool.description
  ).trim();
  const asksFirst = own !== tool.description.trim();
  const [people, details] = own.split(DETAILS);
  if (details) return { description: people, details, asksFirst };
  return {
    description: PLAIN[tool.name] ?? own.replace(TO_THE_AGENT, '').trim(),
    asksFirst,
  };
}

/** What an argument is, where the app doesn't say, by tool and argument. */
const ARGUMENTS: Record<string, string> = {
  'list_form_answers.limit': 'How many answers to give. 50 if left out.',
  'set_page_layout.layout':
    'beside puts the profile in a column on the left and the rest beside it. column is one centred column.',
  'arrange_sections.screen': 'The screen to arrange.',
  'arrange_sections.places':
    'Each section’s place on the grid: its section_id, first column (x), first row (y), width (w) and height (h). null goes back to the starting arrangement.',
  'set_sharing.title':
    'The title search engines and apps show. null goes back to the profile’s name.',
  'set_sharing.description':
    'The line under that title. null goes back to the profile’s tagline.',
  'set_sharing.tag_links':
    'Whether links to other sites carry a tag, so those sites can see that visitors came from this page.',
  'create_policy.kind':
    'The kind of policy. A page has one each of privacy, terms, refund and notice, and any number of the kind other.',
  'create_policy.title': 'Its title. Needed for the kind other.',
  'update_policy.title': 'Its title.',
  'set_policy_link.kind':
    'Which of the four policies the link is for. Leave out for any other page.',
  'set_policy_link.link_id':
    'The link to change or take off, from list_policies.',
  'set_policy_link.title':
    'The link’s words, for a page that is none of the four policies.',
  'set_policy_link.href':
    'The full https address of the policy. null takes the link off.',
  'save_product.title': 'The product’s name.',
  'save_product.slug':
    'The last part of its address: small letters, numbers and dashes. Made from the title if left out.',
  'save_product.summary': 'One or two lines on what it is.',
  'save_product.description': 'What the buyer gets, in full.',
  'set_design.look':
    'A ready-made look, with its own colours, fonts, shapes and hover.',
  'set_design.background': 'What’s behind the page.',
  'set_design.picture_cover':
    'How strongly a background picture is covered, so the words stay readable.',
  'set_design.picture_position':
    'Which part of a background picture stays in view.',
  'set_design.picture_blur': 'How blurred a background picture is.',
  'set_design.gradient_angle': 'Which way a gradient runs, in degrees.',
  'set_design.glow_corner': 'Where a glow comes from.',
  'set_design.drift_speed': 'How fast a moving background drifts.',
};

/** The choice in an anyOf that says something: the one that isn't null. */
const mainChoice = (schema: JsonSchema) =>
  schema.anyOf?.find((choice) => choice.type !== 'null');

const count = new Intl.NumberFormat('en-US');

/** The limits a schema sets, as a sentence, or nothing. */
function limits(schema: JsonSchema): string {
  if (schema.minimum !== undefined && schema.maximum !== undefined)
    return `From ${count.format(schema.minimum)} to ${count.format(schema.maximum)}.`;
  if (schema.maxLength !== undefined)
    return `Up to ${count.format(schema.maxLength)} characters.`;
  return '';
}

/** What an argument is, for the table: never empty for a tool we know. */
export function argumentText(
  tool: string,
  name: string,
  schema: JsonSchema
): string {
  // Without the sentence for the agent, as in a tool's own description.
  const own = schema.description?.replace(REPEATED[0], '').trim();
  if (own) return own;
  const main = mainChoice(schema);
  if (main?.description) return `${main.description} null clears it.`;
  const written = ARGUMENTS[`${tool}.${name}`];
  return [
    written ?? (schema.enum?.length ? 'One of the values listed.' : ''),
    limits(schema),
  ]
    .filter(Boolean)
    .join(' ');
}

/** A schema's type, in words a developer reads at a glance. */
export function typeText(schema: JsonSchema): string {
  if (schema.anyOf?.length)
    return [...new Set(schema.anyOf.map(typeText))].join(' | ');
  if (schema.enum?.length)
    return schema.enum.map((value) => JSON.stringify(value)).join(' | ');
  return [schema.type ?? 'any']
    .flat()
    .map((type) =>
      type === 'array' && schema.items ? `${typeText(schema.items)}[]` : type
    )
    .join(' | ');
}
