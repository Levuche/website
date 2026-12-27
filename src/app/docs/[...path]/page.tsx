import type { Metadata } from 'next';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { cache } from 'react';
import { DocsNav } from '@/components/content/docs-nav';
import {
  EntryPage,
  folderCrumbs,
  pageTurn,
} from '@/components/content/entry-page';
import { FolderPage } from '@/components/content/folder-page';
import { SiteShell } from '@/components/site-shell';
import { SearchBox } from '@/components/content/search-box';
import {
  type EntryLink,
  findFolder,
  getContentTree,
  getEntry,
  getTags,
  tagsOf,
} from '@/lib/content';
import { GALLERY, GALLERY_GROUPS, galleryEntry } from '@/lib/gallery';
import { fitSentences, sectionImage, sectionMeta } from '@/lib/gallery-seo';
import { entryImage, pageMetadata } from '@/lib/metadata';
import { pageHref, pageOf, pagedTitle } from '@/lib/paging';
import {
  askedPage,
  metadataPage,
  pageOrNotFound,
  type SearchParams,
} from '@/lib/paging-route';
import { readTogether } from '@/lib/read-all';
import {
  helpSectionId,
  isSharedHelpDescription,
  SECTION_HELP_FALLBACK,
  SECTION_HELP_FOLDER,
  SECTION_HELP_WORDS,
  sectionHelpTitle,
} from '@/lib/section-help';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<SearchParams>;
};

// Long enough for search to show what the docs hold (website#520).
const DESCRIPTION =
  'Short guides to setting up and running your Levuche page: editing, your brand, publishing, short links, your own domain, stats and AI assistants.';

/**
 * A path under /docs names a page (`folder/slug`) or a folder (`folder`), as
 * filed in Buildbase. Cached per request, so the metadata and the page share
 * one read.
 */
const load = cache(async (path: string) => {
  const [tree, item] = await readTogether(
    () => getContentTree('docs'),
    (coming) => getEntry('docs', path, coming)
  );
  const folder = item ? null : findFolder(tree, path);
  const parent = path.split('/').slice(0, -1).join('/');
  const above = parent ? findFolder(tree, parent) : null;
  const parents = above ? [...above.parents, above.folder] : [];
  return { tree, item, folder, parents };
});

/**
 * The section help under the gallery's own headings, so all of it shows on
 * one page (website#340). A doc for no known section goes last.
 */
function helpGroups(entries: EntryLink[]) {
  const groupOf = (entry: EntryLink) =>
    galleryEntry(helpSectionId(entry.path) ?? '')?.group;
  return [
    ...GALLERY_GROUPS.map(({ id, title }) => ({
      title,
      items: entries.filter((entry) => groupOf(entry) === id),
    })),
    { title: 'More', items: entries.filter((entry) => !groupOf(entry)) },
  ].filter((group) => group.items.length > 0);
}

async function pathOf(params: Props['params']) {
  return (await params).path.map(decodeURIComponent).join('/');
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const path = await pathOf(params);
  const { item, folder } = await load(path);
  if (item) {
    // A section's help says which section it is for in its title and
    // description, with the section's share picture (website#340), unless
    // Buildbase sets an SEO title or description that says more.
    const id = helpSectionId(path);
    const section = id ? sectionMeta(id) : null;
    return pageMetadata({
      path: `/docs/${path}`,
      // Its Markdown twin, for agents (#208).
      types: { 'text/markdown': `/docs/${path}.md` },
      title: section
        ? sectionHelpTitle(item.seo?.title, section.name, item.title)
        : item.seo?.title || item.title,
      description:
        (!(section && isSharedHelpDescription(item.seo?.description ?? '')) &&
          item.seo?.description) ||
        (section
          ? fitSentences([
              `How to add the ${section.name} section to your Levuche page and set it up.`,
              `${section.summary}.`,
            ])
          : item.description || DESCRIPTION),
      // The thumbnail set on it in Buildbase, else the section's or the
      // docs' image.
      image: entryImage(
        item.image,
        section && id ? sectionImage(id) : '/og/docs.png'
      ),
    });
  }
  if (folder) {
    const isHelp = path === SECTION_HELP_FOLDER;
    // The section help is one page, whatever ?page says.
    const page = isHelp ? 1 : metadataPage(await searchParams);
    return pageMetadata({
      path: pageHref(`/docs/${path}`, page),
      // Its Markdown twin, for agents (#208).
      types: { 'text/markdown': `/docs/${path}.md` },
      title: isHelp
        ? SECTION_HELP_WORDS.title
        : pagedTitle(`${folder.folder.name} · Docs`, page),
      description: isHelp
        ? `How to add and set up each of the ${GALLERY.length} sections on your Levuche page: links, video, music, booking, reviews and more.`
        : DESCRIPTION,
      image: '/og/docs.png',
    });
  }
  return {};
}

export default async function DocsEntry({ params, searchParams }: Props) {
  const path = await pathOf(params);
  const { tree, item, folder, parents } = await load(path);
  if (!item && !folder) {
    // A known section whose help isn't published yet goes to the general
    // guide, so its section page's help link never ends in a 404 (#505).
    const id = helpSectionId(path);
    if (id && galleryEntry(id)) redirect(SECTION_HELP_FALLBACK);
    notFound();
  }
  // A folder's pages come 20 at a time (#203), but the section help is all
  // on one page, so its old page 2 goes there.
  const isHelp = Boolean(folder) && path === SECTION_HELP_FOLDER;
  const asked = folder ? askedPage(await searchParams, `/docs/${path}`) : 1;
  if (isHelp && asked > 1) permanentRedirect(`/docs/${path}`);
  const entries = folder?.folder.entries ?? [];
  const paged = isHelp
    ? pageOf(entries, 1, Math.max(1, entries.length))
    : folder
      ? pageOrNotFound(entries, asked)
      : null;
  const link = item ? tree.all.find((entry) => entry.id === item._id) : null;
  // Previous and next within its folder, in the folder's order (`order:`).
  const siblings = link?.folder
    ? (findFolder(tree, link.folder.path)?.folder.entries ?? [])
    : tree.entries;
  const turn = link ? pageTurn(siblings, link.id) : undefined;
  // A section's help (components/<id>) links back to the section's page.
  const sectionId = item ? helpSectionId(path) : null;
  const section = sectionId ? galleryEntry(sectionId) : undefined;
  const tags = link?.tagIds.length
    ? tagsOf(link.tagIds, await getTags('docs'))
    : [];
  return (
    <SiteShell current="docs">
      <div className="max-w-layout md:px-gutter mx-auto grid grid-cols-1 items-start md:grid-cols-[240px_minmax(0,1fr)] md:gap-6">
        <aside className="max-md:border-lv-line max-md:px-gutter pt-7 max-md:order-last max-md:border-t max-md:pb-14">
          <SearchBox base="/docs" className="mb-5" />
          <DocsNav tree={tree} current={path} />
        </aside>
        {item ? (
          <EntryPage
            item={item}
            path={path}
            base="/docs"
            crumbs={folderCrumbs('/docs', 'Docs', parents)}
            tags={tags}
            turn={turn}
            {...(section
              ? { section: { id: section.id, name: section.name } }
              : {})}
          />
        ) : folder && paged ? (
          <FolderPage
            folder={folder.folder}
            paged={paged}
            base="/docs"
            crumbs={folderCrumbs('/docs', 'Docs', folder.parents)}
            {...(isHelp
              ? { words: SECTION_HELP_WORDS, groups: helpGroups(entries) }
              : {})}
          />
        ) : null}
      </div>
    </SiteShell>
  );
}
