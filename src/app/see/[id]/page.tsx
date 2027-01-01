import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { loadPageWords } from '@levuche/ui';
import '@/components/home/home.css';
import '@/components/start/start.css';
import { homeFonts } from '@/app/home-fonts';
import { INDIA_FONTS } from '@/app/india/fonts';
import { LevucheIcon } from '@/components/logo';
import { SeePage } from '@/components/start/see-page';
import { packFor } from '@/lib/india';
import { meetFor } from '@/lib/start/meet';
import { isName, pageIn, readKept } from '@/lib/start/shared';
import { takePage } from '@/lib/start/shelf';
import { cn } from '@/lib/utils';

/*
 * A private link to a page someone is making on /start. It is for them and
 * whoever they send it to: no search engine lists it, it says it isn't online
 * yet, only their own number and links open, and it goes away by itself.
 */
export const dynamic = 'force-dynamic';

// Plain links from here, so the next page starts afresh: going Back to this
// one must not find the visit counter and ad tags still running.
const CONTACT = '/contact';

export const metadata: Metadata = {
  title: 'A page in the making',
  description: 'A private link to a page made on Levuche.',
  robots: { index: false, follow: false, nocache: true },
  // The address is the key: it goes to no other site.
  referrer: 'no-referrer',
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const kept = isName(id) ? readKept(await takePage(id)) : null;
  if (!kept) notFound();
  const niche = await meetFor(kept.page, kept.language);
  const demo = await pageIn(kept.page);
  if (!demo) notFound();
  const pack = packFor(kept.language);
  const fonts = pack && INDIA_FONTS[pack.language];
  const words =
    pack && pack.language !== 'en'
      ? (pack.sections ?? (await loadPageWords(pack.language)))
      : undefined;
  return (
    <div
      data-lv="light"
      className={cn('lv-home st-see', homeFonts, fonts?.className)}
    >
      <header className="st-see-bar">
        <LevucheIcon size={26} title="Levuche" />
        <p>This page isn’t online yet. Its maker shared it with you.</p>
        <a href={kept.language ? `/start/${kept.language}` : '/start'}>
          Make yours
        </a>
      </header>
      <main id="main-content" tabIndex={-1} className="outline-none">
        <SeePage demo={demo} niche={niche} words={words} />
      </main>
      <footer className="st-foot">
        <p>
          Words and prices here can still be examples. Something wrong with it?{' '}
          <a href={CONTACT}>Tell us</a>
        </p>
      </footer>
    </div>
  );
}
