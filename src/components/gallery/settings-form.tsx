'use client';

import { LOOK_SETTINGS, type SettingField } from '@levuche/ui';
import { useId } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { site } from '@/lib/site';
import { DEFAULT_LABEL } from './theme';

type Settings = Record<string, unknown>;

/** Fields the gallery lets people change; lists and pictures are the editor's. */
const SHOWN = new Set([
  'text',
  'longText',
  'link',
  'choice',
  'toggle',
  'number',
  'colour',
]);
const NOT_A_LOOK = new Set(['newTab', 'sponsored', 'nofollow']);
const LOOK_NAMES = ['tone', 'size', 'radius', 'shadow', 'align'];

/** The fields of a block the gallery's form shows: its own, then the look. */
export function formFields(settings: readonly SettingField[]): SettingField[] {
  const own = settings.filter(
    (field) =>
      SHOWN.has(field.type) &&
      !field.forApp &&
      !NOT_A_LOOK.has(field.name) &&
      !(field.type === 'choice' && field.multiple)
  );
  const look = LOOK_NAMES.flatMap((name) => {
    const field = LOOK_SETTINGS.find((setting) => setting.name === name);
    return field ? [field as SettingField] : [];
  });
  return [...own, ...look];
}

const optionLabel = (field: SettingField, value: unknown) => {
  const labels =
    field.type === 'choice'
      ? ((field.optionLabels ?? {}) as Record<string, string>)
      : {};
  return labels[String(value)] ?? String(value);
};

function FieldControl({
  field,
  value,
  onChange,
}: {
  field: SettingField;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const id = useId();
  if (field.type === 'toggle') {
    const on =
      typeof value === 'boolean' ? value : Boolean(field.default ?? false);
    return (
      <Field orientation="horizontal">
        <Checkbox
          id={id}
          checked={on}
          onCheckedChange={(checked) => onChange(checked === true)}
        />
        <FieldLabel htmlFor={id}>{field.label}</FieldLabel>
      </Field>
    );
  }
  let control;
  if (field.type === 'choice') {
    const current = value ?? field.default;
    control = (
      <NativeSelect
        id={id}
        value={current === undefined ? '' : String(current)}
        onChange={(event) => {
          const picked = field.options.find(
            (option) => String(option) === event.target.value
          );
          onChange(picked);
        }}
      >
        {field.default === undefined ? (
          <NativeSelectOption value="">{DEFAULT_LABEL}</NativeSelectOption>
        ) : null}
        {field.options.map((option) => (
          <NativeSelectOption key={String(option)} value={String(option)}>
            {optionLabel(field, option)}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    );
  } else if (field.type === 'number') {
    control = (
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={field.min}
        max={field.max}
        step={field.step}
        value={typeof value === 'number' ? value : ''}
        placeholder={
          field.default === undefined ? undefined : String(field.default)
        }
        onChange={(event) => {
          const read = event.target.valueAsNumber;
          onChange(Number.isFinite(read) ? read : undefined);
        }}
      />
    );
  } else if (field.type === 'colour') {
    const colour = typeof value === 'string' ? value : '';
    control = (
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="color"
          value={
            colour || (field.default as string | undefined) || site.themeColor
          }
          onChange={(event) => onChange(event.target.value)}
          className="border-lv-line-strong rounded-tile min-h-control-md w-24 cursor-pointer border bg-transparent p-1"
        />
        {colour ? (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="text-lv-link text-small font-semibold"
          >
            Clear {field.label.toLowerCase()}
          </button>
        ) : null}
      </div>
    );
  } else if (field.type === 'longText') {
    control = (
      <Textarea
        id={id}
        value={typeof value === 'string' ? value : ''}
        rows={3}
        onChange={(event) => onChange(event.target.value || undefined)}
      />
    );
  } else {
    control = (
      <Input
        id={id}
        type={field.type === 'link' ? 'url' : 'text'}
        value={typeof value === 'string' ? value : ''}
        onChange={(event) => onChange(event.target.value || undefined)}
      />
    );
  }
  return (
    <Field>
      <FieldLabel htmlFor={id}>{field.label}</FieldLabel>
      {control}
    </Field>
  );
}

/** A form for a block's own settings and its look, as the editor's panel. */
export function SettingsForm({
  fields,
  settings,
  onChange,
}: {
  fields: SettingField[];
  settings: Settings;
  onChange: (name: string, value: unknown) => void;
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-4">
      {fields.map((field) => (
        <FieldControl
          key={field.name}
          field={field}
          value={settings[field.name]}
          onChange={(value) => onChange(field.name, value)}
        />
      ))}
    </div>
  );
}
