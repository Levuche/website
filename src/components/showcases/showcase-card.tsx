import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { RELATIONSHIPS, type Showcase } from '@/lib/showcase-data';
import { ShowcasePicture } from './picture';

/**
 * A showcase in the gallery: its cover, title (the link: the whole card is
 * pressable through its ::after), summary, brand and relationship badge.
 */
export function ShowcaseCard({
  item,
  href,
  draft = false,
}: {
  item: Showcase;
  href: string;
  draft?: boolean;
}) {
  return (
    <article
      data-testid="showcase-card"
      className="bg-lv-surface border-lv-line rounded-card focus-within:outline-lv-focus relative flex min-w-0 flex-col overflow-hidden border shadow-sm transition-shadow focus-within:outline-2 focus-within:outline-offset-2 hover:shadow-md"
    >
      <div className="bg-lv-surface-2 aspect-[16/10] overflow-hidden">
        {item.coverImage ? (
          <ShowcasePicture
            src={item.coverImage}
            alt=""
            size={item.imageSizes[item.coverImage]}
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            className="h-full object-cover object-top"
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={
              item.relationship === 'our-product' ? 'success' : 'warning'
            }
          >
            {RELATIONSHIPS[item.relationship]}
          </Badge>
          {draft ? <Badge variant="outline">Draft</Badge> : null}
        </div>
        <h2 className="text-h4 m-0 break-words">
          <Link
            href={href}
            className="text-lv-text after:absolute after:inset-0 focus-visible:outline-none"
          >
            {item.title}
          </Link>
        </h2>
        {item.summary ? (
          <p className="text-small text-lv-text-2 m-0 break-words">
            {item.summary}
          </p>
        ) : null}
        {item.brandName ? (
          <p className="text-caption text-lv-text-3 m-0 mt-auto pt-1 font-semibold break-words">
            {item.brandName}
          </p>
        ) : null}
      </div>
    </article>
  );
}
