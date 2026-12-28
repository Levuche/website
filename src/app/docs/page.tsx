import type { Metadata } from 'next';
import Link from 'next/link';
import { DocsNav } from '@/components/content/docs-nav';
import { SearchBox } from '@/components/content/search-box';
import { SiteShell } from '@/components/site-shell';
import {
  CONTENT,
  getCollection,
  getContentTree,
  getEntryBodies,
  type EntryLink,
  type FolderNode,
} from '@/lib/content';
import {
  homeLinks,
  liveLinks,
  SITE_HOSTS,
  TROUBLE_HEADING,
  TROUBLE_ID,
  troubleItems,
  type DocsHomeRecord,
  type HomeLink,
} from '@/lib/docs-home';
import { pageMetadata } from '@/lib/metadata';
import { SECTION_HELP_FOLDER, SECTION_HELP_WORDS } from '@/lib/section-help';
import { seedCollection } from '@/lib/seed';
import { siteUrl } from '@/lib/site';

/** Addresses on these hosts count as this site's, a preview's included. */
const HOSTS = [...SITE_HOSTS, new URL(siteUrl).hostname];

// Read from Buildbase on each request (cached by the SDK client).
export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  path: '/docs',
  title: 'Docs: set up, edit and publish your page',
  image: '/og/docs.png',
  description:
    'How to make, edit and publish your Levuche page: guides, sections and fixes.',
});

/** Pages that already answer something, linked rather than written again. */
const ELSEWHERE: HomeLink[] = [
  { title: 'Pricing', text: 'What a page costs.', href: '/pricing' },
  {
    title: 'Examples',
    text: 'Pages to start from, by kind of creator.',
    href: '/examples',
  },
  {
    title: 'AI assistants',
    text: 'Connect an assistant that edits your page.',
    href: '/agents',
  },
];

/** Files for developers and AI tools. */
const FILES = [
  { title: 'components.json', href: '/components.json' },
  { title: 'examples.json', href: '/examples.json' },
  { title: 'llms.txt', href: '/llms.txt' },
];

const card =
  'bg-lv-surface border-lv-line text-lv-text hover:border-lv-brand rounded-card flex h-full flex-col gap-1.5 border p-6 no-underline';

/**
 * The docs home (#205): search, the main cards and Start here from the
 * `docs-home` collection, every guide with its one line and, folded under
 * it, the problems its "If something goes wrong" section answers
 * (website#385), and links to the pages that already answer the rest. Drawn
 * on the server, so it works with no scripts.
 */
