'use client';

import dynamic from 'next/dynamic';
import {
  Fragment,
  useDeferredValue,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import {
  LinkCard,
  LinkCode,
  PrintLists,
  SignatureCard,
} from '@/components/tools/answer-extras';
import { KeepMade, MadePage, useMadePage } from '@/components/tools/made-page';
import type { Opened } from '@/components/tools/picture-field';
import { RowsField } from '@/components/tools/rows-field';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { goal } from '@/lib/goals';
import {
  answerTo,
  currencyFor,
  currencyIn,
  withFacts,
  startOf,
  type Answer,
  type Calculator,
  type Field as FieldOf,
  type Line,
  type Once,
} from '@/lib/tools/calculator';
import type { ToolSlug } from '@/lib/tools/calculators';
import type { Facts } from '@/lib/tools/facts';
import { TOOL_CURRENCIES, type ToolCurrency } from '@/lib/tools/money';
import { cn } from '@/lib/utils';

// Only the tools that work with pictures need these.
const PictureField = dynamic(() =>
  import('@/components/tools/picture-field').then((all) => all.PictureField)
);
const Sheets = dynamic(() =>
  import('@/components/tools/sheets').then((all) => all.Sheets)
);

const CARD =
  'rounded-card flex min-w-0 flex-col p-5 sm:p-6 border border-transparent';
const TITLE = 'text-title m-0';
const ROW = 'mb-2.5 grid row-span-3 grid-rows-subgrid gap-1.5';
const WIDE = 'min-[360px]:col-span-2';

/** An amount in one currency means nothing in another. */
const withoutMoney = (
  { fields }: Calculator,
  typed: Readonly<Record<string, string>>
) =>
  Object.fromEntries(
    Object.entries(typed).filter(
      ([id]) => fields.find((one) => one.id === id)?.kind !== 'money'
    )
  );

export type DeskProps = {
  currency: ToolCurrency;
  once: Once;
  /** The same as this site shows it, or empty when it isn't known. */
  price: string;
  facts: Facts;
  children: ReactNode;
};

/** The form of one tool, with its sum already in it (desks.tsx). */
export const deskOf = (slug: ToolSlug, sum: Calculator) =>
  function Desk(desk: DeskProps) {
    return <ToolDesk {...desk} slug={slug} sum={sum} />;
  };

/**
 * A free tool: the form, the answer and the page it
 * becomes, side by side on a computer, then the sum in words. It has an
 * answer from the start, changes it with each letter, and sends nothing
 * anywhere. `once` is Levuche's own price, for a sum that needs it, and
 * `children` goes beside the sum in words.
 */
function ToolDesk({
  slug,
  sum,
  currency: theirs,
  once,
  price,
  facts,
  children,
}: DeskProps & { slug: ToolSlug; sum: Calculator }) {
  const calculator = useMemo(() => withFacts(sum, facts), [sum, facts]);
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [picked, setCurrency] = useState(() =>
    currencyFor(calculator, theirs, once)
  );
  const currency = currencyIn(calculator, typed, picked);
  const [name, setName] = useState('');
  // A tool has one box for pictures at most.
  const [opened, setOpened] = useState<readonly Opened[]>([]);
  const pictures = useMemo(() => opened.map(({ canvas }) => canvas), [opened]);
  const used = useRef(false);
  // The same answer until something changes, so nothing is drawn twice.
  const answer = useMemo(
    () => answerTo(calculator, typed, currency, once, name, facts),
    [calculator, typed, currency, once, name, facts]
  );
  // The page is the slow part, so it follows a letter behind the answer.
  const later = useDeferredValue({ recipe: answer.page, name });
  const panel = useRef<HTMLElement>(null);
  const reader = useRef<HTMLButtonElement>(null);
  const [ready, bring] = useMadePage(answer.page, panel);

  // A list grows, so the answer and the page keep in view beside it.
  const long = calculator.fields.some(({ kind }) => kind === 'rows');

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
    const next = { ...typed, [id]: value };
    // Another country can mean other money.
    const same = currencyIn(calculator, next, picked) === currency;
    setTyped(same ? next : withoutMoney(calculator, next));
  };

  const whose = (
    <Field
      className={cn(
        !calculator.nameFirst && 'border-lv-line mt-auto border-t pt-5'
      )}
    >
      <FieldLabel htmlFor="made-name">{calculator.name}</FieldLabel>
      <Input
        id="made-name"
        value={name}
        maxLength={60}
        autoComplete="organization"
        aria-describedby={calculator.nameFirst ? undefined : 'made-about'}
        onChange={(event) => {
          touched();
          setName(event.target.value);
        }}
      />
      {calculator.nameFirst ? null : (
        <FieldDescription id="made-about">
          For the page. Leave it empty to look first.
        </FieldDescription>
      )}
    </Field>
  );

  return (
    <>
      <div
        className={cn(
          'grid gap-5 md:grid-cols-2 xl:grid-cols-3 xl:gap-6',
          long ? 'items-start' : 'items-stretch'
        )}
      >
        <form
          aria-label={calculator.form}
          className={cn(CARD, 'bg-lv-surface border-lv-line gap-5')}
          onSubmit={(event) => event.preventDefault()}
        >
          {/* On a phone the answer is further down, so it is here as well. */}
          <div className="bg-lv-surface max-md:border-lv-line max-md:rounded-t-card z-10 flex items-baseline justify-between gap-4 max-md:sticky max-md:top-[var(--lv-header-h)] max-md:-mx-5 max-md:-mt-5 max-md:border-b max-md:px-5 max-md:py-3">
            {/* A long answer in words gets what the title leaves over. */}
            <h2
              className={cn(
                TITLE,
                answer.words && 'max-w-[70%] max-md:shrink-0 md:max-w-none'
              )}
            >
              {calculator.form}
            </h2>
            <span
              aria-hidden
              className={cn(
                'md:hidden',
                answer.words
                  ? 'text-small min-w-0 flex-1 truncate text-right font-semibold'
                  : 'text-title font-bold whitespace-nowrap'
              )}
            >
              {answer.big}
            </span>
          </div>
          {calculator.nameFirst ? whose : null}
          {/* A row is a label, its box and its hint, so the boxes in it line up
              whatever wraps. */}
          <div className="grid gap-x-4 gap-y-1.5 min-[360px]:grid-cols-2">
            {calculator.fields.map((field) => (
              <Fragment key={field.id}>
                <ToolField
                  field={field}
                  sign={TOOL_CURRENCIES[currency].sign}
                  value={typed[field.id] ?? startOf(field, currency)}
                  onChange={(value) => type(field.id, value)}
                  opened={opened}
                  onOpen={(next) => {
                    setOpened(next);
                    type(
                      field.id,
                      JSON.stringify(next.map(({ seen }) => seen))
                    );
                  }}
                  onEnter={
                    calculator.reads?.field === field.id
                      ? () => reader.current?.click()
                      : undefined
                  }
                />
                {calculator.reads?.field === field.id ? (
                  <ReadIt
                    {...calculator.reads}
                    press={reader}
                    typed={typed[field.id] ?? ''}
                    onRead={(checks) => {
                      touched();
                      setTyped((was) => ({ ...was, ...checks }));
                    }}
                  />
                ) : null}
              </Fragment>
            ))}
            {calculator.currencies ? (
              <CurrencyField
                wide={alone}
                value={currency}
                onChange={(next) => {
                  touched();
                  setCurrency(next);
                  setTyped((was) => withoutMoney(calculator, was));
                }}
              />
            ) : null}
          </div>
          {calculator.nameFirst ? null : whose}
        </form>

        <AnswerCard
          answer={answer}
          tool={slug}
          pictures={pictures}
          className={cn(long && 'md:sticky md:top-[var(--tool-top)]')}
        />

        <section
          ref={panel}
          aria-labelledby="made-title"
          data-lv="light"
          className={cn(
            CARD,
            long && 'xl:sticky xl:top-[var(--tool-top)]',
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
                  'border-lv-line grid grid-cols-[minmax(0,1fr)_fit-content(55%)] gap-x-6 gap-y-1 py-4',
                  !last && 'border-b'
                )}
              >
                <span className="text-lead font-semibold">{step.title}</span>
                {step.value ? (
                  <span
                    className={cn(
                      'font-semibold tabular-nums',
                      last && !answer.advice ? 'text-title' : 'text-lead',
                      answer.advice && 'max-w-[8.5rem] text-right sm:max-w-none'
                    )}
                  >
                    {step.value}
                  </span>
                ) : null}
                <span className="text-body text-lv-text-2 col-start-1 max-sm:col-span-2">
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

/** Why a page wasn't read. What to do instead is the tool's own (byHand). */
const NOT_READ: Record<string, string> = {
  address: 'That isn’t a page’s address. It looks like yourname.example.com.',
  refused: 'That site doesn’t let us read the page.',
  rate_limited: 'That’s a lot of pages. Try again in a minute.',
};

const UNREADABLE = 'We couldn’t read that page.';

/** Asks this site to read a page and fill in the form (Calculator.reads). */
function ReadIt({
  from,
  button,
  note,
  byHand,
  done,
  typed,
  press,
  onRead,
}: NonNullable<Calculator['reads']> & {
  /** Enter in the field presses the button. */
  press: Ref<HTMLButtonElement>;
  typed: string;
  onRead: (answers: Record<string, string>) => void;
}) {
  const [state, setState] = useState<'' | 'reading' | 'read' | string>('');
  const read = async () => {
    setState('reading');
    try {
      const answer = await fetch(from, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: typed }),
      });
      const { checks, error } = (await answer.json()) as {
        checks?: Record<string, string>;
        error?: string;
      };
      if (checks) onRead(checks);
      setState(
        checks
          ? 'read'
          : error === 'refused' || !NOT_READ[error ?? '']
            ? `${NOT_READ[error ?? ''] ?? UNREADABLE} ${byHand}`
            : NOT_READ[error ?? '']
      );
    } catch {
      setState(`${UNREADABLE} ${byHand}`);
    }
  };
  return (
    <div className={cn('mb-3 flex flex-col items-start gap-2', WIDE)}>
      <Button
        ref={press}
        onClick={read}
        disabled={!typed.trim()}
        loading={state === 'reading'}
      >
        {state === 'reading' ? 'Reading…' : button}
      </Button>
      <p className="text-small text-lv-text-2 m-0">{note}</p>
      <p role="status" className="text-small m-0 font-semibold empty:hidden">
        {state === 'read' ? done : state === 'reading' ? '' : state}
      </p>
    </div>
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
  opened,
  onOpen,
  onEnter,
}: {
  field: FieldOf;
  sign: string;
  value: string;
  onChange: (value: string) => void;
  opened: readonly Opened[];
  onOpen: (opened: Opened[]) => void;
  onEnter?: () => void;
}) {
  const id = `tool-${field.id}`;
  const unit = useId();
  const hint = useId();
  const about =
    [field.unit && unit, field.hint && hint].filter(Boolean).join(' ') ||
    undefined;
  if (field.kind === 'found') return null;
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
          <span>
            {field.label}
            {value === 'unsure' ? (
              <span className="text-small text-lv-text-2 block font-normal">
                Couldn’t tell. Tick it if it’s true.
              </span>
            ) : null}
          </span>
        </FieldLabel>
      </Field>
    );
  if (field.kind === 'picture')
    return (
      <PictureField
        id={id}
        field={field}
        opened={opened}
        onChange={onOpen}
        className={WIDE}
      />
    );
  if (field.kind === 'rows')
    return (
      <RowsField
        id={id}
        field={field}
        sign={sign}
        value={value}
        onChange={onChange}
        className={WIDE}
      />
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
          {field.groups?.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map(([option, label]) => (
                <NativeSelectOption key={option} value={option}>
                  {label}
                </NativeSelectOption>
              ))}
            </optgroup>
          ))}
        </NativeSelect>
      ) : field.kind === 'long' ? (
        <div className="flex flex-col gap-2">
          <Textarea
            id={id}
            rows={3}
            value={value}
            maxLength={field.longest}
            aria-describedby={about}
            onChange={(event) => onChange(event.target.value)}
          />
          {field.ideas ? (
            <ul
              aria-label="Ready messages"
              className="m-0 flex list-none flex-wrap gap-2 p-0"
            >
              {field.ideas.map((idea) => (
                <li key={idea}>
                  <button
                    type="button"
                    aria-pressed={value === idea}
                    onClick={() => onChange(idea)}
                    className="text-small border-lv-line-strong text-lv-text aria-pressed:bg-lv-brand-soft hover:bg-lv-surface-2 focus-visible:outline-lv-focus min-h-11 cursor-pointer rounded-full border bg-transparent px-3.5 text-left font-[inherit] focus-visible:outline-3 focus-visible:outline-offset-2"
                  >
                    {idea}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : (
        <div className="relative">
          {field.kind === 'money' ? (
            <span aria-hidden className={cn(side, 'left-3.5')}>
              {sign}
            </span>
          ) : null}
          <Input
            id={id}
            type={
              field.kind === 'date' || field.kind === 'time'
                ? field.kind
                : undefined
            }
            value={value}
            maxLength={field.longest ?? (field.kind === 'words' ? 60 : 16)}
            inputMode={
              field.keys ?? (field.kind === 'words' ? undefined : 'decimal')
            }
            autoComplete="off"
            aria-describedby={about}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing)
                onEnter?.();
            }}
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

/** An address, that wraps after a dot or a slash when it has to. */
const Address = ({ text }: { text: string }) =>
  text.split(/(?<=[./?])/).map((part, at) => (
    <Fragment key={at}>
      {at ? <wbr /> : null}
      {part}
    </Fragment>
  ));

/** The bar's shades on navy, the lightest first. Theirs is the amber one. */
/** An amount stays on one line: "$89", never "$8" with "9" under it. */
const oneLine = (value: string) =>
  value.length <= 16 && 'shrink-0 whitespace-nowrap';

const SHADES = ['bg-white', 'bg-white/70', 'bg-white/45', 'bg-white/25'];

function shaded(lines: readonly Line[]) {
  let next = 0;
  return lines.map((line) => ({
    ...line,
    shade: line.yours ? 'bg-lv-accent' : SHADES[next++ % SHADES.length],
  }));
}

function AnswerCard({
  answer,
  tool,
  pictures,
  className,
}: {
  answer: Answer;
  tool: string;
  pictures: readonly HTMLCanvasElement[];
  className?: string;
}) {
  const [copied, setCopied] = useState('');
  const done = Boolean(copied) && copied === answer.copy;
  const copy = async (text: string, html?: string) => {
    try {
      if (html && typeof ClipboardItem !== 'undefined')
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/plain': new Blob([text], { type: 'text/plain' }),
            'text/html': new Blob([html], { type: 'text/html' }),
          }),
        ]);
      else await navigator.clipboard.writeText(text);
      setCopied(text);
      goal('tool_copied', { tool });
    } catch {
      // Copying is not allowed here: the answer is still on screen.
    }
  };
  const parts = shaded(answer.parts ?? []);
  const whole = parts.reduce((sum, { amount }) => sum + amount, 0);
  const bars = shaded(answer.bars ?? []);
  const longest = Math.max(1, ...bars.map(({ amount }) => amount));
  return (
    <section
      aria-label="Your answer"
      data-lv="dark"
      className={cn(CARD, 'bg-lv-brand text-white', className)}
    >
      <div aria-live="polite" aria-atomic="true">
        <h2 className="text-lead m-0 font-semibold">{answer.label}</h2>
        <p
          className={cn(
            'm-0 mt-2 font-bold [overflow-wrap:anywhere] tabular-nums',
            answer.words ? 'text-title' : 'text-display leading-none'
          )}
        >
          {answer.words ? <Address text={answer.big} /> : answer.big}
        </p>
        <p className="text-lead m-0 mt-3">{answer.under}</p>
      </div>

      {answer.card ? <LinkCard {...answer.card} /> : null}
      {answer.sheets?.items.length ? (
        <Sheets
          {...answer.sheets}
          pictures={pictures}
          onSave={() => goal('tool_copied', { tool })}
        />
      ) : null}
      {answer.signature ? <SignatureCard {...answer.signature} /> : null}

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

      {answer.lists?.map(({ title, items }, at) =>
        items.length ? (
          <div key={title ?? at} className="mt-5 border-t border-white/25 pt-4">
            {title ? (
              <h3 className="text-small m-0 mb-1 font-semibold">{title}</h3>
            ) : null}
            <ul className="text-body m-0 list-none p-0">
              {items.map((item, i) => (
                <li
                  key={i}
                  className={cn(
                    'flex justify-between gap-4 py-1.5',
                    item.copy && 'items-center py-0.5',
                    // Lines of its own need to be told from the next one's.
                    items.some(
                      ({ label }) => label.includes('\n') || label.length > 60
                    ) && 'border-t border-white/25 py-3 first:border-t-0'
                  )}
                >
                  <span className="min-w-0 [overflow-wrap:anywhere] whitespace-pre-line">
                    {item.label}
                    {item.note ? (
                      <span className="text-small block text-white/80">
                        {item.note}
                      </span>
                    ) : null}
                  </span>
                  {item.value ? (
                    <span
                      className={cn(
                        'text-right font-semibold tabular-nums',
                        oneLine(item.value) ||
                          'max-w-[60%] min-w-0 [overflow-wrap:anywhere]'
                      )}
                    >
                      {item.value}
                    </span>
                  ) : null}
                  {item.copy ? (
                    <button
                      type="button"
                      className="min-h-11 shrink-0 cursor-pointer px-2 font-semibold underline underline-offset-4"
                      aria-label={`Copy: ${item.note ?? item.label}`}
                      onClick={() => copy(item.copy ?? '')}
                    >
                      {copied === item.copy ? 'Copied' : 'Copy'}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null
      )}

      {answer.link ? <LinkCode {...answer.link} /> : null}

      {answer.rows?.length ? (
        <dl className="text-body m-0 mt-3 border-t border-white/25 pt-3">
          {answer.rows.map(({ label, value }) => (
            <div key={label} className="flex justify-between gap-4 py-1.5">
              <dt>{label}</dt>
              <dd
                className={cn(
                  'm-0 text-right font-semibold tabular-nums',
                  oneLine(value)
                )}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      <p className="text-body m-0 mt-4 mb-6 border-t border-white/25 pt-4 leading-relaxed">
        {answer.note}
      </p>
      {answer.print ? (
        <PrintLists print={answer.print} lists={answer.lists ?? []} />
      ) : null}
      {answer.copyLabel ? (
        <Button
          variant="outline"
          disabled={!answer.copy}
          className="mt-auto w-full border-white/60 text-white hover:border-white"
          onClick={() => copy(answer.copy, answer.copyHtml)}
        >
          {done ? 'Copied' : answer.copyLabel}
        </Button>
      ) : null}
      <span role="status" className="sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </section>
  );
}
