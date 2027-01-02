import {
  LOOK_SETTINGS,
  componentLink,
  readComponentLink,
  settingsToJsonSchema,
  type BlockInfo,
  type SettingField,
} from '@levuche/ui';
import {
  GALLERY,
  GALLERY_GROUPS,
  galleryEntry,
  galleryInfo,
  variations,
} from './gallery';
import { agentSearchEntries, MAX_RESULTS } from './agent-search';
import { GOALS, guideFor } from './gallery-guide';
import { sectionParts } from './section-parts';
import { examplesUsing, howToAdd } from './section-use';
import { absoluteUrl, appUrl, siteUrl } from './site';
import { SELLER_FEE_WITH_REFUND } from './seller-fee';

/*
 * What the gallery hands an AI agent or a developer: each setting as a row
 * of the settings table, the add_section call for a section, a prompt to
 * paste into an AI app, and the whole catalog for /components.json and
 * /llms.txt. Built from the registry in @levuche/ui and the guide in
 * gallery-guide.ts, so it never drifts from what the editor offers.
 */

/** Levuche's MCP server (docs/AGENTS.md in the app). */
export const MCP_URL = `${appUrl}/mcp`;

/*
 * The settings an agent may send, exactly as the app's MCP server takes them
 * (blockPanel in the app's src/lib/blocks.ts, get_section_schema in its
 * src/lib/agent/draft-tools.ts): the fields its panel can edit, then the
 * shared look. Keep these three in step with the app.
 */
const PANEL_TYPES: ReadonlySet<SettingField['type']> = new Set([
  'text',
  'longText',
  'link',
  'picture',
  'toggle',
  'choice',
  'number',
  'colour',
  'dateTime',
  'list',
  'group',
]);
const PANEL_LOOK = [
  'tone',
  'size',
  'radius',
  'align',
  'shadow',
  'surface',
  'tag',
  'presence',
  'headingFont',
  'highlightColor',
  'hideOn',
  'overlay',
  'showWhen',
  'customCss',
  'space',
  'motion',
  'itemEntrance',
  // Under the pointer and on tap (ui#318, Levuche/app#968): the section's
  // own hover, one each for its card, buttons and rows, and what a tap does.
  'hover',
  'cardHover',
  'buttonHover',
  'rowHover',
  'tap',
  // Catch the eye (ui#319, Levuche/app#974): a shine or a short wiggle on
  // one section of a page, played 1 to 3 times and then still.
  'attention',
];
const PICTURE_NOTE =
  'Only a picture this site already has: an address from upload_picture, or one from get_page that starts with the app’s /files/ address.';

/** The fields a program may set, inside groups and lists too. */
function panelFields(fields: readonly SettingField[]): SettingField[] {
  return fields
    .filter((field) => PANEL_TYPES.has(field.type) && !field.forApp)
    .map((field) =>
      (field.type === 'list' && field.fields) || field.type === 'group'
        ? ({
            ...field,
            fields: panelFields(field.fields ?? []),
          } as SettingField)
        : field
    );
}

/** A section's own settings, as an agent may send them. */
export const ownFields = (info: BlockInfo) => panelFields(info.settings);

/** The shared look settings an agent may send with any section. */
export const lookFields = (): SettingField[] =>
  LOOK_SETTINGS.filter((field) => PANEL_LOOK.includes(field.name)).map(
    (field) => ({ ...field, default: undefined }) as SettingField
  );

/** The JSON Schema get_section_schema gives for a section's settings. */
export function sectionSchema(info: BlockInfo) {
  return settingsToJsonSchema([...ownFields(info), ...lookFields()], {
    notes: { picture: PICTURE_NOTE },
  });
}

/** What add_section takes as `site_id` until the agent has looked it up. */
export const SITE_ID_PLACEHOLDER = '<your page>';

type Settings = Record<string, unknown>;

/** A setting's kind, in the words a creator uses. */
const TYPE_WORDS: Record<SettingField['type'], string> = {
  text: 'Words',
  longText: 'Longer words',
  link: 'Link',
  toggle: 'On or off',
  choice: 'Choice',
  number: 'Number',
  colour: 'Colour',
  dateTime: 'Date and time',
  picture: 'Picture',
  list: 'List',
  group: 'Group',
  words: 'Button words',
  product: 'Something you sell',
};

