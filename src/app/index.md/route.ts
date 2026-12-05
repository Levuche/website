import { homeMarkdown, markdownResponse } from '@/lib/page-markdown';

// Read from Buildbase on each request, as the home page is.
export const dynamic = 'force-dynamic';

/**
 * The home page as Markdown, for agents that ask for it with
 * `Accept: text/markdown` (next.config.ts, src/lib/page-markdown.ts).
 */
export async function GET() {
  return markdownResponse(await homeMarkdown(), '/');
}
