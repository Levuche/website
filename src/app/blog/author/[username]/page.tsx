import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { Breadcrumbs } from '@/components/content/entry-page';
import { EntryList } from '@/components/content/entry-list';
import { AuthorCard, authorPath } from '@/components/content/post-parts';
import { JsonLd } from '@/components/json-ld';
import { SiteShell } from '@/components/site-shell';
import { getAuthors, getContentTree, getTags } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { absoluteUrl, site } from '@/lib/site';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ username: string }> };

/** The author with this username and their published posts, newest first. */
const load = cache(async (username: string) => {
  const [authors, tree, tags] = await Promise.all([
    getAuthors(),
    getContentTree('blogs'),
    getTags('blogs'),
  ]);
  const author = authors.find((a) => a.username === username) ?? null;
  const posts = author
    ? tree.all.filter((post) => post.authorIds.includes(author.id))
    : [];
  return { author, posts, authors, tags };
});

async function usernameOf(params: Props['params']) {
  return decodeURIComponent((await params).username).toLowerCase();
}

function describe(name: string, role: string, bio: string) {
  if (!bio)
    return `Posts by ${name}${role ? `, ${role}` : ''}, on the Levuche blog: guides, comparisons and ideas for creators who share and sell from one page.`;
  // A short bio says too little in search (website#520): add where to read.
  if (bio.length < 70)
    return `${bio.replace(/[.!?]?$/, '.')} Read ${name}’s posts on the Levuche blog.`;
  return bio.length > 160
    ? `${bio.slice(0, 157).replace(/\s+\S*$/, '')}…`
    : bio;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { author } = await load(await usernameOf(params));
  if (!author) return {};
  return pageMetadata({
    path: authorPath(author),
    title: `${author.name} · Blog`,
    description: describe(author.name, author.role, author.bio),
    image: '/og/blog.png',
    profile: { username: author.username },
  });
}

/**
 * /blog/author/<username>: who an author is (Content, Blogs, Manage authors,
 * with role and bio from the blog-authors collection) and every post they
 * wrote, with ProfilePage and Person JSON-LD. An author with no published
 * post still has a page, so a byline never links to a 404.
 */
export default async function AuthorPage({ params }: Props) {
  const { author, posts, authors, tags } = await load(await usernameOf(params));
  if (!author) notFound();
  const url = absoluteUrl(authorPath(author));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    mainEntity: {
      '@type': 'Person',
      name: author.name,
      url,
      ...(author.image ? { image: author.image } : {}),
      ...(author.role ? { jobTitle: author.role } : {}),
      ...(author.bio ? { description: author.bio } : {}),
      ...(author.links.length
        ? { sameAs: author.links.map((link) => link.url) }
        : {}),
      worksFor: {
        '@type': 'Organization',
        name: site.name,
        url: absoluteUrl('/'),
      },
    },
  };
  return (
    <SiteShell current="blog">
      <div className="max-w-layout px-gutter mx-auto flex flex-col gap-8 pt-6 pb-16">
        <JsonLd data={jsonLd} />
        <Breadcrumbs
          crumbs={[
            { label: 'Blog', href: '/blog' },
            { label: 'Authors', href: '/blog/author' },
          ]}
          current={author.name}
        />
        <h1 className="text-h1 m-0">{author.name}</h1>
        <div className="max-w-article">
          <AuthorCard author={author} />
        </div>
        <section aria-labelledby="author-posts" className="flex flex-col gap-4">
          <h2 id="author-posts" className="text-h3 m-0">
            Posts by {author.name}
          </h2>
          {posts.length > 0 ? (
            <EntryList
              items={posts}
              base="/blog"
              showDate={true}
              tags={tags}
              authors={authors}
            />
          ) : (
            <p className="text-lv-text-2 m-0">No posts yet.</p>
          )}
        </section>
      </div>
    </SiteShell>
  );
}