/** One row of a section's settings table. */
export type SettingRow = {
  /** The name an agent sends, as `title`. */
  name: string;
  /** Its name in the editor's panel. */
  label: string;
  /** Its kind, in plain words. */
  kind: string;
  /** The values it takes. */
  values: string;
  required: boolean;
  help?: string;
  /** What a new section starts with, in a short line, when it has one. */
  starts?: string;
};

/**
 * A setting's starting value, in words: choices by their label, on/off as
 * On and Off. Pictures, lists, groups and products are left out: their
 * starting value is something to fill in, not a setting to read.
 */
function startsOf(field: SettingField): string | undefined {
  if (!('default' in field) || field.default === undefined) return undefined;
  const value = field.default;
  switch (field.type) {
    case 'toggle':
      return value ? 'On' : 'Off';
    case 'choice': {
      const labels: Readonly<Record<string, string>> = field.optionLabels ?? {};
      const words = (Array.isArray(value) ? value : [value]).map(
        (option) => labels[String(option)] ?? String(option)
      );
      return words.length ? words.join(', ') : undefined;
    }
    case 'number': {
      // One of a plural unit reads as one: "1 row", not "1 rows".
      const unit = field.unit
        ? ` ${value === 1 ? field.unit.replace(/s$/, '') : field.unit}`
        : '';
      return `${String(value)}${unit}`;
    }
    case 'text':
    case 'longText':
    case 'link':
    case 'colour':
    case 'dateTime': {
      const text = String(value).trim();
      return text ? `“${text}”` : undefined;
    }
    default:
      return undefined;
  }
}

const optionWords = (
  options: readonly unknown[],
  labels: Readonly<Record<string, string>> = {}
) =>
  options
    .map((option) => {
      const label = labels[String(option)];
      return label ? `${String(option)} (${label})` : String(option);
    })
    .join(', ');

/**
 * The fields of a group or a list item, each with what it takes, so a
 * group's limits show too (website#472 to #481): `size` (10 to 48 px).
 */
function fieldsOf(fields: readonly SettingField[]): string {
  return fields
    .map(
      (item) =>
        `${item.name} (${item.type === 'colour' ? 'a colour' : lowerFirst(valuesOf(item))})`
    )
    .join('; ');
}

const lowerFirst = (text: string) =>
  /^[A-Z][a-z]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text;

/** The values a setting takes, in a short line. */
function valuesOf(field: SettingField): string {
  switch (field.type) {
    case 'text':
    case 'longText':
      return field.maxLength !== undefined
        ? `Up to ${field.maxLength} characters`
        : 'Any words';
    case 'link':
      return 'A web address, as https://…';
    case 'toggle':
      return 'true or false';
    case 'choice':
      return `${field.multiple ? 'Any of' : 'One of'}: ${optionWords(
        field.options,
        field.optionLabels
      )}`;
    case 'number': {
      const unit = field.unit ? ` ${field.unit}` : '';
      if (field.min !== undefined && field.max !== undefined)
        return `${field.min} to ${field.max}${unit}`;
      if (field.min !== undefined) return `${field.min}${unit} or more`;
      if (field.max !== undefined) return `Up to ${field.max}${unit}`;
      return `A number${unit}`;
    }
    case 'colour':
      return 'A colour, as #2563eb';
    case 'dateTime':
      return 'A date and time, as 2027-03-01T19:00';
    case 'picture':
      return 'A picture on your page, or one brought in with upload_picture';
    case 'list': {
      const limit =
        field.maxLength !== undefined && !field.fields
          ? ` of up to ${field.maxLength} characters`
          : '';
      const each = field.fields
        ? `each with ${fieldsOf(field.fields)}`
        : `each ${TYPE_WORDS[field.of ?? 'text'].toLowerCase()}${limit}`;
      const count =
        field.max !== undefined ? `Up to ${field.max} items` : 'Items';
      return `${count}, ${each}`;
    }
    case 'group':
      return `With ${fieldsOf(field.fields)}`;
    case 'words':
      return 'Words for its buttons; left out, they follow the page’s language';
    case 'product':
      return `One of your products in Levuche (${field.sells.join(', ')})`;
  }
}

