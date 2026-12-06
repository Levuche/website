import Link from 'next/link';
import { galleryEntry } from '@/lib/gallery';
import { EXAMPLE_COUNT, examplesUsing, isLinkSection } from '@/lib/section-use';

/** How many example links show before "and N more". */
const SHOWN = 6;

const text = 'text-lv-text-2 text-body m-0 leading-relaxed';

/**
 * How a section gets onto a page, what a link-only one shows on the live
 * page, and the example pages that use it (#206). All generated: the editor's
 * steps stay in the editing guide, which this links instead of repeating.
 */
export function SectionUse({ id }: { id: string }) {
  const entry = galleryEntry(id);
  if (!entry) return null;
  const linkOnly = isLinkSection(id);
  const used = examplesUsing(id);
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
            On your live page it shows its cover and a link out. What the other
            site shows inside a page (a player, a calendar or a booking form)
            appears in the editor only, because live pages run no scripts and
            load nothing from another site until a visitor chooses to go there.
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
      <p className={text} data-example-use>
        {used.length ? (
          <>
            Used in {used.length} of our {EXAMPLE_COUNT} example pages, such as{' '}
            {used.slice(0, SHOWN).map((example, i, shown) => (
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
            None of our {EXAMPLE_COUNT} example pages uses it yet.{' '}
            <Link
              href="/examples"
              className="text-lv-link underline underline-offset-2"
            >
              See the example pages
            </Link>
            .
          </>
        )}
      </p>
    </section>
  );
}
