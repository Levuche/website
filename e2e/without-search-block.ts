/**
 * A Markdown twin's own text: what follows the front matter block that says
 * where AI agents can search the site (src/lib/agent-search.ts).
 */
export const withoutSearchBlock = (markdown: string) =>
  markdown.replace(/^---\nagent:\n(?: {2}.*\n)+---\n\n/, '');