/** A row for each setting, in the panel's order. */
export function settingRows(fields: readonly SettingField[]): SettingRow[] {
  return fields.map((field) => ({
    name: field.name,
    label: field.label,
    kind: TYPE_WORDS[field.type],
    values: valuesOf(field),
    required: Boolean(field.required),
    ...(field.help ? { help: field.help } : {}),
    ...(startsOf(field) ? { starts: startsOf(field) } : {}),
  }));
}

/** The shared look every section has, as setting rows. */
export const lookRows = () => settingRows(lookFields());

/**
 * The settings a link keeps from these: words and styles, without pictures
 * or anything else a creator fills in in the editor.
 */
export function sendable(id: string, settings: Settings): Settings {
  const info = galleryInfo(id);
  const link = componentLink(siteUrl, id, settings);
  const kept = readComponentLink(link, [siteUrl])?.settings ?? {};
  // Only what add_section takes, so the call is never refused for a name.
  const names = new Set(
    info ? [...ownFields(info), ...lookFields()].map((field) => field.name) : []
  );
  return Object.fromEntries(
    Object.entries(kept).filter(([name]) => names.has(name))
  );
}

/** The add_section call that adds this section to a page. */
export function addSectionCall(id: string, settings: Settings) {
  return {
    tool: 'add_section',
    arguments: {
      site_id: SITE_ID_PLACEHOLDER,
      type: id,
      settings: sendable(id, settings),
    },
  };
}

/**
 * What to paste into an AI app that's connected to Levuche: which section
 * to add, with these settings, and to ask for the creator's own details.
 */
export function agentPrompt(id: string, settings: Settings): string {
  const entry = galleryEntry(id);
  const info = galleryInfo(id);
  const name = entry?.name ?? id;
  const json = JSON.stringify(sendable(id, settings), null, 2);
  return [
    `Add a ${name} section to my Levuche page.`,
    info ? `It’s for: ${info.summary}` : '',
    '',
    `Use Levuche’s add_section tool with type "${id}" and start from these settings:`,
    json,
    '',
    'Ask me for anything that should be my own, like my links, words and pictures, before you add it. Then give me the link to look it over; I’ll publish it myself.',
    `If Levuche isn’t connected yet, the steps are at ${absoluteUrl('/agents')}. How this section looks: ${absoluteUrl(`/components/${id}`)}`,
  ]
    .filter((line, i, all) => line !== '' || all[i - 1] !== '')
    .join('\n');
}

/** Addresses that open an AI app with the prompt filled in. */
export function openInAi(prompt: string) {
  const q = encodeURIComponent(prompt);
  return [
    { name: 'Claude', href: `https://claude.ai/new?q=${q}` },
    { name: 'ChatGPT', href: `https://chatgpt.com/?q=${q}` },
  ];
}

/** One section in the catalog. */
function catalogSection(entry: (typeof GALLERY)[number], info: BlockInfo) {
  const guide = guideFor(entry.id);
  return {
    type: entry.id,
    name: entry.name,
    group: GALLERY_GROUPS.find((group) => group.id === entry.group)?.title,
    summary: info.summary,
    page: absoluteUrl(`/components/${entry.id}`),
    // How to add it and where it's used, as its page says (#208), with its
    // page as Markdown.
    help: {
      markdown: absoluteUrl(`/components/${entry.id}.md`),
      addIt: howToAdd(entry.id, entry.name),
      guide: absoluteUrl('/docs/guides/editing'),
      examples: examplesUsing(entry.id).map((example) => ({
        name: example.name,
        url: absoluteUrl(example.href),
      })),
    },
    goals: guide.goals,
    goodFor: guide.goodFor,
    tip: guide.tip,
    related: guide.related,
    keywords: guide.keywords,
    settings: settingRows(ownFields(info)),
    schema: sectionSchema(info),
    // What its custom style can reach by name (website#471).
    parts: sectionParts(entry.id),
    variations: variations(entry.id)
      .filter((variation) => !variation.look)
      .map((variation) => ({
        setting: variation.name,
        values: variation.options.map((option) => option.value),
      })),
    example: sendable(entry.id, entry.sample),
    link: componentLink(siteUrl, entry.id, entry.sample),
    privacy: info.privacy.reason,
    accessibility: info.accessibility,
  };
}

