import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/site-shell';
import { feedbackPage, type FeedbackResult } from '@/lib/docs-feedback';
import { pageMetadata } from '@/lib/metadata';

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = {
  ...pageMetadata({
    path: '/docs/feedback',
    title: 'Thanks for your answer',
    image: '/og/docs.png',
    description: 'What became of your answer to “Was this helpful?”.',
  }),
  robots: { index: false, follow: false },
};

const SAID: Record<FeedbackResult, { title: string; text: string }> = {
  sent: {
    title: 'Thanks for your answer',
    text: 'It helps us see which pages need more work.',
  },
  closed: {
    title: 'Answers aren’t open yet',
    text: 'Nothing was sent. Try again another day.',
  },
  busy: {
    title: 'Too many answers just now',
    text: 'Nothing was sent. Wait a minute, then try again.',
  },
  failed: {
    title: 'Your answer didn’t send',
    text: 'Nothing was sent. Go back and try again.',
  },
};

const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

/**
 * Where "Was this helpful?" lands without scripts (#214): what became of
 * the answer, and a way back to the page it was about.
 */
export default async function DocsFeedback({ searchParams }: Props) {
  const params = await searchParams;
  const asked = one(params.result) ?? '';
  const result: FeedbackResult =
    asked in SAID ? (asked as FeedbackResult) : 'failed';
  const from = feedbackPage(one(params.from));
  const said = SAID[result];
  return (
    <SiteShell current="docs">
      <div className="max-w-narrow px-gutter mx-auto flex flex-col gap-4 pt-10 pb-16">
        <h1 className="text-h1 m-0" data-feedback-result={result}>
          {said.title}
        </h1>
        <p className="text-lv-text-2 text-body m-0">{said.text}</p>
        <Link href={from ?? '/docs'} className="text-lv-link font-semibold">
          {from ? 'Back to the page' : 'Back to the docs'}
        </Link>
      </div>
    </SiteShell>
  );
}
