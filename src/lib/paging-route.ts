import { notFound, permanentRedirect } from 'next/navigation';
import { pageHref, pageOf, readPage, type Paged } from '@/lib/paging';

export type SearchParams = Record<string, string | string[] | undefined>;

/**
 * The page a list's route asks for (#203). `?page=1` goes to the bare
 * address, and a `?page` that isn't a page is not found.
 */
export function askedPage(
  params: SearchParams,
  path: string,
  query: Record<string, string | undefined> = {}
): number {
  const ask = readPage(params.page);
  if (ask.kind === 'first') permanentRedirect(pageHref(path, 1, query));
  if (ask.kind === 'bad') notFound();
  return ask.page;
}

/** One page of `items`; a page past the end is not found. */
export function pageOrNotFound<T>(items: readonly T[], page: number): Paged<T> {
  return pageOf(items, page) ?? notFound();
}

/** The page number for metadata, which never redirects: 1 unless asked. */
export function metadataPage(params: SearchParams): number {
  const ask = readPage(params.page);
  return ask.kind === 'page' ? ask.page : 1;
}
