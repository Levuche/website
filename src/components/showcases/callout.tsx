import { CircleAlertIcon, InfoIcon, LightbulbIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const TYPES = {
  note: {
    label: 'Note',
    icon: InfoIcon,
    box: 'border-lv-link/40 bg-lv-surface-2',
    mark: 'text-lv-link',
  },
  tip: {
    label: 'Tip',
    icon: LightbulbIcon,
    box: 'border-lv-success/40 bg-lv-success-soft',
    mark: 'text-lv-success',
  },
  limit: {
    label: 'Limit',
    icon: CircleAlertIcon,
    box: 'border-lv-accent bg-lv-accent-soft',
    mark: 'text-lv-on-accent-soft',
  },
} as const;

/** A boxed note, tip or limit, each with its own icon and colour. */
export function Callout({
  type,
  title,
  children,
}: {
  type?: unknown;
  title?: unknown;
  children?: ReactNode;
}) {
  const name: keyof typeof TYPES =
    type === 'tip' || type === 'limit' ? type : 'note';
  const kind = TYPES[name];
  const Icon = kind.icon;
  return (
    <aside
      data-testid="showcase-callout"
      data-type={name}
      className={cn(
        'lv-callout rounded-card my-6 flex gap-3 border border-l-4 p-4',
        kind.box
      )}
    >
      <Icon aria-hidden className={cn('mt-0.5 size-5 shrink-0', kind.mark)} />
      <div className="text-lv-text min-w-0 flex-1 [&_p]:my-1 [&_p]:max-w-none [&>:first-child]:mt-0 [&>:last-child]:mb-0">
        <p className={cn('text-small m-0 mb-1 font-bold', kind.mark)}>
          {typeof title === 'string' && title ? title : kind.label}
        </p>
        {children}
      </div>
    </aside>
  );
}
