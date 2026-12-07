import { GALLERY } from '@/lib/gallery';
import { markdownResponse, sectionMarkdown } from '@/lib/page-markdown';

// Built with the site, like the section pages.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return GALLERY.map((entry) => ({ id: entry.id }));
}

type Context = { params: Promise<{ id: string }> };

/**
 * A section's page as Markdown (#208), at /components/<id>.md and for
 * agents asking /components/<id> with `Accept: text/markdown` (both
 * rewritten here by next.config.ts). Not linked by this address.
 */
export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const markdown = sectionMarkdown(id);
  if (!markdown) return new Response('Not found', { status: 404 });
  return markdownResponse(markdown, `/components/${id}`);
}
