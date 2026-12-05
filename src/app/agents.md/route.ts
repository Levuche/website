import { agentsMarkdown, markdownResponse } from '@/lib/page-markdown';

/** Built once at build time, as the guide is. */
export const dynamic = 'force-static';

/**
 * The guide to connecting an AI agent as Markdown, for agents that ask
 * for it with `Accept: text/markdown` (next.config.ts,
 * src/lib/page-markdown.ts).
 */
export function GET() {
  return markdownResponse(agentsMarkdown(), '/agents');
}
