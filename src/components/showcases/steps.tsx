import type { ReactNode } from 'react';

/** A numbered vertical list of `<Step>`s. */
export function Steps({ children }: { children?: ReactNode }) {
  return (
    <ol
      data-testid="showcase-steps"
      className="lv-steps m-0 my-6 flex list-none flex-col gap-0 p-0 [counter-reset:step]"
    >
      {children}
    </ol>
  );
}

/** One step: a number, its title and what to do. */
export function Step({
  title,
  children,
}: {
  title?: unknown;
  children?: ReactNode;
}) {
  return (
    <li className="relative m-0 flex max-w-none gap-4 pb-6 [counter-increment:step] last:pb-0">
      <span
        aria-hidden
        className="bg-lv-brand text-lv-on-brand text-small relative z-[1] flex size-8 shrink-0 items-center justify-center rounded-full font-bold before:content-[counter(step)]"
      />
      <span
        aria-hidden
        className="bg-lv-border absolute top-8 bottom-0 left-4 w-px -translate-x-1/2 [li:last-child>&]:hidden"
      />
      <div className="min-w-0 flex-1 pt-1 [&_p]:my-1 [&>:first-child]:mt-0 [&>:last-child]:mb-0">
        {typeof title === 'string' && title ? (
          <p className="text-lv-text m-0 mb-1 font-bold">{title}</p>
        ) : null}
        {children}
      </div>
    </li>
  );
}
