'use client';

import { PlusIcon, XIcon } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  readRows,
  writeRows,
  type Field,
  type Row,
} from '@/lib/tools/calculator';
import { cn } from '@/lib/utils';

const EMPTY: Row = {};

/** A list someone adds to: a small card for each line. */
export function RowsField({
  id,
  field: { label, columns = [], max = 12, add = 'Add another' },
  sign,
  value,
  onChange,
  className,
}: {
  id: string;
  field: Field;
  sign: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const rows = readRows(value);
  const list = useRef<HTMLOListElement>(null);
  const put = (next: readonly Row[]) => onChange(writeRows(next));
  // The box to type in next, once it is there.
  const reach = (at: number) =>
    requestAnimationFrame(() =>
      list.current?.children[at]?.querySelector('input')?.focus()
    );
  return (
    <fieldset className={cn('m-0 mb-2.5 min-w-0 border-0 p-0', className)}>
      <legend className="text-ui mb-2 p-0 font-semibold">{label}</legend>
      <ol ref={list} className="m-0 flex list-none flex-col gap-3 p-0">
        {rows.map((row, at) => (
          <li
            // A line has no name of its own: its place is all it has.
            key={at}
            className="border-lv-line rounded-tile grid grid-cols-[minmax(0,1fr)_auto] gap-x-1 border p-3"
          >
            <div
              className={cn(
                'grid min-w-0 items-end gap-2.5',
                columns.length > 1 && 'min-[360px]:grid-cols-2'
              )}
            >
              {columns.map((column) => {
                const box = `${id}-${at}-${column.id}`;
                const now = row[column.id] ?? '';
                const set = (next: string) =>
                  put(
                    rows.map((one, i) =>
                      i === at ? { ...one, [column.id]: next } : one
                    )
                  );
                if (column.kind === 'tick')
                  return (
                    <label
                      key={column.id}
                      htmlFor={box}
                      className="text-small flex min-h-11 cursor-pointer items-center gap-2.5"
                    >
                      <input
                        id={box}
                        type="checkbox"
                        checked={now === 'yes'}
                        onChange={(event) =>
                          set(event.target.checked ? 'yes' : '')
                        }
                        className="accent-lv-primary size-[22px] shrink-0"
                      />
                      {column.label}
                    </label>
                  );
                const money = column.kind === 'money';
                return (
                  <div
                    key={column.id}
                    className={cn(
                      'flex min-w-0 flex-col gap-1',
                      column.wide && 'col-span-full'
                    )}
                  >
                    <FieldLabel htmlFor={box} className="text-small">
                      {column.label}
                    </FieldLabel>
                    <div className="relative">
                      {money ? (
                        <span
                          aria-hidden
                          className="text-lv-text-3 text-body pointer-events-none absolute inset-y-0 left-3.5 flex items-center"
                        >
                          {sign}
                        </span>
                      ) : null}
                      <Input
                        id={box}
                        value={now}
                        maxLength={column.longest}
                        // A price can be words too: "Ask me".
                        inputMode={
                          column.kind === 'number' ? 'decimal' : undefined
                        }
                        autoComplete="off"
                        onChange={(event) => set(event.target.value)}
                        className={cn(money && 'pl-8')}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              aria-label={`Remove ${row[columns[0]?.id ?? ''] || `line ${at + 1}`}`}
              onClick={() => {
                put(rows.filter((_, i) => i !== at));
                reach(Math.max(0, at - 1));
              }}
              className="text-lv-text-2 hover:bg-lv-surface-2 focus-visible:outline-lv-focus rounded-tile -mt-1.5 -mr-1.5 grid size-11 cursor-pointer place-items-center border-0 bg-transparent focus-visible:outline-3"
            >
              <XIcon aria-hidden className="size-4" />
            </button>
          </li>
        ))}
      </ol>
      {rows.length < max ? (
        <Button
          variant="outline"
          className="mt-3"
          onClick={() => {
            put([...rows, EMPTY]);
            reach(rows.length);
          }}
        >
          <PlusIcon aria-hidden className="size-4" />
          {add}
        </Button>
      ) : (
        <p className="text-small text-lv-text-2 m-0 mt-3">
          That’s the most this list holds.
        </p>
      )}
    </fieldset>
  );
}
