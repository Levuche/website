import {
  FEE_COLUMNS,
  formatMinor,
  splitForExample,
  type FeeSchedule,
} from '@/lib/fees';
import { FALLBACK_FEE_NOTE } from '@/lib/fee-fallback';
import { SELLER_FEE_WITH_REFUND, SELLER_FEE_YEAR } from '@/lib/seller-fee';

/**
 * The worked-example table on /fees: one row per example price from the
 * fee schedule (src/lib/fees.ts). No number is written here. Each row
 * carries its figures in minor units as data attributes, which
 * e2e/fees.spec.ts compares with kit's `feeSplit`. `fallback` marks the
 * one-row table from src/lib/fee-fallback.ts, shown when the app's schedule
 * can't be read; it says Stripe's part is for a US card.
 */
export function FeeExamples({
  schedule,
  fallback = false,
}: {
  schedule: FeeSchedule | null;
  fallback?: boolean;
}) {
  return (
    <section
      aria-labelledby="examples"
      data-fee-examples
      data-fee-fallback={fallback ? '' : undefined}
      className="flex flex-col gap-3"
    >
      <h2 id="examples" className="text-h3 mt-2.5 mb-0 scroll-mt-4">
        Worked examples
      </h2>
      <p className="text-body m-0" data-seller-fee>
        {SELLER_FEE_WITH_REFUND}
      </p>
      {SELLER_FEE_YEAR ? (
        <p className="text-body m-0" data-seller-fee-year>
          {SELLER_FEE_YEAR}
        </p>
      ) : null}
      {schedule ? (
        <>
          {/* Focusable, so a keyboard can scroll it on a narrow screen. */}
          <div
            role="region"
            aria-labelledby="examples"
            tabIndex={0}
            className="border-lv-line rounded-card overflow-x-auto border"
          >
            <table className="text-body w-full min-w-120 border-collapse tabular-nums">
              <caption className="sr-only">
                What the buyer pays, Levuche’s fee, Stripe’s card fee and what
                you get, for example prices
              </caption>
              <thead>
                <tr className="bg-lv-surface-2">
                  {FEE_COLUMNS.map((label) => (
                    <th
                      key={label}
                      scope="col"
                      className="text-ui px-4 py-3 text-right font-semibold first:text-left"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {schedule.examples.map((amount) => {
                  const row = splitForExample(amount, schedule);
                  const cells = [
                    row.buyerPays,
                    row.levucheFee,
                    row.stripeFee,
                    row.youGet,
                  ];
                  return (
                    <tr
                      key={amount}
                      data-fee-row
                      data-currency={schedule.currency.toUpperCase()}
                      data-amount={row.buyerPays}
                      data-fee={row.levucheFee}
                      data-stripe={row.stripeFee}
                      data-net={row.youGet}
                      className="border-lv-line border-t"
                    >
                      {cells.map((value, i) =>
                        i === 0 ? (
                          <th
                            key={i}
                            scope="row"
                            className="px-4 py-3 text-left font-semibold"
                          >
                            {formatMinor(value, schedule.currency)}
                          </th>
                        ) : (
                          <td key={i} className="px-4 py-3 text-right">
                            {formatMinor(value, schedule.currency)}
                          </td>
                        )
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {fallback ? (
            <p className="text-lv-text-2 text-body m-0" data-fee-fallback-note>
              {FALLBACK_FEE_NOTE}
            </p>
          ) : null}
        </>
      ) : (
        <p role="note" className="text-lv-text-2 text-body m-0">
          The worked examples can’t be shown right now. Try again in a minute.
        </p>
      )}
    </section>
  );
}
