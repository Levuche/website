import { loadPageWords, type PageWordsInput } from '@levuche/ui';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import '@/components/home/home.css';
import { homeFonts } from '@/app/home-fonts';
import { FaqList } from '@/components/faq-list';
import { IndiaDemo, IndiaStart } from '@/components/home/india-demo';
import { IndiaLanguages } from '@/components/home/india-languages';
import { KeepBar, KeepDialog } from '@/components/home/keep-page';
import { StillHere } from '@/components/home/price';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import { getAddOns, pageOnce } from '@/lib/billing';
import { SESSION_COOKIE_NAME } from '@/lib/buildbase';
import { fill } from '@/lib/home/words';
import { indiaPath, PACKS } from '@/lib/india';
import { INDIA_PRICE, openOn, type IndiaPack } from '@/lib/india/pack';
import { pageMetadata } from '@/lib/metadata';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';
import { INDIA_FONTS } from './fonts';

/** For ads only: search engines have the home page. */
export const indiaMetadata = (pack: IndiaPack): Metadata => ({
  ...pageMetadata({
    path: indiaPath(pack.language),
    title: pack.title,
    description: pack.line,
  }),
  robots: { index: false, follow: true },
});

export type Asked = Promise<Record<string, string | string[] | undefined>>;

/**
 * The page ads in India open, in one language: the home page's "make it"
 * first screen with Indian businesses, then what a page has, the price, a few
 * questions and the terms in short. Everything it says is in its pack
 * (src/lib/india/pack.ts).
 */
export async function IndiaPage({
  pack,
  asked,
}: {
  pack: IndiaPack;
  asked: Asked;
}) {
  const { language, header, footer } = pack;
  const start = openOn(pack, (await asked).for);
  const maybeSignedIn = Boolean(
    (await cookies()).get(SESSION_COOKIE_NAME)?.value
  );
  // Rupees for everyone who opens it, wherever they are, never dollars.
  const price = pageOnce(await getAddOns(), 'inr') || INDIA_PRICE;
  const say = (text: string) => fill(text, { price, owner: site.owner.name });
  const fonts = INDIA_FONTS[language];
  const languages = PACKS.map((one) => ({
    language: one.language,
    own: one.own,
    href: indiaPath(one.language),
  }));

  return (
    <div
      lang={language}
      data-indian={fonts ? '' : undefined}
      className={cn('india', fonts?.className)}
      style={fonts ? ({ '--india': fonts.body } as CSSProperties) : undefined}
    >
      <IndiaDemo
        start={start}
        businesses={pack.businesses}
        words={pack.words}
        sections={pack.sections ?? (await sectionWords(language))}
        sky={pack.sky}
        className={cn('lv-home', homeFonts)}
      >
        <SiteShell
          getStarted={false}
          maybeSignedIn={maybeSignedIn}
          skip={header.skip}
          header={{
            menu: header.menu,
            logIn: header.logIn,
            dashboard: header.dashboard,
            links: [
              { href: '/docs', label: header.help, id: 'docs' },
              { href: '/contact', label: header.contact },
            ],
            aside: (
              <IndiaLanguages
                label={header.language}
                here={language}
                all={languages}
              />
            ),
          }}
          footer={
            <footer data-lv="dark" className="border-lv-line border-t">
              <div className="text-lv-text-3 max-w-layout px-gutter text-small mx-auto flex flex-col gap-5 py-10">
                <nav
                  aria-label={header.language}
                  className="flex flex-wrap gap-x-6 gap-y-2"
                >
                  {languages.map((one) => (
                    <a
                      key={one.language}
                      href={one.href}
                      lang={one.language}
                      aria-current={
                        one.language === language ? 'page' : undefined
                      }
                      className="text-lv-link inline-flex min-h-6 items-center"
                    >
                      {one.own}
                    </a>
                  ))}
                </nav>
                <nav
                  aria-label={footer.label}
                  className="flex flex-wrap gap-x-6 gap-y-2"
                >
                  {(
                    [
                      ['/terms', footer.terms],
                      ['/privacy', footer.privacy],
                      ['/cookies', footer.cookies],
                      ['/refunds', footer.refunds],
                      ['/contact', header.contact],
                    ] as const
                  ).map(([href, name]) => (
                    <Link
                      key={href}
                      href={href}
                      className="text-lv-link inline-flex min-h-6 items-center"
                    >
                      {name}
                    </Link>
                  ))}
                </nav>
                <p className="m-0">© 2026 {say(footer.owner)}</p>
              </div>
            </footer>
          }
        >
          <IndiaStart
            headline={say(pack.headline)}
            line={pack.line}
            small={pack.small}
            people={pack.businesses.map(({ id }) => id)}
          />

          <div className="after">
            <section id="what" className="bnd add">
              <Container>
                <h2>{pack.gives.title}</h2>
                <dl className="kit6">
                  {pack.gives.items.map(([name, about]) => (
                    <div key={name}>
                      <dt>{name}</dt>
                      <dd>{about}</dd>
                    </div>
                  ))}
                </dl>
              </Container>
            </section>

            <section id="price" className="bnd cost">
              <Container className="g">
                <div>
                  <p className="big9 rs">{price}</p>
                  <h2>{pack.price.title}</h2>
                  <p className="lead">{pack.price.text}</p>
                  <p className="small">{pack.price.where}</p>
                  <p className="small">
                    <Link href="/refunds" className="more">
                      {pack.price.refunds}
                    </Link>
                  </p>
                </div>
                <StillHere steps={pack.steps} />
              </Container>
            </section>

            <section id="questions" className="bnd">
              <Container className="qs">
                <h2>{pack.questions.title}</h2>
                <FaqList
                  faqs={pack.questions.items.map(([question, answer]) => ({
                    question: say(question),
                    answer: say(answer),
                  }))}
                  openFirst
                />
              </Container>
            </section>

            <section id="terms" className="bnd">
              <Container className="qs">
                <h2>{pack.terms.title}</h2>
                <div className="rules">
                  <ul>
                    {pack.terms.items.map((rule) => (
                      <li key={rule}>{say(rule)}</li>
                    ))}
                  </ul>
                  <p className="small">
                    {pack.terms.note}{' '}
                    <Link href="/terms" className="more">
                      {pack.terms.full}
                    </Link>
                  </p>
                </div>
              </Container>
            </section>
          </div>
        </SiteShell>
        <KeepBar />
        <KeepDialog page={indiaPath(language)} price={price} />
      </IndiaDemo>
    </div>
  );
}

/** What the sections on these pages say themselves, as ui has it. */
async function sectionWords(language: string): Promise<PageWordsInput> {
  const { mapCard, videoTile, collection, eventList, props } =
    await loadPageWords(language);
  return { mapCard, videoTile, collection, eventList, props };
}
