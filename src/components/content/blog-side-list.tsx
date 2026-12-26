import { SideList } from '@/components/side-list';
import { entriesUnder, type FolderNode } from '@/lib/content';

const WORDS = {
  groups: 'Topics',
  items: 'Topics',
  all: 'All posts',
  find: 'Find a topic',
  none: 'No topic has that name yet.',
};

/**
 * The blog's topics down the side (website#682): its top folders in
 * Buildbase with how many posts each holds, and the open one's sub-folders
 * under it.
 */
export function BlogSideList({
  folders,
  current = '',
  total,
}: {
  /** The blog's top folders. */
  folders: FolderNode[];
  /** The path of the folder whose page this is; none on /blog. */
  current?: string;
  total: number;
}) {
  const holds = (folder: FolderNode) =>
    current === folder.path || current.startsWith(`${folder.path}/`);
  return (
    <SideList
      groups={folders.map((folder) => ({
        id: folder.path,
        title: folder.name,
        href: `/blog/${folder.path}`,
        count: entriesUnder(folder).length,
        items: folder.folders.map((child) => ({
          label: child.name,
          href: `/blog/${child.path}`,
          current: holds(child),
        })),
      }))}
      words={WORDS}
      open={folders.find(holds)?.path ?? null}
      allHref="/blog"
      total={total}
    />
  );
}
