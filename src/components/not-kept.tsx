import { NOT_KEPT } from '@/lib/page-cache';

/**
 * Drawn by a page that answers without its main content, because Buildbase
 * or the app couldn't be read. Nobody sees it: it tells worker.ts not to
 * keep the page (src/lib/page-cache.ts), so the next visitor gets a new try
 * rather than a copy of the gap.
 */
export function NotKept() {
  return <span hidden {...{ [NOT_KEPT]: '' }} />;
}
