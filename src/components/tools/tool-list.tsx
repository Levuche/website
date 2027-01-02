import Link from 'next/link';
import { ToolPicture } from '@/components/tools/tool-picture';
import type { ToolPage } from '@/lib/tools/pages';
import { toolPath } from '@/lib/tools/paths';
import { cn } from '@/lib/utils';

/** A few free tools, each with its picture and its line. */
export function ToolList({
  tools,
  className,
}: {
  tools: readonly ToolPage[];
  className?: string;
}) {
  return (
    <ul className={cn('m-0 flex list-none flex-col gap-5 p-0', className)}>
      {tools.map((tool) => (
        <li
          key={tool.slug}
          className="group relative grid grid-cols-[112px_minmax(0,1fr)] items-center gap-4"
        >
          <ToolPicture tool={tool} className="rounded-tile aspect-[7/5]" />
          <div>
            <Link
              href={toolPath(tool.slug)}
              className="text-lead text-lv-text font-semibold no-underline group-hover:underline after:absolute after:inset-0"
            >
              {tool.name}
            </Link>
            <p className="text-body text-lv-text-2 m-0 mt-0.5">{tool.line}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
