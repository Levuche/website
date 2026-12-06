import { docMarkdown, markdownResponse } from '@/lib/page-markdown';

// Read from Buildbase on each request, as the docs pages are.
export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ path: string[] }> };

/**
 * A doc or docs folder as Markdown (#208), at /docs/<path>.md and for
 * agents asking /docs/<path> with `Accept: text/markdown` (both rewritten
 * here by next.config.ts). Not linked by this address.
 */
export async function GET(_request: Request, { params }: Context) {
  const path = (await params).path.map(decodeURIComponent).join('/');
  const markdown = await docMarkdown(path);
  if (!markdown) {
    return new Response('# Not found\n\nThere is no doc at this address.\n', {
      status: 404,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    });
  }
  return markdownResponse(markdown, `/docs/${path}`);
}
