import { galleryEntry } from '@/lib/gallery';
import { MCP_URL, sendable } from '@/lib/gallery-ai';
import { GOALS } from '@/lib/gallery-guide';
import { absoluteUrl } from '@/lib/site';
import { exampleCard } from './cards';
import { CATEGORIES, EXAMPLES, examplePath } from './index';
import { layoutPath } from './layout-words';
import { designCall } from './prompt';
import { RECIPE_LIST } from './recipes';
import { THEMES, siteThemeOf, themeById } from './themes';

/*
 * /examples.json and the example pages' part of /llms.txt: every example
 * page with its category, layout, theme and sections, so an AI agent can
 * build any of them with Levuche's MCP tools (set_design, then add_section
 * for each section in order).
 */

export function examplesCatalog() {
  return {
    name: 'Levuche example pages',
    about:
      'Made-up creator pages built from the sections and themes in the Levuche editor. Each example lists its design as a set_design call and its sections, in order, as add_section calls (type and settings, without pictures). Where a theme’s siteTheme and design have different page backgrounds, the design has the nearest pattern set_design can draw. The names, words and links are made up: use the creator’s own.',
    mcp: MCP_URL,
    guide: absoluteUrl('/agents'),
    gallery: absoluteUrl('/examples'),
    sections: absoluteUrl('/components.json'),
    goals: GOALS,
    categories: CATEGORIES.map((category) => ({
      id: category.id,
      title: category.title,
      people: category.people,
      summary: category.summary,
      page: absoluteUrl(`/examples/${category.id}`),
    })),
    layouts: RECIPE_LIST.map((recipe) => ({
      id: recipe.id,
      name: recipe.name,
      summary: recipe.summary,
      why: recipe.why,
      goals: recipe.goals,
      page: absoluteUrl(layoutPath(recipe.id)),
    })),
    themes: THEMES.map((theme) => {
      const drawn = siteThemeOf(theme);
      return {
        id: theme.id,
        name: theme.name,
        feel: theme.feel,
        scheme: theme.scheme,
        siteTheme: drawn,
        design: designCall(theme, drawn).arguments,
      };
    }),
    examples: EXAMPLES.map((example) => {
      const card = exampleCard(example);
      return {
        slug: example.slug,
        name: example.name,
        tagline: example.tagline,
        category: example.category,
        layout: example.recipe,
        theme: example.theme,
        goals: example.goals,
        page: absoluteUrl(examplePath(example)),
        design: designCall(themeById(example.theme), card.theme).arguments,
        sections: example.blocks.map((block) => ({
          type: block.type,
          name: galleryEntry(block.type)?.name ?? block.type,
          settings: sendable(block.type, block.props),
        })),
      };
    }),
  };
}

/** The example pages' section of /llms.txt. */
export function examplesLlms(): string {
  return [
    '## Example pages',
    '',
    `- [Example pages](${absoluteUrl('/examples')}): ${EXAMPLES.length} made-up creator pages in ${CATEGORIES.length} categories, filtered by category, goal and light or dark.`,
    `- [Every example, as JSON](${absoluteUrl('/examples.json')}): each example’s design (a set_design call) and its sections in order (add_section calls).`,
    `- Layouts, each with every example that uses it: ${RECIPE_LIST.map((recipe) => `[${recipe.name}](${absoluteUrl(layoutPath(recipe.id))})`).join(', ')}.`,
    ...CATEGORIES.map(
      (category) =>
        `- [${category.title}](${absoluteUrl(`/examples/${category.id}`)}): pages for ${category.people}. ${category.summary}`
    ),
    '',
  ].join('\n');
}
