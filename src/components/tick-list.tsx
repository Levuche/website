import { CheckIcon } from 'lucide-react';

/** What something includes: a tick and a line each. */
export function TickList({ lines }: { lines: readonly string[] }) {
  return (
    <ul className="text-body m-0 flex list-none flex-col gap-3 p-0 leading-relaxed">
      {lines.map((line) => (
        <li key={line} className="flex items-start gap-3">
          <CheckIcon
            aria-hidden
            className="text-lv-success mt-1 size-4 shrink-0"
            strokeWidth={3}
          />
          <span>{line}</span>
        </li>
      ))}
    </ul>
  );
}
