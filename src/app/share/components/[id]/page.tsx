import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ShareSection } from '@/components/gallery/share-frame';
import { LevucheIcon } from '@/components/logo';
import { GALLERY, galleryEntry, galleryInfo } from '@/lib/gallery';
import { goalTitle, guideFor } from '@/lib/gallery-guide';

type Params = { id: string };

export function generateStaticParams(): Params[] {
  return GALLERY.map((entry) => ({ id: entry.id }));
}

export const dynamicParams = false;

/** Never in search: it's only the frame a share picture is taken from. */
export const metadata: Metadata = {
  title: 'Share picture',
  robots: { index: false, follow: false },
};

/** A name, or one word of it, too long for its half at the larger size. */
const longName = (name: string) =>
  name.length > 16 || name.split(' ').some((word) => word.length > 12);

/**
 * The 1200x630 frame a section page's share picture is photographed from:
 * the section's name, what it does and its goals on the left, the section
 * itself, as a creator's page draws it, on the right. Made into
 * public/og/components/<id>.png by scripts/share-images/sections.mjs.
 */
export default async function ShareFrame({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const entry = galleryEntry(id);
  if (!entry) notFound();
  const guide = guideFor(id);
  return (
    <div
      data-share-frame={id}
      className="fixed inset-0 z-[100] flex overflow-hidden"
      style={{
        width: 1200,
        height: 630,
        background: 'linear-gradient(135deg, #24257A 0%, #1a1b5c 100%)',
        color: '#fff',
      }}
    >
      {/* Only the frame is photographed: no cookie banner over it, and no
          space kept for a scrollbar at its right edge. */}
      <style>
        {
          'html{scrollbar-gutter:auto;overflow:hidden}.lv-cookie-banner{display:none!important}'
        }
      </style>
      <div className="flex w-[600px] flex-col justify-between py-16 pr-6 pl-[72px]">
        <div className="flex items-center gap-3">
          <LevucheIcon size={52} title="" />
          <span className="text-[34px] font-bold tracking-tight">levuche</span>
        </div>
        <div className="flex flex-col gap-5">
          <p
            className="m-0 text-[22px] font-semibold tracking-wide uppercase"
            style={{ color: '#FFB627' }}
          >
            Section for your page
          </p>
          <h1
            className="m-0 leading-[1.05] font-bold"
            style={{ fontSize: longName(entry.name) ? 60 : 72 }}
          >
            {entry.name}
          </h1>
          <p
            className="m-0 line-clamp-3 text-[28px] leading-snug"
            style={{ color: '#C9CBF2' }}
          >
            {galleryInfo(id)?.summary}.
          </p>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {guide.goals.slice(0, 3).map((goal) => (
            <li
              key={goal}
              className="rounded-full px-4 py-1.5 text-[20px] font-semibold"
              style={{ background: '#FFB627', color: '#24257A' }}
            >
              {goalTitle(goal)}
            </li>
          ))}
        </ul>
      </div>
      <div
        className="flex flex-1 items-center justify-center"
        style={{ background: '#F4F4FB' }}
      >
        <ShareSection id={id} settings={entry.sample} name={entry.name} />
      </div>
    </div>
  );
}
