import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleHtml } from '@/components/article-html';
import { FeeExamples } from '@/components/fee-examples';
import { LegalShell } from '@/components/legal-shell';
import { NotKept } from '@/components/not-kept';
import { contactForLegalPage } from '@/lib/contact';
import { getLegalDoc } from '@/lib/content';
import { fallbackFeeSchedule, getFeeSchedule } from '@/lib/fees';
import { getLegalPage, legalAnchors } from '@/lib/legal';
import { legalTextHash, readLegalDoc } from '@/lib/legal-doc';
import { renderMarkdown } from '@/lib/markdown';
import { NOT_FOUND_METADATA, pageMetadata } from '@/lib/metadata';
import { site } from '@/lib/site';

// The text comes from Buildbase on each request (cached by the SDK client
// and cleared by the content webhook), so a build never calls Buildbase.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getLegalPage((await params).slug);
  // Any other top-level address lands here and is a 404 (website#358).
  if (!page) return NOT_FOUND_METADATA;
  return pageMetadata({
    path: `/${page.slug}`,
    title: page.title,
    description: page.description,
    image: `/og/${page.slug}.png`,
  });
}

function formatDate(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString('en-GB', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      });
}

/**
 * One legal or trust page. Its text is the published Buildbase doc
 * `legal/<slug>` (Content, Docs, Markdown). Until that doc is published the
 * page says the text is being written and gives the contact address.
 *
 * The version line (version and effective date) comes from the doc's front
 * matter (src/lib/legal-doc.ts). The body carries the SHA-256 of its text,
 * which e2e/legal-versions.spec.ts checks against content/legal-versions.json.
 * /fees adds the worked examples from the fee schedule (src/lib/fees.ts),
 * or one $20 example when the app can't answer (src/lib/fee-fallback.ts).
 */
export default async function LegalPage({ params }: Props) {
  const page = getLegalPage((await params).slug);
  if (!page) notFound();

  const [entry, liveSchedule] = await Promise.all([
    getLegalDoc(page.slug),
    page.slug === 'fees' ? getFeeSchedule() : Promise.resolve(null),
  ]);
  // When the app's schedule can't be read, /fees shows one $20 example
  // (src/lib/fee-fallback.ts) in place of an error.
  const schedule = liveSchedule ?? fallbackFeeSchedule();
  const doc = entry ? readLegalDoc(entry.content) : null;
  const body = doc
    ? renderMarkdown(doc.body, { bareIds: legalAnchors(page.slug) })
    : null;
  const hash = doc && body?.html ? await legalTextHash(doc.body) : null;
  const version = doc?.version ?? null;
  const effective = formatDate(version?.effective);
  const updated = formatDate(entry?.updatedAt);
  if (body?.html && !version) {
    console.warn(
      `Legal page ${page.slug}: its doc has no version and effective date (front matter).`
    );
  }

  const address = contactForLegalPage(page.slug);

  // Without its text (or, on /fees, the app's schedule) the page may only be
  // missing it for now, so no copy of it is kept.
  const whole =
    Boolean(body?.html) && (page.slug !== 'fees' || liveSchedule !== null);

  return (
    <LegalShell slug={page.slug}>
      {whole ? null : <NotKept />}
      <article className="max-w-measure flex flex-col gap-4.5">
        <p className="text-lv-text-3 text-small m-0">
          {page.group} / {page.title}
        </p>
        <h1 className="text-h1 m-0">{entry?.title || page.title}</h1>
        {version && effective ? (
          <p
            data-legal-version={version.version}
            data-legal-effective={version.effective}
            className="text-lv-text-2 text-small m-0"
          >
            Version {version.version}, effective {effective}
          </p>
        ) : updated ? (
          <p className="text-lv-text-2 text-small m-0">
            Last updated {updated}
          </p>
        ) : null}
        <p className="text-lv-text-2 text-body m-0">
          Levuche is operated by{' '}
          <a href={site.owner.url} className="text-lv-link">
            {site.owner.name}
          </a>
          .
        </p>

        {body?.html ? (
          <div data-legal-body data-legal-hash={hash ?? undefined}>
            <ArticleHtml html={body.html} />
          </div>
        ) : (
          <p
            role="note"
            className="bg-lv-accent-soft text-lv-on-accent-soft rounded-tile text-body m-0 px-4 py-3 font-semibold"
          >
            This page is still being written. Until it is published, write to{' '}
            <a href={`mailto:${address}`} className="underline">
              {address}
            </a>{' '}
            with any question about it.
          </p>
        )}

        {page.slug === 'fees' && body?.html ? (
          <FeeExamples schedule={schedule} fallback={liveSchedule === null} />
        ) : null}

        <h2 id="contact" className="text-h3 mt-2.5 mb-0 scroll-mt-4">
          Contact
        </h2>
        <p className="text-lv-text-2 text-body m-0">
          <a href={`mailto:${address}`} className="text-lv-link">
            {address}
          </a>
          . {site.owner.name}, {site.owner.address}.
        </p>
      </article>
    </LegalShell>
  );
}
