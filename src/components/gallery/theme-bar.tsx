'use client';

import { ChevronDownIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import {
  ACCENTS,
  BUTTON_OPTIONS,
  CARD_OPTIONS,
  CORNER_OPTIONS,
  DEFAULT_LABEL,
  FONT_OPTIONS,
  HOVER_OPTIONS,
  LOOK_OPTIONS,
  type GalleryLook,
} from './theme';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';

type Option = { value: string; label: string };

function Choice({
  label,
  value,
  options,
  ownLabel,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly Option[];
  /** The label for '' (the look's own), when it may be left as the look has it. */
  ownLabel?: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <NativeSelect
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {ownLabel !== undefined ? (
          <NativeSelectOption value="">{ownLabel}</NativeSelectOption>
        ) : null}
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  );
}

/**
 * The page theme the gallery's blocks are shown in: a look, light or dark,
 * an accent colour (a ready one or any colour) and the card, corner, button,
 * hover and font styles a creator can pick in the editor.
 *
 * Folded away until the visitor opens it (a disclosure button in the
 * heading), so the sections come first (website#383). The colour picker
 * shows only once they choose "Your own colour".
 */
export function ThemeBar({
  look,
  onChange,
  onReset,
}: {
  look: GalleryLook;
  onChange: (change: Partial<GalleryLook>) => void;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  // "Your own colour" chosen, before a colour is picked.
  const [picking, setPicking] = useState(false);
  const panelId = useId();
  const colourId = useId();
  const readyAccent = ACCENTS.some((accent) => accent.value === look.accent);
  const ownColour = picking || (look.accent !== '' && !readyAccent);
  return (
    <section
      aria-label="Page theme"
      className="bg-lv-surface border-lv-line rounded-card flex flex-col gap-4 border p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-lead m-0 font-bold">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpen((was) => !was)}
              className="text-lv-text rounded-tile min-h-control-md -mx-1 inline-flex cursor-pointer items-center gap-2 px-1 text-left font-bold"
            >
              <ChevronDownIcon
                aria-hidden
                className={cn(
                  'size-5 shrink-0 transition-transform motion-reduce:transition-none',
                  open && 'rotate-180'
                )}
              />
              Try it in your style
            </button>
          </h2>
          <p className="text-lv-text-2 text-small m-0">
            Show the sections in the look, colour and font you’d use.
          </p>
        </div>
        {open ? (
          <Button
            variant="ghost"
            type="button"
            onClick={() => {
              setPicking(false);
              onReset();
            }}
          >
            Start over
          </Button>
        ) : null}
      </div>
      <div
        id={panelId}
        hidden={!open}
        className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,180px),1fr))] gap-4"
      >
        <Choice
          label="Look"
          value={look.look}
          options={LOOK_OPTIONS}
          onChange={(value) => onChange({ look: value as GalleryLook['look'] })}
        />
        <Choice
          label="Light or dark"
          value={look.scheme}
          options={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
          onChange={(value) =>
            onChange({ scheme: value === 'dark' ? 'dark' : 'light' })
          }
        />
        <Choice
          label="Colour"
          value={ownColour ? 'own' : look.accent}
          options={[...ACCENTS, { value: 'own', label: 'Your own colour' }]}
          ownLabel={DEFAULT_LABEL}
          onChange={(value) => {
            setPicking(value === 'own');
            if (value !== 'own') onChange({ accent: value });
          }}
        />
        {ownColour ? (
          <Field>
            <FieldLabel htmlFor={colourId}>Your colour</FieldLabel>
            <input
              id={colourId}
              type="color"
              value={look.accent || site.themeColor}
              onChange={(event) => onChange({ accent: event.target.value })}
              className="border-lv-line-strong rounded-tile min-h-control-md w-full cursor-pointer border bg-transparent p-1"
            />
          </Field>
        ) : null}
        <Choice
          label="Cards"
          value={look.cards}
          options={CARD_OPTIONS}
          ownLabel={DEFAULT_LABEL}
          onChange={(value) =>
            onChange({ cards: value as GalleryLook['cards'] })
          }
        />
        <Choice
          label="Corners"
          value={look.corners}
          options={CORNER_OPTIONS}
          ownLabel={DEFAULT_LABEL}
          onChange={(value) =>
            onChange({ corners: value as GalleryLook['corners'] })
          }
        />
        <Choice
          label="Buttons"
          value={look.buttonShape}
          options={BUTTON_OPTIONS}
          ownLabel={DEFAULT_LABEL}
          onChange={(value) =>
            onChange({ buttonShape: value as GalleryLook['buttonShape'] })
          }
        />
        <Choice
          label="Under the pointer"
          value={look.hover}
          options={HOVER_OPTIONS}
          ownLabel={DEFAULT_LABEL}
          onChange={(value) =>
            onChange({ hover: value as GalleryLook['hover'] })
          }
        />
        <Choice
          label="Font"
          value={look.font}
          options={FONT_OPTIONS}
          ownLabel={DEFAULT_LABEL}
          onChange={(value) => onChange({ font: value })}
        />
      </div>
    </section>
  );
}
