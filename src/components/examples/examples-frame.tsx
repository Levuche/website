import type { ReactNode } from 'react';
import { SideList, type SideGroup } from '@/components/side-list';
import { EXAMPLE_WORDS } from '@/lib/examples/side-words';

/**
 * How /examples and its category pages are set out (website#682): the
 * search and the two menus on top, the side list, and the examples beside
 * it. ExamplesBrowser draws it, and so does what stands in for it before
 * scripts run, so nothing jumps when they swap.
 */
export function ExamplesFrame({
  groups,
  open,
  allHref = '/examples',
  total,
  controls,
  children,
}: {
  groups: SideGroup[];
  open: string | null;
  allHref?: string;
  total: number;
  controls: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5">
      {controls}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-7">
        <SideList
          groups={groups}
          words={EXAMPLE_WORDS}
          open={open}
          allHref={allHref}
          total={total}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
      </div>
    </div>
  );
}

/** The place of the search and the menus, as tall as they are. */
export function ControlsPlace() {
  return <div aria-hidden className="min-h-[6.75rem] lg:min-h-12" />;
}

/** The cards' columns, beside the side list. */
export const EXAMPLE_GRID =
  'm-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-5 p-0';
