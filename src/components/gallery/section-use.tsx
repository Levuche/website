import Link from 'next/link';
import { galleryEntry } from '@/lib/gallery';
import { isLinkSection, isPlayerSection } from '@/lib/link-sections';
import {
  answersNote,
  EXAMPLE_COUNT,
  examplesUsing,
  exampleUse,
  LIVE_PAGE_LINKS_OUT,
  LIVE_PAGE_PLAYS,
  variedExamples,
} from '@/lib/section-use';

/** How many example links show before "and N more". */
const SHOWN = 6;

const text = 'text-lv-text-2 text-body m-0 leading-relaxed';

/**
 * How a section gets onto a page, what a link-only one does on the live
 * page (a player plays there, a calendar or booking page links out), and
 * the example pages that use it (#206). All generated: the editor's
 * steps stay in the editing guide, which this links instead of repeating.
 */
export function SectionUse({ id }: { id: string }) {
  const entry = galleryEntry(id);
  if (!entry) return null;
  const linkOnly = isLinkSection(id);
  const used = examplesUsing(id);
  const use = exampleUse(id);
  const answers = answersNote(id);
  return (
    <section
      aria-labelledby="section-use"
      data-section-use
      className="max-w-form flex flex-col gap-3"
    >
      <h2 id="section-use" className="text-lead m-0 font-bold">
        Add it to your page
      </h2>
      {linkOnly ? (
        <>
          <p className={text}>
            Paste its link anywhere in the Levuche editor, or under{' '}
            <strong>Add a section</strong>, and the {entry.name} section is
            added for you. It isn’t in the list of sections to pick from.
          </p>
          <p className={text} data-live-page>
            {isPlayerSection(id) ? LIVE_PAGE_PLAYS : LIVE_PAGE_LINKS_OUT}
          </p>
        </>
      ) : (
        <p className={text}>
          In the Levuche editor, choose <strong>Add a section</strong>, then
          pick <strong>{entry.name}</strong>. It goes at the end of your page
          and opens, ready to fill in.
        </p>
      )}
      <p className={text}>
        The{' '}
        <Link
          href="/docs/guides/editing"
          className="text-lv-link underline underline-offset-2"
        >
          Editing your page guide
        </Link>{' '}
        has the steps to add, move, hide and remove sections.
      </p>
      {answers ? (
        <p className={text} data-answers-note>
          {answers.join(' ')} See{' '}
          <Link
            href="/docs/guides/answers"
            className="text-lv-link underline underline-offset-2"
          >
            Answers
          </Link>{' '}
          for reading and downloading them, and{' '}
          <Link
            href="/docs/guides/policies"
            className="text-lv-link underline underline-offset-2"
          >
            Your policies
          </Link>{' '}
          for the privacy policy your page needs.
        </p>
      ) : null}
      <p className={text} data-example-use>
        {use !== 'none' ? (
          <>
            {use === 'all'
              ? 'Used on every example page, such as'
              : `Used in ${used.length} of our ${EXAMPLE_COUNT} example pages, such as`}{' '}
            {variedExamples(id, SHOWN).map((example, i, shown) => (
              <span key={example.href}>
                {i === 0 ? '' : i === shown.length - 1 ? ' and ' : ', '}
                <Link
                  href={example.href}
                  className="text-lv-link underline underline-offset-2"
                >
                  {example.name}
                </Link>
              </span>
            ))}
            .
          </>
        ) : (
          <>
            To see how sections work together on a page, look at{' '}
            <Link
              href="/examples"
              className="text-lv-link underline underline-offset-2"
            >
              our example pages
            </Link>
            .
          </>
        )}
      </p>
    </section>
  );
}
