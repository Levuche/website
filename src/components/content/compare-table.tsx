import Link from 'next/link';
import type { CompareTool } from '@/lib/compare-tools';

const COLUMNS = [
  'Tool',
  'Price',
  'Free plan',
  'Fee on sales',
  'Your own domain',
  'Checked',
];

/**
 * Every tool the blog compares, side by side, each linking to its post
 * (src/lib/compare-tools.ts). Scrolls sideways inside its own box on a
 * narrow screen. Nothing with no rows.
 */
export function CompareTable({ tools }: { tools: CompareTool[] }) {
  if (tools.length === 0) return null;
  return (
    <section
      aria-labelledby="compare-table"
      className="flex min-w-0 flex-col gap-4"
      data-compare-table
    >
      <h2 id="compare-table" className="text-h3 m-0">
        Side by side
      </h2>
      <div
        className="border-lv-line rounded-card overflow-x-auto border"
        role="region"
        aria-labelledby="compare-table"
        tabIndex={0}
      >
        <table className="text-body w-full min-w-220 border-collapse">
          <thead>
            <tr className="text-lv-text-3 text-left">
              {COLUMNS.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="px-4 py-3 font-semibold"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-lv-text-2">
            {tools.map((tool) => (
              <tr key={tool.name} className="border-lv-line border-t align-top">
                <th
                  scope="row"
                  className="text-lv-text px-4 py-3 text-left font-semibold whitespace-nowrap"
                >
                  {tool.href ? (
                    <Link
                      href={tool.href}
                      prefetch={false}
                      className="text-lv-link underline underline-offset-2"
                    >
                      {tool.name}
                    </Link>
                  ) : (
                    tool.name
                  )}
                </th>
                {[tool.price, tool.free, tool.fee, tool.domain].map(
                  (value, i) => (
                    <td key={COLUMNS[i + 1]} className="px-4 py-3">
                      {value || 'Not checked'}
                    </td>
                  )
                )}
                <td className="px-4 py-3 whitespace-nowrap">{tool.checked}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-lv-text-2 text-small max-w-form m-0 leading-relaxed">
        We make Levuche. Prices are in US dollars unless another currency is
        shown, read on each tool’s own site on the day shown, and card fees come
        on top. They can change, so check before you decide.
      </p>
    </section>
  );
}
