import { drawScene } from '@/lib/home/scene';
import type { ToolPage } from '@/lib/tools/pages';
import { cn } from '@/lib/utils';

/** A tool's picture. The words beside it say what it is, so it says nothing. */
export function ToolPicture({
  tool: { art },
  className,
}: {
  tool: ToolPage;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'block overflow-hidden [&>svg]:block [&>svg]:size-full',
        className
      )}
      dangerouslySetInnerHTML={{
        __html: drawScene(art.things, art.scene, art.paint),
      }}
    />
  );
}
