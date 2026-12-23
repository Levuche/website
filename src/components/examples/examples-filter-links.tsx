import Link from 'next/link';
import { CATEGORIES, EXAMPLES, examplesIn } from '@/lib/examples';
import { GOALS } from '@/lib/gallery-guide';

/*
 * The filters of /examples as plain links (website#341): what the page's
 * HTML holds until ExamplesBrowser starts and takes its place, so search
 * engines and visitors on a slow connection can use them. A category leads
 * to its own page; a goal or a style is the same address the grid gives it.
 * Sized and set out like the grid's own filters, so nothing jumps when they
 * swap: keep the two in step.
 */

const pill =
  'text-small border-lv-line text-lv-text hover:border-lv-link inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-4 font-semibold no-underline';

const STYLES = [
  { id: 'light', title: 'Light' },
  { id: 'dark', title: 'Dark' },
];

function PillLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link href={href} prefetch={false} className={pill}>
        {children}
      </Link>
    </li>
  );
}

export function ExamplesFilterLinks() {
  const row = 'm-0 flex list-none flex-wrap gap-2 p-0';
  return (
    <div className="flex min-h-[900px] flex-col gap-4">
      {/* The search box's place. */}
      <div aria-hidden className="min-h-12" />
      <ul aria-label="Category" className={row}>
        <PillLink href="/examples">
          All categories <span className="opacity-75">{EXAMPLES.length}</span>
        </PillLink>
        {CATEGORIES.map((category) => (
          <PillLink key={category.id} href={`/examples/${category.id}`}>
            {category.title}{' '}
            <span className="opacity-75">{examplesIn(category.id).length}</span>
          </PillLink>
        ))}
      </ul>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <ul aria-label="Goal" className={row}>
          {GOALS.map((goal) => (
            <PillLink key={goal.id} href={`/examples?goal=${goal.id}`}>
              {goal.title}
            </PillLink>
          ))}
        </ul>
        <ul aria-label="Style" className={row}>
          {STYLES.map((style) => (
            <PillLink key={style.id} href={`/examples?style=${style.id}`}>
              {style.title}
            </PillLink>
          ))}
        </ul>
      </div>
    </div>
  );
}
