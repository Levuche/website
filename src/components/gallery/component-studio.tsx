'use client';

import {
  SITE_LOOK_NAMES,
  SITE_LOOKS,
  componentLink,
  readComponentLink,
} from '@levuche/ui';
import Link from 'next/link';
import { useId, useState, useSyncExternalStore } from 'react';
import { Button } from '@/components/ui/button';
import { galleryEntry, galleryInfo, variations } from '@/lib/gallery';
import { siteUrl } from '@/lib/site';
import { CopyLink } from './copy-link';
import { BlockPreview } from './draw-block';
import { SettingsForm, formFields } from './settings-form';
import { ACCENTS, galleryTheme } from './theme';
import { ThemeBar } from './theme-bar';
import { useGalleryLook } from './use-gallery-look';

type Settings = Record<string, unknown>;

const isRecord = (value: unknown): value is Settings =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Settings read from a link over the sample's. A link carries no pictures,
 * so list items and groups keep the sample's own where the link has none.
 */
function mergeSettings(sample: Settings, read: Settings): Settings {
  const merged: Settings = { ...sample };
  for (const [name, value] of Object.entries(read)) {
    const own = sample[name];
    if (Array.isArray(value) && Array.isArray(own))
      merged[name] = value.map((item, i) =>
        isRecord(item) && isRecord(own[i]) ? { ...own[i], ...item } : item
      );
    else if (isRecord(value) && isRecord(own))
      merged[name] = { ...own, ...value };
    else merged[name] = value;
  }
  return merged;
}

/** The address doesn't change while the page is open. */
const noChange = () => () => {};

/** The settings in this page's own address, when it's a component link. */
function linkSettings(
  id: string,
  sample: Settings,
  search: string
): Settings | null {
  if (!search) return null;
  const origin = window.location.origin;
  const read = readComponentLink(`${origin}/components/${id}${search}`, [
    origin,
  ]);
  return read && Object.keys(read.settings).length
    ? mergeSettings(sample, read.settings)
    : null;
}

/**
 * One section's page in the gallery: a version to change and copy, then the
 * section in every value of each of its settings, every look and colours.
 */