export default async function DocsIndex() {
  const [tree, records, bodies] = await Promise.all([
    getContentTree('docs'),
    getCollection<DocsHomeRecord & Record<string, unknown>>(
      CONTENT.collections.docsHome
    ),
    getEntryBodies('docs'),
  ]);
  // The console's words; the seed's three cards when it has none, so the
  // home is never bare.
  // Every doc and folder that exists, so no card or Start here link leads
  // to a guide that isn't in Buildbase yet.
  const known = new Set<string>(tree.all.map((entry) => `/docs/${entry.path}`));
  const addFolders = (folders: typeof tree.folders) => {
    for (const folder of folders) {
      known.add(`/docs/${folder.path}`);
      addFolders(folder.folders);
    }
  };
  addFolders(tree.folders);
  const cards = homeLinks(records, 'card', HOSTS);
  const shownCards = liveLinks(
    cards.length
      ? cards
      : homeLinks(seedCollection(CONTENT.collections.docsHome), 'card'),
    known
  );
  // The picked docs, or else the first guides in their order.
  const picked = liveLinks(homeLinks(records, 'start-here', HOSTS), known);
  const guides = tree.folders.find((folder) => folder.slug === 'guides');
  const startHere: HomeLink[] = picked.length
    ? picked
    : (guides?.entries ?? []).slice(0, 3).map((entry) => ({
        title: entry.title,
        text: entry.description,
        href: `/docs/${entry.path}`,
      }));
  // Every guide with its one line, by folder. The help for each section has
  // a page of its own, so it is one link here, not a list of dozens.
  const under = (folder: FolderNode): EntryLink[] => [
    ...folder.entries,
    ...folder.folders.flatMap(under),
  ];
  const help = tree.folders.find(
    (folder) => folder.path === SECTION_HELP_FOLDER
  );
  const groups = [
    ...tree.folders
      .filter((folder) => folder !== help)
      .map((folder) => ({
        id: folder.id,
        name: folder.name,
        entries: under(folder),
      })),
    { id: 'more', name: 'More docs', entries: tree.entries },
  ].filter((group) => group.entries.length > 0);

  return (
    <SiteShell current="docs">
      {/* The same side navigation as every doc (website#385). */}
      <div className="max-w-layout md:px-gutter mx-auto grid grid-cols-1 items-start md:grid-cols-[240px_minmax(0,1fr)] md:gap-6">
        <aside className="max-md:border-lv-line max-md:px-gutter pt-7 max-md:order-last max-md:border-t max-md:pb-14">
          <DocsNav tree={tree} current="" />
        </aside>
        <div className="px-gutter flex min-w-0 flex-col gap-10 pt-7 pb-16">
          <div className="flex flex-col gap-4">
            <h1 className="text-h1 m-0">Docs</h1>
            <p className="text-lv-text-2 text-body m-0 leading-relaxed">
              How to make, edit and publish your Levuche page.
            </p>
            <div className="max-w-narrow">
              <SearchBox base="/docs" />
            </div>
          </div>

          {shownCards.length > 0 ? (
            <ul
              className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-5 p-0"
              data-docs-cards
            >
              {shownCards.map((link) => (
                <li key={link.href} className="m-0">
                  <Link href={link.href} className={card}>
                    <span className="text-lead font-bold">{link.title}</span>
                    {link.text ? (
                      <span className="text-lv-text-2 text-body leading-relaxed">
                        {link.text}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          {startHere.length > 0 ? (
            <section
              className="flex flex-col gap-3"
              aria-labelledby="start-here"
              data-start-here
            >
              <h2 id="start-here" className="text-h3 m-0">
                Start here
              </h2>
              <ol className="m-0 flex flex-col gap-2 pl-6">
                {startHere.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-lv-link font-semibold"
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {groups.map((group) => (
            <section
              key={group.id}
              className="flex flex-col gap-4"
              aria-labelledby={`docs-${group.id}`}
              data-docs-group
            >
              <h2 id={`docs-${group.id}`} className="text-h3 m-0">
                {group.name}
              </h2>
              <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-5 p-0 lg:grid-cols-2">
                {group.entries.map((entry) => {
                  const href = `/docs/${entry.path}`;
                  const problems = troubleItems(bodies.get(entry.id) ?? '');
                  return (
                    <li key={entry.id} className="flex min-w-0 flex-col gap-1">
                      <h3 className="text-body m-0 font-bold">
                        <Link href={href} className="text-lv-link">
                          {entry.title}
                        </Link>
                      </h3>
                      {entry.description ? (
                        <p className="text-lv-text-2 m-0 leading-relaxed">
                          {entry.description}
                        </p>
                      ) : null}
                      {problems.length > 0 ? (
                        <details data-trouble>
                          <summary className="text-lv-text-2 text-small cursor-pointer py-1 font-semibold">
                            {TROUBLE_HEADING}
                            <span className="sr-only">: {entry.title}</span>
                          </summary>
                          <ul className="text-small m-0 flex flex-col gap-1.5 pt-1 pl-5">
                            {problems.map((item, i) => (
                              <li key={i} className="break-words">
                                <Link
                                  href={`${href}#${TROUBLE_ID}`}
                                  className="text-lv-link"
                                >
                                  {item}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </details>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          {help ? (
            <section
              className="flex flex-col gap-2"
              aria-labelledby="section-help"
            >
              <h2 id="section-help" className="text-h3 m-0">
                {SECTION_HELP_WORDS.title}
              </h2>
              <p className="text-lv-text-2 m-0 leading-relaxed">
                How to add and set up each section of your page.{' '}
                <Link
                  href={`/docs/${help.path}`}
                  className="text-lv-link font-semibold"
                >
                  See the help for every section
                </Link>
              </p>
            </section>
          ) : null}

          <section className="flex flex-col gap-3" aria-labelledby="more">
            <h2 id="more" className="text-h3 m-0">
              Also on Levuche
            </h2>
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-4 p-0">
              {ELSEWHERE.map((link) => (
                <li key={link.href} className="m-0">
                  <Link href={link.href} className={card}>
                    <span className="font-bold">{link.title}</span>
                    <span className="text-lv-text-2">{link.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-lv-text-2 m-0">
              For developers and AI tools:{' '}
              {FILES.map((file, i) => (
                <span key={file.href}>
                  {i > 0 ? ', ' : ''}
                  {/* Files, not pages: plain links. */}
                  <a href={file.href} className="text-lv-link font-semibold">
                    {file.title}
                  </a>
                </span>
              ))}
              .
            </p>
          </section>
        </div>
      </div>
    </SiteShell>
  );
}
