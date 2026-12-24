import Link from 'next/link';
import { EntryList } from '@/components/content/entry-list';
import { Container, Section, SectionHeading } from '@/components/marketing';
import { FROM_THE_BLOG, newestPosts } from '@/lib/blog-hubs';
import type { EntryLink } from '@/lib/content';

/**
 * The newest posts, on the home page and /pricing, so the blog is linked
 * from the pages people land on and not only the footer (website#335). Left
 * out while there are no posts. The pages' Markdown twins
 * (src/lib/page-markdown.ts) list the same ones.
 */
export function FromTheBlog({
  posts,
  className,
}: {
  /** Every post, newest first. */
  posts: EntryLink[];
  className?: string;
}) {
  if (posts.length === 0) return null;
  return (
    <Section id="blog" className={className}>
      <Container className="flex flex-col gap-4">
        <SectionHeading>{FROM_THE_BLOG.title}</SectionHeading>
        <p className="text-lv-text-2 text-lead m-0 max-w-[60ch]">
          {FROM_THE_BLOG.intro}
        </p>
        <div className="mt-4">
          <EntryList items={newestPosts(posts)} base="/blog" showDate={false} />
        </div>
        <Link
          href="/blog"
          className="text-lv-link text-body mt-2 w-fit font-semibold"
        >
          {FROM_THE_BLOG.more}
        </Link>
      </Container>
    </Section>
  );
}