export function ComponentStudio({ id }: { id: string }) {
  const entry = galleryEntry(id);
  const info = galleryInfo(id);
  const [look, change, reset] = useGalleryLook();
  // Opened from a copied link: show what it carries, over the example.
  const search = useSyncExternalStore(
    noChange,
    () => window.location.search,
    () => ''
  );
  const fromLink = entry ? linkSettings(entry.id, entry.sample, search) : null;
  const [edited, setEdited] = useState<Settings | null>(null);
  const settings = edited ?? fromLink ?? entry?.sample ?? {};
  const setSettings = (next: Settings) => setEdited(next);
  const linkId = useId();

  if (!entry || !info) return null;
  const theme = galleryTheme(look);
  const link = componentLink(siteUrl, id, settings);
  const fields = formFields(info.settings);
  const kept = readComponentLink(link, [siteUrl])?.settings ?? {};

  const setOne = (name: string, value: unknown) => {
    const next = { ...settings };
    if (value === undefined) delete next[name];
    else next[name] = value;
    setSettings(next);
  };

  return (
    <div className="flex flex-col gap-12">
      <ThemeBar look={look} onChange={change} onReset={reset} />

      <section
        aria-labelledby="yours"
        className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
      >
        <div className="flex flex-col gap-4 lg:sticky lg:top-4">
          <h2 id="yours" className="text-title m-0">
            Your version
          </h2>
          <BlockPreview
            id={id}
            settings={settings}
            theme={theme}
            label={`${entry.name}, your version`}
          />
          <CopyLink link={link} name={`your ${entry.name}`} variant="default" />
          <div className="flex flex-col gap-1.5">
            <label htmlFor={linkId} className="text-small font-semibold">
              Its link
            </label>
            <input
              id={linkId}
              readOnly
              value={link}
              onFocus={(event) => event.currentTarget.select()}
              className="border-lv-field-border bg-lv-card text-small rounded-tile min-h-control-md w-full border px-3 font-mono"
            />
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-title m-0">Change it</h2>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setSettings(entry.sample)}
            >
              Back to the example
            </Button>
          </div>
          <p className="text-lv-text-2 text-body m-0">
            Words and styles travel in the link. Lists, pictures and anything
            else you fill in in the editor, with your own pictures.
          </p>
          <SettingsForm fields={fields} settings={settings} onChange={setOne} />
          <details className="border-lv-border rounded-card border p-4">
            <summary className="cursor-pointer font-semibold">
              For AI agents and developers
            </summary>
            <div className="mt-3 flex flex-col gap-3">
              <p className="text-lv-text-2 text-small m-0">
                An agent adds this section with the <code>add_section</code>{' '}
                tool, type <code>{id}</code>, and these settings. See{' '}
                <Link href="/agents" className="text-lv-link font-semibold">
                  Connect your AI agent
                </Link>
                .
              </p>
              <pre
                tabIndex={0}
                className="bg-lv-card border-lv-border text-small m-0 max-h-80 overflow-auto rounded-lg border p-3"
              >
                {JSON.stringify({ type: id, settings: kept }, null, 2)}
              </pre>
            </div>
          </details>
        </div>
      </section>

      <section aria-labelledby="variations" className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 id="variations" className="text-title m-0">
            Every variation
          </h2>
          <p className="text-lv-text-2 text-body m-0">
            Your version with each value of each setting. Choose{' '}
            <strong>Use this</strong> to keep one.
          </p>
        </div>
        {variations(id).map((variation) => (
          <section
            key={variation.name}
            aria-labelledby={`variation-${variation.name}`}
            className="flex flex-col gap-4"
          >
            <h3
              id={`variation-${variation.name}`}
              className="text-lead m-0 font-bold"
            >
              {variation.label}
            </h3>
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-5 p-0">
              {variation.options.map((option) => {
                const shown = { ...settings, [variation.name]: option.value };
                const label = `${variation.label}: ${option.label}`;
                return (
                  <li
                    key={String(option.value)}
                    className="flex min-w-0 flex-col gap-2"
                  >
                    <BlockPreview
                      id={id}
                      settings={shown}
                      theme={theme}
                      label={`${entry.name}, ${label}`}
                      className="flex-1"
                    />
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-small m-0 font-semibold">
                        {option.label}
                      </p>
                      <Button
                        type="button"
                        variant="ghost"
                        aria-label={`Use this, ${label}`}
                        onClick={() => {
                          setOne(variation.name, option.value);
                          document
                            .getElementById('yours')
                            ?.scrollIntoView({ block: 'start' });
                        }}
                      >
                        Use this
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </section>

      <section aria-labelledby="looks" className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 id="looks" className="text-title m-0">
            In every look
          </h2>
          <p className="text-lv-text-2 text-body m-0">
            The ready-made looks a creator starts from, light and dark.
          </p>
        </div>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-5 p-0">
          {SITE_LOOK_NAMES.flatMap((name) =>
            (['light', 'dark'] as const).map((scheme) => {
              const title = `${SITE_LOOKS[name].title}, ${scheme}`;
              return (
                <li
                  key={`${name}-${scheme}`}
                  className="flex min-w-0 flex-col gap-2"
                >
                  <BlockPreview
                    id={id}
                    settings={settings}
                    theme={galleryTheme({ ...look, look: name, scheme })}
                    label={`${entry.name}, ${title}`}
                    className="flex-1"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-small m-0 font-semibold">{title}</p>
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={`Use this look, ${title}`}
                      onClick={() => change({ look: name, scheme })}
                    >
                      Use this look
                    </Button>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      </section>

      <section aria-labelledby="colours" className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 id="colours" className="text-title m-0">
            In every colour
          </h2>
          <p className="text-lv-text-2 text-body m-0">
            The look you picked with each accent colour. Levuche keeps words
            readable on any colour a creator picks.
          </p>
        </div>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-5 p-0">
          {ACCENTS.map((accent) => (
            <li key={accent.value} className="flex min-w-0 flex-col gap-2">
              <BlockPreview
                id={id}
                settings={settings}
                theme={galleryTheme({ ...look, accent: accent.value })}
                label={`${entry.name}, ${accent.label}`}
                className="flex-1"
              />
              <div className="flex items-center justify-between gap-3">
                <p className="text-small m-0 flex items-center gap-2 font-semibold">
                  <span
                    aria-hidden
                    className="border-lv-border inline-block size-4 rounded-full border"
                    style={{ background: accent.value }}
                  />
                  {accent.label}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`Use this colour, ${accent.label}`}
                  onClick={() => change({ accent: accent.value })}
                >
                  Use this colour
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
