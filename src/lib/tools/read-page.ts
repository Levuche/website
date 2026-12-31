import { pageAddress } from './page-check.ts';

/*
 * Reads one public page for a tool that checks one (page-route.ts), once, because the
 * person who typed its address asked. Everything that could make this a way
 * to reach something else is refused: only https, only a normal name and
 * port, each redirect checked again, a few seconds, a megabyte, HTML only.
 * When a site says no, that is the answer: never try another way in.
 */

const SECONDS = 5;
const MOST = 1024 * 1024;
const REDIRECTS = 3;

/** So a site's owner can see who is reading, and why. */
const HEADERS = {
  'User-Agent': 'LevuchePageCheck/1.0 (+https://levuche.com/tools)',
  Accept: 'text/html,application/xhtml+xml',
};

export type ReadPage =
  | { html: string; /** Where it was, after any redirect. */ url: string }
  | { error: 'address' | 'refused' | 'unreadable' };

/** The page's text up to a megabyte. The rest is never asked for. */
async function upTo(answer: Response): Promise<string> {
  const reader = answer.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  while (size < MOST) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    text += decoder.decode(value, { stream: true });
  }
  await reader.cancel();
  return text.slice(0, MOST);
}

export async function readPage(
  typed: string,
  ask: typeof fetch = fetch,
  /** Gets each address on the way, the refused one too, for the link tool. */
  way: string[] = [],
  most = REDIRECTS
): Promise<ReadPage> {
  let url = pageAddress(typed);
  if (!url) return { error: 'address' };
  way.push(url.href);
  const signal = AbortSignal.timeout(SECONDS * 1000);
  try {
    for (let turn = 0; turn <= most; turn++) {
      const answer: Response = await ask(url, {
        headers: HEADERS,
        redirect: 'manual',
        signal,
      });
      if (answer.status >= 300 && answer.status < 400) {
        const next = answer.headers.get('location');
        await answer.body?.cancel();
        const to = next ? new URL(next, url).href : '';
        if (to) way.push(to);
        url = pageAddress(to);
        if (!url) return { error: 'refused' };
        continue;
      }
      const type = answer.headers.get('content-type') ?? '';
      if (!answer.ok || !/^(text\/html|application\/xhtml\+xml)/i.test(type)) {
        await answer.body?.cancel();
        return { error: answer.ok ? 'unreadable' : 'refused' };
      }
      return { html: await upTo(answer), url: url.href };
    }
    return { error: 'refused' };
  } catch {
    return { error: 'unreadable' };
  }
}