/**
 * Every section a Levuche page can hold, for /components.json: what each is
 * for, its settings and an example ready for add_section.
 */
export function galleryCatalog() {
  return {
    name: 'Levuche sections',
    about:
      'Every section a creator can add to a Levuche page, with what it’s for and its settings. An AI agent connected to Levuche’s MCP server adds one with add_section (type and settings). Each section’s schema is the JSON Schema get_section_schema gives for it.',
    mcp: MCP_URL,
    guide: absoluteUrl('/agents'),
    gallery: absoluteUrl('/components'),
    goals: GOALS,
    look: {
      about:
        'Settings every section also takes, as the editor shows them: its colours, size, corners, alignment and shadow, its card and badge, its live status, its headings font, the space above and below it, when and on which screens it shows, and its own custom style. A group lists each of its fields with their limits. They are part of each section’s schema.',
      settings: lookRows(),
    },
    sections: GALLERY.flatMap((entry) => {
      const info = galleryInfo(entry.id);
      return info ? [catalogSection(entry, info)] : [];
    }),
  };
}

/**
 * The top of /llms.txt and /llms-full.txt: the site's name, what Levuche is
 * and how an agent connects (llmstxt.org).
 */
export function llmsIntro(): string {
  return [
    '# Levuche',
    '',
    '> Levuche is one page for everything a creator shares and sells: their link in bio for Instagram, TikTok, YouTube, their newsletter and anywhere they post, where they can also sell prompts, guides and other products. Creators, and AI agents they connect, build a page from sections.',
    '',
    `An AI agent connects to Levuche’s MCP server at ${MCP_URL} (MCP over HTTP, OAuth sign-in) and edits the creator’s draft with add_section, update_section, remove_section and reorder_sections. Anything beyond the draft, such as publish_draft, asks the creator first in Levuche unless they allow it without asking; buying always waits for them.`,
    '',
    `To find something on this site, search it: GET ${agentSearchEntries(siteUrl).endpoint} with the URL-encoded words to look for answers with the ${MAX_RESULTS} best matching pages as Markdown.`,
  ].join('\n');
}

/**
 * /llms.txt: a short map of the site for AI agents (llmstxt.org). `words` fills
 * our prices in (`dollarWords` in billing.ts).
 */
export function llmsTxt(words: (text: string) => string): string {
  const groups = GALLERY_GROUPS.map((group) => {
    const lines = GALLERY.filter((entry) => entry.group === group.id).map(
      (entry) =>
        `- [${entry.name}](${absoluteUrl(`/components/${entry.id}`)}): ${
          galleryInfo(entry.id)?.summary ?? ''
        } Type \`${entry.id}\`.`
    );
    return [`### ${group.title}`, '', ...lines].join('\n');
  });
  return [
    llmsIntro(),
    '',
    '## Docs',
    '',
    `- [Connect your AI agent](${absoluteUrl('/agents')}): connecting Claude, ChatGPT, Claude Code, Cursor or VS Code, the tools and their limits.`,
    `- [What AI assistants can do](${absoluteUrl('/agents/tools')}): every tool on the MCP server, its arguments as JSON Schema and an example call.`,
    `- [Every section, as JSON](${absoluteUrl('/components.json')}): each section’s type, what it’s for, its settings and an example for add_section.`,
    `- [Component gallery](${absoluteUrl('/components')}): every section drawn in each variation, look and colour.`,
    `- [Pricing](${absoluteUrl('/pricing')}): ${words('{price} once for one page, or {sitePrice} once for a site with up to 10, with no monthly fee.')}`,
    `- [Fees](${absoluteUrl('/fees')}): ${SELLER_FEE_WITH_REFUND}`,
    `- [Help docs](${absoluteUrl('/docs')}): how to build, publish and share a page.`,
    `- [Blog](${absoluteUrl('/blog')}): guides, use cases and product news, newest first; every post as RSS at ${absoluteUrl('/blog/rss.xml')}.`,
    `- [Every blog post and help doc in full](${absoluteUrl('/llms-full.txt')}): the text of each published post and help page, as Markdown.`,
    '',
    '## Sections',
    '',
    groups.join('\n\n'),
    '',
  ].join('\n');
}
