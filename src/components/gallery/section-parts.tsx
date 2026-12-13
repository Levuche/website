import { galleryEntry } from '@/lib/gallery';
import { partExample, sectionParts } from '@/lib/section-parts';

const text = 'text-lv-text-2 text-body m-0 leading-relaxed';

/**
 * A section's part names, on its page (website#471): what its custom style
 * can reach by name, from `blockParts` in @levuche/ui, with an example.
 */
export function SectionParts({ id }: { id: string }) {
  const entry = galleryEntry(id);
  if (!entry) return null;
  const parts = sectionParts(id);
  return (
    <section
      aria-labelledby="section-parts"
      data-section-parts
      className="max-w-form flex flex-col gap-3"
    >
      <h2 id="section-parts" className="text-lead m-0 font-bold">
        Style its parts
      </h2>
      <p className={text}>
        For a detail no setting covers, open the section’s{' '}
        <strong>Custom style (advanced)</strong> in the editor and reach a part
        by its name, such as:
      </p>
      <pre className="bg-lv-surface border-lv-line rounded-card text-small m-0 overflow-x-auto border p-3">
        <code>{partExample(parts)}</code>
      </pre>
      <p className={text}>
        These names stay the same from one release to the next, and the same
        part has the same name in every section.
      </p>
      <dl className="text-small m-0 grid gap-x-4 gap-y-2 sm:grid-cols-[auto_1fr]">
        {parts.map((part) => (
          <div key={part.name} className="contents" data-part-name={part.name}>
            <dt className="font-semibold">
              <code>{part.name}</code>
            </dt>
            <dd className="text-lv-text-2 m-0">{part.what}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
