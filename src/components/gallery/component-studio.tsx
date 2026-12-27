'use client';

import {
  SITE_LOOK_NAMES,
  SITE_LOOKS,
  componentLink,
  readComponentLink,
} from '@levuche/ui';
import { BracesIcon, ExternalLinkIcon, SparklesIcon } from 'lucide-react';
import Link from 'next/link';
import {
  memo,
  useCallback,
  useDeferredValue,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { useToast } from '@/components/ui/toaster';
import { galleryEntry, galleryInfo, variations } from '@/lib/gallery';
import {
  addSectionCall,
  agentPrompt,
  lookRows,
  openInAi,
  ownFields,
  settingRows,
  type SettingRow,
} from '@/lib/gallery-ai';
import { siteUrl } from '@/lib/site';
import { cn } from '@/lib/utils';
import { CopyLink, CopyText } from './copy-link';
import { BlockPreview } from './draw-block';
import { SettingsForm, formFields } from './settings-form';
import { ACCENTS, galleryTheme, type GalleryLook } from './theme';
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
 * One section's page in the gallery: the page's own top (`intro`: title,
 * summary, what to do) beside the live preview of your version, so it's in
 * view at once on wide screens (website#436); under the intro, the style
 * and the settings to change it, with the preview staying beside them.
 * Then `about` (what it's for, how to add it), the settings for agents, and
 * the section in every value of each of its settings, every look and
 * colours. Phones get the intro, the preview, then the settings.
 */
export function ComponentStudio({
  id,
  intro,
  about,
}: {
  id: string;
  /** The page's title block, drawn on the server. */
  intro: ReactNode;
  /** What it's for and how to add it, drawn on the server. */
  about: ReactNode;
}) {
  const entry = galleryEntry(id);
  const info = galleryInfo(id);
  const [look, change, reset] = useGalleryLook();
  // Opened from a copied link: show what it carries, over the example.
  const search = useSyncExternalStore(
    noChange,
    () => window.location.search,
    () => ''
  );
  const start = useMemo<Settings>(
    () =>
      entry
        ? (linkSettings(entry.id, entry.sample, search) ?? entry.sample)
        : {},
    [entry, search]
  );
  const [edited, setEdited] = useState<Settings | null>(null);
  const settings = edited ?? start;
  const shownSettings = useDeferredValue(settings);
  const shownLook = useDeferredValue(look);
  const linkId = useId();
  const setOne = useCallback(
    (name: string, value: unknown) =>
      setEdited((was) => {
        const next = { ...(was ?? start) };
        if (value === undefined) delete next[name];
        else next[name] = value;
        return next;
      }),
    [start, setEdited]
  );

  if (!entry || !info) return null;
  const theme = galleryTheme(look);
  const link = componentLink(siteUrl, id, settings);
  const fields = formFields(info.settings);
  const prompt = agentPrompt(id, settings);
  const call = JSON.stringify(addSectionCall(id, settings), null, 2);

  return (
    <div className="flex flex-col gap-12">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">{intro}</div>
        {/* One live preview: beside the title and the settings from lg,
          and staying in view while they're changed. */}
        <section
          aria-labelledby="yours"
          className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-[calc(var(--lv-header-h)+1rem)] lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <h2 id="yours" className="text-title m-0">
            Your version
          </h2>
          <BlockPreview
            id={id}
            settings={settings}
            theme={theme}
            label={`${entry.name}, your version`}
            eager
          />
          {/* The preview is drawn by scripts; without them, its share picture
              (website#341). */}
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/og/components/${id}.png`}
              alt={`The ${entry.name} section, drawn on a page`}
              width={1200}
              height={630}
              className="rounded-card h-auto w-full"
            />
          </noscript>
          <CopyLink link={link} name={`your ${entry.name}`} variant="default" />
          <div
            role="group"
            aria-label="Hand it to your AI"
            className="flex flex-col gap-2"
          >
            <p aria-hidden className="text-small m-0 font-semibold">
              Hand it to your AI
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <CopyText
                text={prompt}
                name={`a prompt to add your ${entry.name}`}
                label="Copy prompt"
                icon={SparklesIcon}
                copiedTitle="Prompt copied"
                copied="Paste it into an AI app connected to Levuche."
              />
              {openInAi(prompt).map((app) => (
                <a
                  key={app.name}
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: 'ghost' }))}
                >
                  <ExternalLinkIcon aria-hidden />
                  Open in {app.name}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor={linkId} className="text-small font-semibold">
              Its link
            </label>
            <input
              id={linkId}
              readOnly
              value={link}
              onFocus={(event) => event.currentTarget.select()}
              className="border-lv-line-strong bg-lv-surface text-small rounded-tile min-h-control-md w-full border px-3 font-mono"
            />
          </div>
        </section>
        <div className="flex min-w-0 flex-col gap-8 lg:col-start-1 lg:row-start-2">
          <ThemeBar look={look} onChange={change} onReset={reset} />
          <section aria-labelledby="change" className="flex flex-col gap-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="change" className="text-title m-0">
                Change it
              </h2>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEdited(entry.sample)}
              >
                Back to the example
              </Button>
            </div>
            <p className="text-lv-text-2 text-body m-0">
              The link carries your words and styles. Lists and pictures stay
              out of it: you add those in the editor.
            </p>
            <SettingsForm
              fields={fields}
              settings={settings}
              onChange={setOne}
            />
          </section>
        </div>
      </div>

      <div className="flex flex-col gap-8">{about}</div>

      <section aria-labelledby="for-ai" className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 id="for-ai" className="text-title m-0">
            For AI assistants and developers
          </h2>
          <p className="text-lv-text-2 text-body m-0">
            An assistant connected to Levuche adds this section with the{' '}
            <code>add_section</code> tool, type <code>{id}</code>, and the
            settings below. They’re the ones <code>get_section_schema</code>{' '}
            gives, as JSON Schema. See{' '}
            <Link href="/agents" className="text-lv-link font-semibold">
              Connect your AI assistant
            </Link>
            .
          </p>
        </div>
        <SettingsTable id={id} />
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lead m-0 font-bold">
              Your version, ready to send
            </h3>
            <CopyText
              text={call}
              name={`the add_section call for your ${entry.name}`}
              label="Copy JSON"
              icon={BracesIcon}
              copiedTitle="JSON copied"
              copied="Your AI assistant can send it to add_section as it is."
            />
          </div>
          <pre
            tabIndex={0}
            role="region"
            aria-label={`The add_section call for your ${entry.name}`}
            className="bg-lv-surface border-lv-line text-small m-0 max-h-80 overflow-auto rounded-lg border p-3"
          >
            {call}
          </pre>
          <p className="text-lv-text-2 text-small m-0">
            The assistant puts the page from <code>list_sites</code> in{' '}
            <code>site_id</code>. Pictures aren’t in it: it brings them in with{' '}
            <code>upload_picture</code>.
          </p>
        </div>
      </section>

      <EveryVersion
        id={id}
        settings={shownSettings}
        look={shownLook}
        setOne={setOne}
        change={change}
      />
    </div>
  );
}

/**
 * The section with each value of each setting, in every look and in every
 * colour: close to a hundred previews. They follow `settings` and `look` a
 * moment after the main preview does (useDeferredValue), so typing in a
 * field never waits for them (website#351).
 */
const EveryVersion = memo(function EveryVersion({
  id,
  settings,
  look,
  setOne,
  change,
}: {
  id: string;
  settings: Settings;
  look: GalleryLook;
  setOne: (name: string, value: unknown) => void;
  change: (change: Partial<GalleryLook>) => void;
}) {
  const entry = galleryEntry(id);
  const toast = useToast();
  if (!entry) return null;
  const theme = galleryTheme(look);
  return (
    <>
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
                          toast({
                            tone: 'info',
                            title: `${variation.label}: ${option.label}`,
                            description:
                              'Kept in your version, and in its link.',
                          });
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
                      onClick={() => {
                        change({ look: name, scheme });
                        toast({
                          tone: 'info',
                          title: `Look: ${title}`,
                          description: 'Every section now shows this look.',
                        });
                      }}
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
                    className="border-lv-line inline-block size-4 rounded-full border"
                    style={{ background: accent.value }}
                  />
                  {accent.label}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`Use this colour, ${accent.label}`}
                  onClick={() => {
                    change({ accent: accent.value });
                    toast({
                      tone: 'info',
                      title: `Colour: ${accent.label}`,
                      description: 'Every section now shows this colour.',
                    });
                  }}
                >
                  Use this colour
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
});

/** One table of settings: name and label, kind, what it takes, needed. */
function RowsTable({
  rows,
  caption,
  captionId,
}: {
  rows: readonly SettingRow[];
  caption: string;
  captionId: string;
}) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="overflow-x-auto"
    >
      <table className="text-small w-full min-w-120 border-collapse text-left">
        <caption id={captionId} className="text-lead mb-2 text-left font-bold">
          {caption}
        </caption>
        <thead>
          <tr className="border-lv-line border-b">
            <th scope="col" className="py-2 pr-4">
              Setting
            </th>
            <th scope="col" className="py-2 pr-4">
              Kind
            </th>
            <th scope="col" className="py-2 pr-4">
              Takes
            </th>
            <th scope="col" className="py-2">
              Needed
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-lv-line border-b">
              <th scope="row" className="py-2 pr-4 align-top font-normal">
                <code>{row.name}</code>
                <span className="text-lv-text-2 block">{row.label}</span>
              </th>
              <td className="py-2 pr-4 align-top">{row.kind}</td>
              <td className="text-lv-text-2 py-2 pr-4 align-top">
                {row.values}
                {row.help ? <span className="block">{row.help}</span> : null}
                {row.starts ? (
                  <span className="block">Default: {row.starts}.</span>
                ) : null}
              </td>
              <td className="py-2 align-top">{row.required ? 'Yes' : 'No'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * A section's settings, as an agent sends them: name, kind and values, a
 * group with each of its fields and their limits; then the shared look every
 * section takes, the same way (website#472 to #481).
 */
function SettingsTable({ id }: { id: string }) {
  const info = galleryInfo(id);
  if (!info) return null;
  return (
    <div className="flex flex-col gap-6">
      <RowsTable
        rows={settingRows(ownFields(info))}
        caption="Its settings"
        captionId="settings-title"
      />
      <RowsTable
        rows={lookRows()}
        caption="The look every section takes"
        captionId="look-title"
      />
    </div>
  );
}
