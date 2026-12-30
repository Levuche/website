'use client';

import {
  useDeferredValue,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { KeepMade, MadePage, useMadePage } from '@/components/tools/made-page';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { goal } from '@/lib/goals';
import {
  answerTo,
  startOf,
  type Answer,
  type Calculator,
  type Field as FieldOf,
  type Line,
  type Once,
} from '@/lib/tools/calculator';
import { CALCULATORS, type ToolSlug } from '@/lib/tools/calculators';
import { TOOL_CURRENCIES, type ToolCurrency } from '@/lib/tools/money';
import { cn } from '@/lib/utils';

const CARD =
  'rounded-card flex min-w-0 flex-col p-5 sm:p-6 border border-transparent';
const TITLE = 'text-title m-0';
const ROW = 'mb-2.5 grid row-span-3 grid-rows-subgrid gap-1.5';
const WIDE = 'min-[360px]:col-span-2';

/**
 * A tool that answers with a price: the form, the answer and the page it
 * becomes, side by side on a computer, then the sum in words. It has an
 * answer from the start, changes it with each letter, and sends nothing
 * anywhere. `once` is Levuche's own price, for a sum that needs it, and
 * `children` goes beside the sum in words.
 */
export function ToolDesk({
  slug,
  currency: theirs,
  once,
  price,
  children,
}: {
  slug: ToolSlug;
  currency: ToolCurrency;
  once: Once;
  /** The same as this site shows it, or empty when it isn't known. */
  price: string;
  children: ReactNode;
}) {
  const calculator: Calculator = CALCULATORS[slug];
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [currency, setCurrency] = useState(
    calculator.currencies ? theirs : once.currency
  );
  const [name, setName] = useState('');
  const used = useRef(false);
  const answer = answerTo(calculator, typed, currency, once);
  // The page is the slow part, so it follows a letter behind the answer.
  const later = useDeferredValue({ recipe: answer.page, name });
  const panel = useRef<HTMLElement>(null);
  const [ready, bring] = useMadePage(answer.page, panel);

  // Two to a row: with an even number before it, Currency has a row to itself.
  const alone =
    calculator.fields.filter(({ wide }) => !wide).length % 2 === 0 ||
    Boolean(calculator.fields.at(-1)?.wide);

  const touched = () => {
    if (used.current) return;
    used.current = true;
    bring();
    goal('tool_used', { tool: slug });
  };
  const type = (id: string, value: string) => {
    touched();
    setTyped((was) => ({ ...was, [id]: value }));
  };

  return (
    <>
      <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
        <form
          aria-label={calculator.form}
          className={cn(CARD, 'bg-lv-surface border-lv-line gap-5')}
          onSubmit={(event) => event.preventDefault()}
        >
          {/* On a phone the answer is further down, so it is here as well. */}
          <div className="bg-lv-surface max-md:border-lv-line max-md:rounded-t-card z-10 flex items-baseline justify-between gap-4 max-md:sticky max-md:top-[var(--lv-header-h)] max-md:-mx-5 max-md:-mt-5 max-md:border-b max-md:px-5 max-md:py-3">
            <h2 className={TITLE}>{calculator.form}</h2>
            <span aria-hidden className="text-title font-bold md:hidden">
              {answer.big}
            </span>
          </div>
          {/* A row is a label, its box and its hint, so the boxes in it line up
              whatever wraps. */}
          <div className="grid gap-x-4 gap-y-1.5 min-[360px]:grid-cols-2">
            {calculator.fields.map((field) => (
              <ToolField
                key={field.id}
                field={field}
                sign={TOOL_CURRENCIES[currency].sign}
                value={typed[field.id] ?? startOf(field, currency)}
                onChange={(value) => type(field.id, value)}
              />
            ))}
            {calculator.currencies ? (
              <CurrencyField
                wide={alone}
                value={currency}
                onChange={(next) => {
                  touched();
                  setCurrency(next);
                  // An amount in one currency means nothing in another.
                  setTyped((was) =>
                    Object.fromEntries(
                      Object.entries(was).filter(
                        ([id]) =>
                          calculator.fields.find((one) => one.id === id)
                            ?.kind !== 'money'
                      )
                    )
                  );
                }}
              />
            ) : null}
          </div>
          <Field className="border-lv-line mt-auto border-t pt-5">
            <FieldLabel htmlFor="made-name">{calculator.name}</FieldLabel>
            <Input
              id="made-name"
              value={name}
              maxLength={60}
              autoComplete="organization"
              aria-describedby="made-about"
              onChange={(event) => {
                touched();
                setName(event.target.value);
              }}
            />
            <FieldDescription id="made-about">
              For the page. Leave it empty to look first.
            </FieldDescription>
          </Field>
        </form>

        <AnswerCard answer={answer} tool={slug} />

        <section
          ref={panel}
          aria-labelledby="made-title"
          data-lv="light"
          className={cn(
            CARD,
            'items-center gap-5 md:max-xl:col-span-2 md:max-xl:grid md:max-xl:grid-cols-2 md:max-xl:gap-x-10'
          )}
          style={{
            background: calculator.panel.ground,
            color: calculator.panel.ink,
          }}
        >
          <h2
            id="made-title"
            className={cn(TITLE, 'w-full md:max-xl:self-end')}
          >
            {calculator.preview}
          </h2>
          <div
            className="rounded-t-[1.75rem] border-[6px] border-b-0 md:max-xl:row-span-2 md:max-xl:justify-self-center"
            style={{ borderColor: calculator.panel.ink }}
          >
            <div className="overflow-hidden rounded-t-[1.4rem]">
              <MadePage {...later} ready={ready} />
            </div>
          </div>
          <div className="mt-auto flex w-full flex-col gap-3 text-center md:max-xl:mt-0 md:max-xl:self-start">
            <KeepMade
              recipe={answer.page}
              name={name}
              ready={ready}
              tool={slug}
            />
            <p className="text-body m-0">
              {price
                ? `Free to build. ${price} once when you publish.`
                : 'Free to build. You pay once, when you publish.'}
            </p>
          </div>
        </section>
      </div>

      <div className="mt-section grid gap-x-16 gap-y-8 lg:grid-cols-2">
        {children}
        <ol className="m-0 list-none p-0">
          {answer.steps.map((step, at) => {
            const last = at === answer.steps.length - 1;
            return (
              <li
                key={step.title}
                className={cn(
                  'border-lv-line grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 py-4',
                  !last && 'border-b'
                )}
              >
                <span className="text-lead font-semibold">{step.title}</span>
                <span
                  className={cn(
                    'font-semibold tabular-nums',
                    last ? 'text-title' : 'text-lead'
                  )}
                >
                  {step.value}
                </span>
                <span className="text-body text-lv-text-2 col-start-1">
                  {step.how}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}

function CurrencyField({
  wide,
  value,
  onChange,
}: {
  wide: boolean;
  value: ToolCurrency;
  onChange: (value: ToolCurrency) => void;
}) {
  return (
    <Field className={cn(ROW, wide && WIDE)}>
      <FieldLabel htmlFor="tool-currency" className="self-end">
        Currency
      </FieldLabel>
      <NativeSelect
        id="tool-currency"
        className="pr-8"
        value={value}
        onChange={(event) => onChange(event.target.value as ToolCurrency)}
      >
        {Object.entries(TOOL_CURRENCIES).map(([id, { sign, name }]) => (
          <NativeSelectOption key={id} value={id}>
            {sign} {name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  );
}

/** One question of the form, with its sign before it or its unit after. */
function ToolField({
  field,
  sign,
  value,
  onChange,
}: {
  field: FieldOf;
  sign: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = `tool-${field.id}`;
  const unit = useId();
  const hint = useId();
  const about =
    [field.unit && unit, field.hint && hint].filter(Boolean).join(' ') ||
    undefined;
  if (field.kind === 'tick')
    return (
      <Field orientation="horizontal" className={cn('gap-3', WIDE)}>
        <input
          id={id}
          type="checkbox"
          checked={value === 'yes'}
          onChange={(event) => onChange(event.target.checked ? 'yes' : 'no')}
          className="accent-lv-primary size-[22px] shrink-0"
        />
        <FieldLabel htmlFor={id} className="flex min-h-11 items-center">
          {field.label}
        </FieldLabel>
      </Field>
    );
  const side =
    'text-lv-text-3 text-body pointer-events-none absolute inset-y-0 flex items-center';
  return (
    <Field className={cn(ROW, field.wide && WIDE)}>
      <FieldLabel htmlFor={id} className="self-end">
        {field.label}
      </FieldLabel>
      {field.kind === 'choice' ? (
        <NativeSelect
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {field.options?.map(([option, label]) => (
            <NativeSelectOption key={option} value={option}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ) : (
        <div className="relative">
          {field.kind === 'money' ? (
            <span aria-hidden className={cn(side, 'left-3.5')}>
              {sign}
            </span>
          ) : null}
          <Input
            id={id}
            value={value}
            maxLength={field.kind === 'words' ? 60 : 16}
            inputMode={field.kind === 'words' ? undefined : 'decimal'}
            autoComplete="off"
            aria-describedby={about}
            onChange={(event) => onChange(event.target.value)}
            className={cn(
              field.kind === 'money' && 'pl-8',
              field.unit === '%' && 'pr-9',
              field.unit && field.unit !== '%' && 'pr-[4.75rem]'
            )}
          />
          {field.unit ? (
            <span id={unit} className={cn(side, 'right-3.5')}>
              {field.unit}
            </span>
          ) : null}
        </div>
      )}
      {field.hint ? (
        <FieldDescription id={hint}>{field.hint}</FieldDescription>
      ) : null}
    </Field>
  );
}

/** The bar's shades on navy, the lightest first. Theirs is the amber one. */
const SHADES = ['bg-white', 'bg-white/70', 'bg-white/45', 'bg-white/25'];

function shaded(lines: readonly Line[]) {
  let next = 0;
  return lines.map((line) => ({
    ...line,
    shade: line.yours ? 'bg-lv-accent' : SHADES[next++ % SHADES.length],
  }));
}

function AnswerCard({ answer, tool }: { answer: Answer; tool: string }) {
  const [copied, setCopied] = useState('');
  const parts = shaded(answer.parts ?? []);
  const whole = parts.reduce((sum, { amount }) => sum + amount, 0);
  const bars = shaded(answer.bars ?? []);
  const longest = Math.max(1, ...bars.map(({ amount }) => amount));
  return (
    <section
      aria-label="Your answer"
      data-lv="dark"
      className={cn(CARD, 'bg-lv-brand text-white')}
    >
      <div aria-live="polite" aria-atomic="true">
        <h2 className="text-lead m-0 font-semibold">{answer.label}</h2>
        <p className="text-display m-0 mt-2 leading-none font-bold [overflow-wrap:anywhere] tabular-nums">
          {answer.big}
        </p>
        <p className="text-lead m-0 mt-3">{answer.under}</p>
      </div>

      {parts.length ? (
        <>
          <div
            aria-hidden
            className="rounded-tile mt-6 flex h-12 gap-[3px] overflow-hidden"
          >
            {whole ? (
              parts.map(({ label, amount, shade }) =>
                amount ? (
                  <span
                    key={label}
                    className={cn('min-w-1', shade)}
                    style={{ flexGrow: amount / whole, flexBasis: 0 }}
                  />
                ) : null
              )
            ) : (
              <span className="flex-1 bg-white/25" />
            )}
          </div>
          <ul className="text-body m-0 mt-3 list-none p-0">
            {parts.map(({ label, value, shade }) => (
              <li key={label} className="flex items-center gap-3 py-1.5">
                <span
                  aria-hidden
                  className={cn('size-3 shrink-0 rounded-[4px]', shade)}
                />
                <span className="flex-1">{label}</span>
                <span className="font-semibold tabular-nums">{value}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {bars.length ? (
        <ul className="text-body m-0 mt-6 flex list-none flex-col gap-4 p-0">
          {bars.map(({ label, amount, value, shade }) => (
            <li key={label} className="flex flex-col gap-1.5">
              <span className="flex justify-between gap-4">
                <span>{label}</span>
                <span className="font-semibold tabular-nums">{value}</span>
              </span>
              <span
                aria-hidden
                className={cn('h-7 min-w-1.5 rounded-lg', shade)}
                style={{ width: `${(amount / longest) * 100}%` }}
              />
            </li>
          ))}
        </ul>
      ) : null}

      {answer.rows?.length ? (
        <dl className="text-body m-0 mt-3 border-t border-white/25 pt-3">
          {answer.rows.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-4 py-1.5">
              <dt>{label}</dt>
              <dd className="m-0 font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <p className="text-body m-0 mt-4 mb-6 border-t border-white/25 pt-4 leading-relaxed">
        {answer.note}
      </p>
      <Button
        variant="outline"
        className="mt-auto w-full border-white/60 text-white hover:border-white"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(answer.copy);
            setCopied(answer.copy);
            goal('tool_copied', { tool });
          } catch {
            // Copying is not allowed here: the answer is still on screen.
          }
        }}
      >
        {copied === answer.copy ? 'Copied' : answer.copyLabel}
      </Button>
      <span role="status" className="sr-only">
        {copied === answer.copy ? 'Copied' : ''}
      </span>
    </section>
  );
}
