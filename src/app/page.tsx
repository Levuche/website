import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import '@/components/home/home.css';
import { AddSections } from '@/components/home/add-sections';
import { AskSection } from '@/components/home/ask-section';
import { Compare } from '@/components/home/compare';
import { HomeDemo } from '@/components/home/home-demo';
import { KeepBar, KeepDialog } from '@/components/home/keep-page';
import { News } from '@/components/home/news';
import { MonthlySlider, StillHere } from '@/components/home/price';
import { Story } from '@/components/home/story';
import { FaqList } from '@/components/faq-list';
import { JsonLd } from '@/components/json-ld';
import { ShowcasePicture } from '@/components/showcases/picture';
import { SiteShell } from '@/components/site-shell';
import { Testimonials } from '@/components/testimonials';
import { Container } from '@/components/marketing';
import { homeFonts } from '@/app/home-fonts';
import { FROM_THE_BLOG, newestPosts, postsBeside } from '@/lib/blog-hubs';
import { publicOffers } from '@/lib/billing';
import {
  CONTENT,
  getCollection,
  getContentTree,
  getFaqs,
  getTestimonials,
} from '@/lib/content';
import { SESSION_COOKIE_NAME } from '@/lib/buildbase';
import { CATEGORIES, EXAMPLES } from '@/lib/examples';
import { GALLERY, galleryEntry } from '@/lib/gallery';
import {
  HERO_HEADLINE,
  HERO_LINE,
  HERO_PRICE_LINE,
  HOME_DESCRIPTION,
} from '@/lib/hero-copy';
import { newsCards } from '@/lib/home/news';
import { SWITCHES } from '@/lib/home/people';
import { fill } from '@/lib/home/words';
import { en as india } from '@/lib/india/en';
import { roundRate } from '@/lib/currency';
import { pageMetadata } from '@/lib/metadata';
import { pricesHere } from '@/lib/prices-here';
import { SELLER_FEE_LINE } from '@/lib/seller-fee';
import { getShowcases } from '@/lib/showcases';
import { absoluteUrl, site, youtubeUrl } from '@/lib/site';
import { faqJsonLd, websiteJsonLd } from '@/lib/site-seo';
import { cn } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const { words } = await pricesHere();
  return pageMetadata({
    path: '/',
    title: 'Levuche: Link in bio for everything you share and sell',
    absoluteTitle: true,
    description: words(HOME_DESCRIPTION),
  });
}

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.name,
  url: absoluteUrl('/'),
  logo: absoluteUrl('/levuche-icon-512.png'),
  sameAs: [youtubeUrl],
  parentOrganization: {
    '@type': 'Organization',
    name: site.owner.name,
    url: site.owner.url,
    founder: { '@type': 'Person', name: site.owner.founder },
  },
};

// The steps, features, testimonials and questions come from Buildbase
// Content, and the prices from Buildbase Billing, on each request (see
// src/lib/content.ts and docs/BUILDBASE.md). A section with nothing in
// Buildbase is left out.
export const dynamic = 'force-dynamic';

/**
 * The sections with a link of their own, as home always had: it is the page
 * search engines read most, so what it links to is found first.
 */
const SECTION_PAGES = [
  'creator-header',
  'link-list',
  'booking-card',
  'youtube-video',
  'testimonials',
  'faq-list',
  'image-grid',
  'newsletter-band',
] as const;

/** What an examples category is called in a sentence, where its id isn't it. */
const KINDS: Record<string, string> = {
  digital: 'digital products',
  writers: 'podcasts and writing',
  local: 'local businesses',
};

type Item = { title?: string; body?: string; order?: number };

/** Three pictures with a line each, and a link to the rest. */
function Cards({
  items,
  more,
}: {
  items: { href: string; title: string; body?: string; cover: ReactNode }[];
  more: { href: string; label: string };
}) {
  return (
    <>
      <ul className="cds">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>
              <span className="cover">{item.cover}</span> <h3>{item.title}</h3>{' '}
              {item.body ? <p>{item.body}</p> : null}
            </Link>
          </li>
        ))}
      </ul>
      <p>
        <Link href={more.href} className="more">
          {more.label}
        </Link>
      </p>
    </>
  );
}

