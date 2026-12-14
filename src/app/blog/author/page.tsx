import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/content/entry-page';
import { AuthorAvatar, authorPath } from '@/components/content/post-parts';
import { SiteShell } from '@/components/site-shell';
import { getAuthors, getContentTree } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = pageMetadata({
  path: '/blog/author',
  title: 'Authors · Blog',
  description:
    'The people who write the Levuche blog, with guides, comparisons and ideas for creators who share and sell from one page.',
  image: '/og/blog.png',
});

/** /blog/author: everyone with a published post, with how many they wrote. */
export default async function Authors() {
  const [authors, tree] = await Promise.all([
    getAuthors(),
    getContentTree('blogs'),
  ]);
  const withPosts = authors
    .map((author) => ({
      author,
      count: tree.all.filter((post) => post.authorIds.includes(author.id))
        .length,
    }))
    .filter(({ count }) => count > 0);
  return (
    <SiteShell current="blog">
      <div className="max-w-layout px-gutter mx-auto flex flex-col gap-8 pt-6 pb-16">
        <Breadcrumbs
          crumbs={[{ label: 'Blog', href: '/blog' }]}
          current="Authors"
        />
        <h1 className="text-h1 m-0">Authors</h1>
        {withPosts.length > 0 ? (
          <ul className="max-w-article m-0 grid list-none grid-cols-1 gap-4 p-0">
            {withPosts.map(({ author, count }) => (
              <li key={author.id} className="m-0">
                <Link
                  href={authorPath(author)}
                  className="bg-lv-surface border-lv-line text-lv-text hover:border-lv-brand rounded-card flex items-center gap-4 border p-5 no-underline"
                >
                  <AuthorAvatar author={author} size="lg" />
                  <span className="flex flex-col gap-1">
                    <span className="text-lead font-bold">{author.name}</span>
                    {author.role ? (
                      <span className="text-lv-text-2 text-small">
                        {author.role}
                      </span>
                    ) : null}
                    <span className="text-lv-text-3 text-small">
                      {count} {count === 1 ? 'post' : 'posts'}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-lv-text-2 m-0">No posts yet. Check back soon.</p>
        )}
      </div>
    </SiteShell>
  );
}
