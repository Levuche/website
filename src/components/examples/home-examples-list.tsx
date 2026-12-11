import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import {
  categoryById,
  EXAMPLES,
  examplePath,
  mixedExamples,
} from '@/lib/examples';
import { cn } from '@/lib/utils';

/**
 * The home page's example pages as plain HTML, drawn on the server: the
 * same 20 as the row (two from each category), each with its name, line
 * and category, and the link to the gallery. HomeExamplesLazy shows it
 * until the row with its previews loads, so search engines, link previews
 * and visitors without scripts get every name and link (website#330).
 */
export function HomeExamplesList() {
  return (
    <div className="flex flex-col gap-6" data-testid="home-examples-list">
      <ul
        aria-label="Example pages from every category"
        className="m-0 -mx-1 flex list-none gap-4 overflow-x-auto overscroll-x-contain p-1 pb-4"
      >
        {mixedExamples(2).map((example) => (
          <li
            key={`${example.category}/${example.slug}`}
            className="border-lv-border rounded-card flex w-[min(78vw,240px)] shrink-0 flex-col gap-1 border p-4"
          >
            <span className="text-lv-text-2 text-small">
              {categoryById(example.category)?.title}
            </span>
            <Link
              href={examplePath(example)}
              prefetch={false}
              className="text-lv-text text-lead font-bold underline-offset-4 hover:underline"
            >
              {example.name}
            </Link>
            <span className="text-lv-text-2 text-small">{example.tagline}</span>
          </li>
        ))}
      </ul>
      <Link
        href="/examples"
        prefetch={false}
        className={cn(
          buttonVariants({ variant: 'outline' }),
          'w-fit no-underline'
        )}
      >
        {`Browse all ${EXAMPLES.length} examples`}
      </Link>
    </div>
  );
}
