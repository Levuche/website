import {
  buildSearchIndex,
  emptySearchMarkdown,
  queryTerms,
  searchResultsMarkdown,
} from '@/lib/agent-search';
import { agentSearchIndex } from '@/lib/agent-search-pages';
import { rateLimited } from '@/lib/rate-limit';
import { siteUrl } from '@/lib/site';

// Reads the published posts and docs in Buildbase, so never built ahead.
export const dynamic = 'force-dynamic';

function markdown(body: string, status: number, cacheControl: string) {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': cacheControl,
      // For agents to read, not for search engines to list.
      'X-Robots-Tag': 'noindex',
    },
  });
}

/**
 * /.well-known/search?q=… (Search for Agents, website#774): the public pages
 * that best match, as Markdown (src/lib/agent-search.ts). Every page's head
 * and every Markdown twin say it's here. Open to anyone, with a limit per
 * address (SEARCH_LIMITER).
 */
export async function GET(request: Request) {
  const limited = await rateLimited(request, 'SEARCH_LIMITER', 'search');
  if (limited) return limited;
  const query = new URL(request.url).searchParams.get('q') ?? '';
  if (!query.trim())
    return markdown(emptySearchMarkdown(siteUrl), 400, 'no-store');
  // Nothing but signs (???): no page to look for, so no index to make.
  const index = queryTerms(query).length
    ? await agentSearchIndex()
    : buildSearchIndex([]);
  return markdown(
    searchResultsMarkdown(index, query, siteUrl),
    200,
    'public, max-age=600'
  );
}
