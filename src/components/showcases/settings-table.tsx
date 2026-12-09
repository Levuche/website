/**
 * A two-column table of settings ([label, value] rows). It scrolls
 * sideways inside its own box on a small screen, never the page.
 */
export function SettingsTable({
  rows,
  caption,
}: {
  rows?: unknown;
  caption?: unknown;
}) {
  const list = Array.isArray(rows)
    ? rows.flatMap((row) =>
        Array.isArray(row) && row.length >= 2
          ? [[cell(row[0]), cell(row[1])] as const]
          : []
      )
    : [];
  if (!list.length) return null;
  return (
    <div
      data-testid="showcase-settings"
      role="region"
      aria-label={typeof caption === 'string' && caption ? caption : 'Settings'}
      tabIndex={0}
      className="lv-settings border-lv-border focus-visible:outline-lv-focus rounded-card my-6 max-w-full overflow-x-auto border focus-visible:outline-2"
    >
      <table className="m-0 w-full min-w-[420px] border-collapse text-left">
        {typeof caption === 'string' && caption ? (
          <caption className="text-small text-lv-text-2 px-4 pt-3 text-left">
            {caption}
          </caption>
        ) : null}
        <thead>
          <tr className="border-lv-border bg-lv-surface border-b">
            <th
              scope="col"
              className="text-small text-lv-text px-4 py-2.5 font-bold"
            >
              Setting
            </th>
            <th
              scope="col"
              className="text-small text-lv-text px-4 py-2.5 font-bold"
            >
              Value
            </th>
          </tr>
        </thead>
        <tbody>
          {list.map(([label, value], i) => (
            <tr key={i} className="border-lv-border border-b last:border-b-0">
              <th
                scope="row"
                className="text-small text-lv-text px-4 py-2.5 align-top font-semibold"
              >
                {label}
              </th>
              <td className="text-small text-lv-text-2 px-4 py-2.5 align-top break-words">
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function cell(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}