export default async function HomePage() {
  const [steps, features, news, prices, testimonials, asked, showcases, blog] =
    await Promise.all([
      getCollection<Item>(CONTENT.collections.homeSteps),
      getCollection<Item>(CONTENT.collections.homeFeatures),
      getCollection(CONTENT.collections.homeNews).then(newsCards),
      pricesHere(),
      getTestimonials(),
      getFaqs(CONTENT.faqs.home),
      getShowcases(),
      getContentTree('blogs'),
    ]);
  // Only a visitor who sent a session cookie can turn out signed in, so
  // only their header holds the Dashboard button's place while that's
  // checked. A hint for the layout, never for access.
  const maybeSignedIn = Boolean(
    (await cookies()).get(SESSION_COOKIE_NAME)?.value
  );
  // One page, and several pages at one address (Buildbase Billing).
  const { addOns, currency, words } = prices;
  const offers = publicOffers(addOns, currency).filter((offer) => offer.once);
  const one = offers.find((offer) => !offer.grants.includes('pages'));
  const several = offers.find((offer) => offer.grants.includes('pages'));
  const major = (price?: string) => Number(price?.replace(/[^\d.]/g, ''));
  const once = major(one?.once);
  const dollars = major(
    publicOffers(addOns).find((offer) => offer.key === one?.key)?.once
  );
  // People in India can't sell from here yet, so the first words are about
  // the page, as /india has them (seller-countries.ts has the last).
  const inIndia = currency === 'inr';
  const rupees = inIndia && one?.once;
  // Written with the dollar prices in Buildbase Content.
  const faqs = asked.map((faq) => ({
    ...faq,
    question: words(faq.question),
    answer: words(faq.answer),
  }));
  const posts = newestPosts(postsBeside(blog.all, currency));
  const faq = faqJsonLd(faqs);

  return (
    // The page has one Keep this page on screen at a time (keep-page.tsx), so
    // the header leaves its own Get started out.
    <HomeDemo className={cn('lv-home', homeFonts)}>
      <SiteShell getStarted={false} maybeSignedIn={maybeSignedIn} nightFooter>
        <JsonLd data={organization} />
        <JsonLd data={websiteJsonLd()} />
        {faq ? <JsonLd data={faq} /> : null}

        <Story
          headline={
            rupees ? fill(india.headline, { price: rupees }) : HERO_HEADLINE
          }
          line={rupees ? india.line : HERO_LINE}
          inIndia={inIndia}
          examples={EXAMPLES.length}
          priceLine={words(HERO_PRICE_LINE)}
          kinds={CATEGORIES.map(({ id }) => ({
            href: `/examples/${id}`,
            label: KINDS[id] ?? id,
          }))}
        />

        <div className="after">
          <section id="sections" className="bnd add">
            <Container>
              <div className="hd2">
                <h2>Press what you want on it.</h2>
                <p className="lead">
                  These are {SWITCHES.length} of the{' '}
                  <Link href="/components" className="more">
                    {GALLERY.length} ready-made sections
                  </Link>
                  . Each one takes your colors and type, and fits phones and
                  computers by itself.
                </p>
              </div>
              <AddSections />
              {features.length > 0 ? (
                <dl id="features" className="kit6">
                  {features.map((feature) => (
                    <div key={feature.title}>
                      <dt>{feature.title}</dt>
                      <dd>{feature.body}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <p>
                Look closer at{' '}
                {SECTION_PAGES.map((id) => {
                  const entry = galleryEntry(id);
                  return entry ? (
                    <Fragment key={id}>
                      <Link
                        href={`/components/${id}`}
                        prefetch={false}
                        className="more"
                      >
                        {entry.name.toLowerCase()}
                      </Link>
                      ,{' '}
                    </Fragment>
                  ) : null;
                })}
                or{' '}
                <Link href="/docs" className="more">
                  how to set up each one
                </Link>
                .
              </p>
            </Container>
          </section>

          <section id="ask" className="bnd asks">
            <Container>
              <div className="hd2">
                <h2>Or just ask for it.</h2>
                <p className="lead">
                  Connect Levuche to Claude or ChatGPT and say what you want in
                  your own words. It builds the page and changes it while you
                  watch. Try it here:
                </p>
              </div>
              <AskSection />
              <p>
                <Link href="/agents" className="more">
                  Connect your AI assistant
                </Link>
              </p>
            </Container>
          </section>

          {/* Only where Buildbase has its words (src/lib/home/news.ts). */}
          {news.length > 0 ? (
            <section id="news" className="bnd tell">
              <Container>
                <div className="hd2">
                  <h2>Know what happens, without checking.</h2>
                  <p className="lead">
                    Levuche tells you on your phone, by email or in the apps you
                    already use. You choose what reaches you.
                  </p>
                </div>
                <News cards={news} />
                <p className="small">Samples, with made-up people.</p>
              </Container>
            </section>
          ) : null}

          <section id="compare" className="bnd">
            <Container>
              <h2>A list of buttons, or your page.</h2>
              <p className="lead">Same person, same links. Drag the line.</p>
              <Compare />
              <p>
                Using another link in bio tool now?{' '}
                <Link href="/blog/compare" className="more">
                  See how Levuche compares
                </Link>
              </p>
            </Container>
          </section>

          {/* The newest published showcases (src/lib/showcases.ts); left out
              until one is published, so home never shows an empty band. */}
          {showcases.length > 0 ? (
            <section id="showcases" className="bnd made">
              <Container>
                {/* Made-up creators, so never "real pages" (website#390). */}
                <h2>How we built these sample pages.</h2>
                <p className="lead">
                  Pages for made-up people, with what we asked the AI assistant
                  for, the settings and the screenshots.
                </p>
                <Cards
                  items={showcases.slice(0, 3).map((item) => ({
                    href: `/showcases/${item.slug}`,
                    title: item.title,
                    body: item.summary,
                    cover: item.coverImage ? (
                      <ShowcasePicture
                        src={item.coverImage}
                        alt=""
                        size={item.imageSizes[item.coverImage]}
                        sizes="(min-width: 760px) 33vw, 78vw"
                      />
                    ) : null,
                  }))}
                  more={{ href: '/showcases', label: 'See every showcase' }}
                />
              </Container>
            </section>
          ) : null}

          {testimonials.length > 0 ? (
            <section id="creators" className="bnd">
              <Container className="flex flex-col gap-10">
                <h2>What creators say</h2>
                <Testimonials items={testimonials} />
              </Container>
            </section>
          ) : null}

          <section id="pricing" className="bnd cost">
            <Container className="g">
              <div>
                {one ? (
                  <>
                    <p className="big9">{one.once}</p>
                    <h2>Once, for one page.</h2>
                  </>
                ) : (
                  <h2>Pay once. No monthly fee.</h2>
                )}
                <p className="lead">
                  Build it and send friends a private preview for free. You pay
                  when you put it online, and you can get all your money back
                  within 14 days.
                </p>
                {several ? (
                  <p className="or">
                    <b>{several.once}</b>
                    <span>
                      Once, for up to 10 pages at one address, with a menu
                      between them.
                    </span>
                  </p>
                ) : null}
                {one && once > 0 ? (
                  <MonthlySlider
                    once={once}
                    currency={currency}
                    rate={roundRate(once, dollars)}
                  />
                ) : null}
                <p className="small">
                  {words(SELLER_FEE_LINE)}{' '}
                  <Link href="/pricing" className="more">
                    Pricing details
                  </Link>
                </p>
              </div>
              <StillHere
                steps={steps.flatMap((step) =>
                  step.title ? [words(step.title)] : []
                )}
              />
            </Container>
          </section>

          {faqs.length > 0 ? (
            <section id="faq" className="bnd">
              <Container className="qs">
                <h2>Questions</h2>
                <FaqList faqs={faqs} openFirst />
              </Container>
            </section>
          ) : null}

          {posts.length > 0 ? (
            <section
              id="blog"
              // Under the questions it shares their space.
              className={cn('bnd', faqs.length > 0 && 'blg-under', 'blg')}
            >
              <Container>
                <h2>{FROM_THE_BLOG.title}</h2>
                <Cards
                  items={posts.map((post) => ({
                    href: `/blog/${post.path}`,
                    title: post.title,
                    body: post.description ?? undefined,
                    cover: post.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.image}
                        alt=""
                        width={1200}
                        height={630}
                        loading="lazy"
                      />
                    ) : null,
                  }))}
                  more={{ href: '/blog', label: FROM_THE_BLOG.more }}
                />
              </Container>
            </section>
          ) : null}
        </div>
      </SiteShell>
      <KeepBar />
      <KeepDialog />
    </HomeDemo>
  );
}
