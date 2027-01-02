import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  argumentText,
  creatorTools,
  sentenceCase,
  toolWords,
  typeText,
  type JsonSchema,
} from './agent-tool-words.ts';

const saved = JSON.parse(
  readFileSync(new URL('./agent-tools.json', import.meta.url), 'utf8')
) as {
  groups: Record<string, string>;
  tools: {
    name: string;
    title: string;
    description: string;
    group: string | null;
    input_schema: JsonSchema;
  }[];
};

test('every argument of the saved tools says what it is and its type', () => {
  const empty: string[] = [];
  for (const tool of saved.tools)
    for (const [name, schema] of Object.entries(
      tool.input_schema.properties ?? {}
    )) {
      if (!argumentText(tool.name, name, schema))
        empty.push(`${tool.name}.${name}`);
      if (/\bany\b/.test(typeText(schema)))
        empty.push(`${tool.name}.${name}: any`);
    }
  assert.deepEqual(empty, []);
});

test('set_design takes the heading colours and section defaults', () => {
  const design = saved.tools.find(({ name }) => name === 'set_design');
  for (const name of [
    'heading_colour',
    'subheading_colour',
    'dark_heading_colour',
    'dark_subheading_colour',
    'section_defaults',
    'entrance_when',
  ])
    assert.ok(design?.input_schema.properties?.[name], name);
});

test('an argument leaves out the sentence meant for the agent', () => {
  assert.equal(
    argumentText('update_page', 'make_home', {
      type: 'boolean',
      description:
        'true makes it the site’s Home. Only when the creator asked for it.',
    }),
    'true makes it the site’s Home.'
  );
});

test('titles are in sentence case', () => {
  assert.equal(sentenceCase('Get My Profile'), 'Get my profile');
  assert.equal(sentenceCase('Publish'), 'Publish');
  assert.equal(
    sentenceCase('Ask the Levuche team to look again'),
    'Ask the Levuche team to look again'
  );
});

test('what every such tool repeats is said once, not on each', () => {
  const asking = saved.tools.filter((tool) => toolWords(tool).asksFirst);
  assert.ok(asking.length >= 15);
  for (const tool of saved.tools) {
    const { description } = toolWords(tool);
    assert.ok(description, tool.name);
    assert.doesNotMatch(
      description,
      /Only when the creator asked|Depending on the creator/,
      tool.name
    );
  }
  assert.equal(
    toolWords(saved.tools.find(({ name }) => name === 'list_sites')!).asksFirst,
    false
  );
});

test('each way the app says that a tool waits counts as asking first', () => {
  for (const waiting of [
    "Only when the creator asked for it. Depending on the creator's choice in Levuche, it happens at once (status done) or waits for them to confirm (status waiting_for_creator, with confirm_url to give them).",
    'By default it returns status waiting_for_creator with a confirm_url, and nothing happens until the creator confirms it in Levuche. Where the creator has chosen in Levuche to allow it without asking, it happens at once (status done).',
    'A new request always returns status waiting_for_creator with a confirm_url, and nothing happens until the creator confirms it in Levuche.',
    'It always waits for someone who may decide to confirm it in Levuche (status waiting_for_creator, or waiting_for_owner or waiting_for_owner_or_admin when that is someone else, with confirm_url and waiting_on).',
  ])
    assert.deepEqual(
      toolWords({ name: 'a_tool', description: `Does it. ${waiting}` }),
      { description: 'Does it.', asksFirst: true }
    );
});

test('the words for people stand apart from the ones for the AI app', () => {
  const link =
    'They get a link from the AI app that shows what will change: Confirm does it, Decline stops it, and with no answer nothing changes.';
  const waits =
    'while it waits, the answer has status waiting_for_creator and confirm_url, the page to confirm on. get_request says what came of it.';
  const paying =
    'After Confirm they see the checkout page, and nothing is charged until they pay there themselves.';
  assert.deepEqual(
    toolWords({
      name: 'delete_site',
      description: `Deletes a whole site. Levuche first asks the creator (the person the AI app works for). ${link} If they chose “Allow without asking” in Levuche, it is done right away.\n\nDetails: ${waits} Allowed without asking, the answer has status done. restore_site brings it back.`,
    }),
    {
      description: 'Deletes a whole site.',
      details: 'restore_site brings it back.',
      asksFirst: true,
    }
  );
  assert.deepEqual(
    toolWords({
      name: 'buy_site',
      description: `Asks the creator to buy the site. Levuche always asks the creator first (the person the AI app works for). ${link} ${paying}\n\nDetails: ${waits} takes a site_id.`,
    }),
    {
      description: `Asks the creator to buy the site. ${paying}`,
      details: 'takes a site_id.',
      asksFirst: true,
    }
  );
  // The app's own plain words win over the ones kept here.
  assert.deepEqual(
    toolWords({
      name: 'set_design',
      description:
        'Changes how the site looks. Levuche doesn’t ask first, because visitors see no change until the site is published.\n\nDetails: takes only what changes.',
    }),
    {
      description:
        'Changes how the site looks. Levuche doesn’t ask first, because visitors see no change until the site is published.',
      details: 'takes only what changes.',
      asksFirst: false,
    }
  );
});

test('what only the agent needs is left out, without saying it asks', () => {
  assert.deepEqual(
    toolWords({
      name: 'remove_page',
      description:
        'Takes a page off the draft. Remove a page only when the creator asked for it. Home can’t be removed.',
    }),
    {
      description: 'Takes a page off the draft. Home can’t be removed.',
      asksFirst: false,
    }
  );
});

test('tools for the Levuche team only are left out', () => {
  const { groups, tools } = creatorTools({
    groups: { pages: 'Pages', team_only: 'Levuche team only' },
    tools: [{ group: 'pages' }, { group: 'team_only' }, { group: null }],
  });
  assert.deepEqual(groups, { pages: 'Pages' });
  assert.deepEqual(tools, [{ group: 'pages' }, { group: null }]);
  assert.equal(creatorTools(saved).tools.length, saved.tools.length);
});

test('types read plainly, a choice with null included', () => {
  assert.equal(typeText({ type: ['string', 'null'] }), 'string | null');
  assert.equal(
    typeText({ anyOf: [{ enum: ['spread', 'center'] }, { type: 'null' }] }),
    '"spread" | "center" | null'
  );
  assert.equal(
    typeText({ type: ['array', 'null'], items: { type: 'object' } }),
    'object[] | null'
  );
});
