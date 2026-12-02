import {
  BLOCKS,
  LOOK_SETTINGS,
  type BlockInfo,
  type SettingField,
} from '@levuche/ui';

const GALLERY: { id: string }[] = [];

/** The gallery's entry for a block, or undefined. */
export function galleryEntry(id: string): GalleryEntry | undefined {
  return GALLERY.find((entry) => entry.id === id);
}

/** The block's registry entry from @levuche/ui. */
export function galleryInfo(id: string): BlockInfo | undefined {
  return BLOCKS.find((block) => block.id === id) as BlockInfo | undefined;
}

/** One way a block can look: a setting and the values to show it with. */
export type Variation = {
  name: string;
  label: string;
  /** True for the shared look every block has. */
  look: boolean;
  options: { value: string | number | boolean; label: string }[];
};

/** Settings that change where a link goes or how it's counted, not looks. */
const NOT_A_LOOK = new Set(['newTab', 'sponsored', 'nofollow', 'editable']);

/** The shared look settings shown as variations, in this order. */
const LOOK_VARIATIONS = ['tone', 'size', 'radius', 'shadow', 'align'];

const words = (value: string) => {
  const spaced = value.replace(/([a-z])([A-Z0-9])/g, '$1 $2');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).replace(/-/g, ' ');
};

const ON_OFF: Variation['options'] = [
  { value: true, label: 'On' },
  { value: false, label: 'Off' },
];

function optionsOf(field: SettingField): Variation['options'] | null {
  if (field.type === 'toggle') return ON_OFF;
  if (field.type === 'choice' && !field.multiple) {
    const labels = (field.optionLabels ?? {}) as Record<string, string>;
    return field.options.map((option) => ({
      value: option,
      label: labels[String(option)] ?? words(String(option)),
    }));
  }
  return null;
}

/**
 * Every setting of a block that changes how it looks and has a few values:
 * its own choices and on/off settings, then the shared look (colours, size,
 * corners, shadow, alignment).
 */
export function variations(id: string): Variation[] {
  const info = galleryInfo(id);
  if (!info) return [];
  const own = info.settings
    .filter((field) => !NOT_A_LOOK.has(field.name) && !field.forApp)
    .flatMap((field) => {
      const options = optionsOf(field);
      return options && options.length > 1
        ? [{ name: field.name, label: field.label, look: false, options }]
        : [];
    });
  const lookSettings: readonly SettingField[] = LOOK_SETTINGS;
  const look = LOOK_VARIATIONS.flatMap((name) => {
    const field = lookSettings.find((setting) => setting.name === name);
    const options = field ? optionsOf(field) : null;
    return field && options
      ? [{ name, label: field.label, look: true, options }]
      : [];
  });
  return [...own, ...look];
}
