'use client';

import { useId } from 'react';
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
  FONT_OPTIONS,
  HOVER_OPTIONS,
  LOOK_OPTIONS,
  type GalleryLook,
} from './theme';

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
  const colourId = useId();
  const own = 'As the look has it';
  return (
    <section
      aria-label="Page theme"
      className="bg-lv-card border-lv-border rounded-card flex flex-col gap-4 border p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-lead m-0 font-bold">Try it in your style</h2>
        <Button variant="ghost" type="button" onClick={onReset}>
          Start over
        </Button>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,180px),1fr))] gap-4">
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
          value={
            ACCENTS.some((accent) => accent.value === look.accent)
              ? look.accent
              : look.accent
                ? 'own'
                : ''
          }
          options={[
            ...ACCENTS,
            ...(look.accent &&
            !ACCENTS.some((accent) => accent.value === look.accent)
              ? [{ value: 'own', label: 'Your own colour' }]
              : []),
          ]}
          ownLabel="The look’s own"
          onChange={(value) => {
            if (value !== 'own') onChange({ accent: value });
          }}
        />
        <Field>
          <FieldLabel htmlFor={colourId}>Or any colour</FieldLabel>
          <input
            id={colourId}
            type="color"
            value={look.accent || '#2563eb'}
            onChange={(event) => onChange({ accent: event.target.value })}
            className="border-lv-field-border rounded-tile min-h-control-md w-full cursor-pointer border bg-transparent p-1"
          />
        </Field>
        <Choice
          label="Cards"
          value={look.cards}
          options={CARD_OPTIONS}
          ownLabel={own}
          onChange={(value) =>
            onChange({ cards: value as GalleryLook['cards'] })
          }
        />
        <Choice
          label="Corners"
          value={look.corners}
          options={CORNER_OPTIONS}
          ownLabel={own}
          onChange={(value) =>
            onChange({ corners: value as GalleryLook['corners'] })
          }
        />
        <Choice
          label="Buttons"
          value={look.buttonShape}
          options={BUTTON_OPTIONS}
          ownLabel={own}
          onChange={(value) =>
            onChange({ buttonShape: value as GalleryLook['buttonShape'] })
          }
        />
        <Choice
          label="Under the pointer"
          value={look.hover}
          options={HOVER_OPTIONS}
          ownLabel={own}
          onChange={(value) =>
            onChange({ hover: value as GalleryLook['hover'] })
          }
        />
        <Choice
          label="Font"
          value={look.font}
          options={FONT_OPTIONS}
          ownLabel={own}
          onChange={(value) => onChange({ font: value })}
        />
      </div>
    </section>
  );
}
