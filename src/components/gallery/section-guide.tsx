import Link from 'next/link';
import { galleryEntry, galleryInfo } from '@/lib/gallery';
import { goalTitle, guideFor } from '@/lib/gallery-guide';

function Part({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <h3 className="text-body m-0 font-bold">{title}</h3>
      {children}
    </div>
  );
}

const text = 'text-lv-text-2 text-small m-0 leading-relaxed';

/**
 * What a section is for, on its page: when it earns its place, the goals it
 * helps with, a tip, sections that go well with it, and what it loads and
 * how it works with a keyboard and a screen reader (from its BLOCKS entry).
 */
export function SectionGuide({ id }: { id: string }) {
  const guide = guideFor(id);
  const info = galleryInfo(id);
  const related = guide.related.flatMap((other) => {
    const entry = galleryEntry(other);
    return entry ? [entry] : [];
  });
  return (
    <section
      aria-labelledby="purpose"
      className="bg-lv-surface border-lv-line rounded-card flex flex-col gap-5 border p-5 sm:p-6"
    >
      <h2 id="purpose" className="text-lead m-0 font-bold">
        What it’s for
      </h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {guide.goodFor.length ? (
          <Part title="Good for">
            <ul className={`${text} flex list-disc flex-col gap-1 pl-5`}>
              {guide.goodFor.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Part>
        ) : null}
        {guide.goals.length ? (
          <Part title="Helps you">
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {guide.goals.map((goal) => (
                <li
                  key={goal}
                  className="bg-lv-accent-soft text-lv-on-accent-soft text-small rounded-full px-3 py-1 font-semibold"
                >
                  {goalTitle(goal)}
                </li>
              ))}
            </ul>
          </Part>
        ) : null}
        {guide.tip ? (
          <Part title="Tip">
            <p className={text}>{guide.tip}</p>
          </Part>
        ) : null}
        {related.length ? (
          <Part title="Goes well with">
            <ul className="text-small m-0 flex list-none flex-col gap-1 p-0">
              {related.map((entry) => (
                <li key={entry.id}>
                  <Link
                    href={`/components/${entry.id}`}
                    prefetch={false}
                    className="text-lv-link font-semibold"
                  >
                    {entry.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Part>
        ) : null}
      </div>
      {info ? (
        <div className="border-lv-line grid gap-6 border-t pt-5 md:grid-cols-2">
          <Part title="Privacy">
            <p className={text}>{info.privacy.reason}</p>
          </Part>
          <Part title="Accessibility">
            <p className={text}>
              <strong>With a keyboard:</strong> {info.accessibility.keyboard}
            </p>
            <p className={text}>
              <strong>With a screen reader:</strong>{' '}
              {info.accessibility.screenReader}
            </p>
          </Part>
        </div>
      ) : null}
    </section>
  );
}
