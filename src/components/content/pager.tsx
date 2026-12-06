import Link from 'next/link';
import { pageHref, pageNumbers, type Paged } from '@/lib/paging';
import { cn } from '@/lib/utils';

const box =
  'rounded-tile inline-flex min-h-11 min-w-11 items-center justify-center px-3 font-semibold no-underline';

/**
 * Numbered page links under a long list (#203), drawn on the server so they
 * work with no scripts. Nothing shows for a list that fits on one page.
 */
export function Pager({
  paged,
  path,
  query,
}: {
  paged: Pick<Paged<unknown>, 'page' | 'pages'>;
  /** The list's address without `?page`. */
  path: string;
  /** Other query words to keep, such as a search's `q`. */
  query?: Record<string, string | undefined>;
}) {
  const { page, pages } = paged;
  if (pages <= 1) return null;
  const href = (n: number) => pageHref(path, n, query);
  return (
    <nav aria-label="Pages" data-pager className="flex flex-col gap-3">
      <p className="text-lv-text-3 text-small m-0">
        Page {page} of {pages}
      </p>
      <ul className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0">
        {page > 1 ? (
          <li className="m-0">
            <Link
              href={href(page - 1)}
              rel="prev"
              aria-label={`Previous page, ${page - 1}`}
              className={cn(box, 'text-lv-link border-lv-border border')}
            >
              Previous
            </Link>
          </li>
        ) : null}
        {pageNumbers(page, pages).map((n, i) =>
          n === null ? (
            <li
              key={`gap-${i}`}
              aria-hidden="true"
              className="text-lv-text-3 m-0 px-1"
            >
              …
            </li>
          ) : (
            <li key={n} className="m-0">
              <Link
                href={href(n)}
                aria-label={`Page ${n}`}
                aria-current={n === page ? 'page' : undefined}
                className={cn(
                  box,
                  n === page
                    ? 'bg-lv-surface-2 text-lv-text'
                    : 'text-lv-link hover:bg-lv-surface-2'
                )}
              >
                {n}
              </Link>
            </li>
          )
        )}
        {page < pages ? (
          <li className="m-0">
            <Link
              href={href(page + 1)}
              rel="next"
              aria-label={`Next page, ${page + 1}`}
              className={cn(box, 'text-lv-link border-lv-border border')}
            >
              Next
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
