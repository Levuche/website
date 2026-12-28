import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import {
  GALLERY,
  HOME_SECTIONS,
  galleryEntry,
  galleryInfo,
} from '@/lib/gallery';
import { cn } from '@/lib/utils';

/**
 * The home page's sections as plain HTML, drawn on the server: each name,
 * linking to its page in the gallery, with what it is for, and the link to
 * every section. HomeShowcaseLazy shows it until the previews load, so the
 * names and links are in the page's HTML (website#330). No preview is
 * drawn here: drawn on the server, they made the Worker fail (error 1102).
 */
export function HomeShowcaseList() {
  const entries = HOME_SECTIONS.flatMap((id) => {
    const entry = galleryEntry(id);
    return entry ? [entry] : [];
  });
  return (
    <div className="flex flex-col gap-8" data-testid="home-showcase-list">
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-6 p-0">
        {entries.map((entry) => (
          <li key={entry.id} className="flex min-w-0 flex-col gap-1">
            <h3 className="text-lead m-0 font-bold">
              <Link
                href={`/components/${entry.id}`}
                prefetch={false}
                className="text-lv-text underline-offset-4 hover:underline"
              >
                {entry.name}
              </Link>
            </h3>
            <p className="text-lv-text-2 text-small m-0">
              {galleryInfo(entry.id)?.summary}
            </p>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link
          href="/components"
          prefetch={false}
          className={cn(buttonVariants({ variant: 'outline' }), 'no-underline')}
        >
          {`See all ${GALLERY.length} sections`}
        </Link>
        <Link href="/agents" className="text-lv-link font-semibold">
          Or have your AI assistant build your page
        </Link>
      </div>
    </div>
  );
}
