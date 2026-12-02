import { examplesLlms } from '@/lib/examples/catalog';
import { llmsTxt } from '@/lib/gallery-ai';

/** Built once at build time: it only changes with a release. */
export const dynamic = 'force-static';

/** /llms.txt: a short map of the site for AI agents (llmstxt.org). */
export function GET() {
  return new Response(`${llmsTxt()}\n${examplesLlms()}`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
