import { agentToolsMarkdown, markdownResponse } from '@/lib/page-markdown';

// Read from the app on each request, as /agents/tools is.
export const dynamic = 'force-dynamic';

/**
 * Every tool an AI agent can use, as Markdown, for agents that ask for it
 * with `Accept: text/markdown` (next.config.ts, src/lib/page-markdown.ts).
 */
export async function GET() {
  return markdownResponse(await agentToolsMarkdown(), '/agents/tools');
}
