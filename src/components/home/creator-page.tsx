import { galleryOf } from '@/lib/home/blocks';
import type { CSSProperties, ReactNode } from 'react';
import { Drawing } from '@/components/home/drawing';
import { SOCIAL_ICONS } from '@/components/home/drawings';
import { demoStyle, demoWords, type Demo } from '@/lib/home/demo';
import { placesOf, type LayoutId } from '@/lib/home/layouts';
import type { More } from '@/lib/home/more';
import { moreOf, personOf } from '@/lib/home/everyone';
import { type Person, type SectionId, type Theme } from '@/lib/home/people';

/** A person's colours and type, as the variables home.css draws with. */
export function themeStyle(theme: Theme): CSSProperties {
  return {
    '--bg': theme.background,
    '--sf': theme.surface,
    '--s2': theme.surface2,
    '--bd': theme.border,
    '--tx': theme.text,
    '--t2': theme.text2,
    '--ac': theme.accent,
    '--oa': theme.onAccent,
    '--hf': theme.headingFont,
    '--bf': theme.bodyFont,
    '--hw': theme.headingWeight ?? 700,
    '--hs': theme.nameSize ?? '36px',
    '--hc': theme.nameCase ?? 'none',
    '--ns': theme.numbers ?? 1,
    '--r': theme.radius ?? '16px',
    '--br': theme.buttonRadius ?? '99px',
    '--avr': theme.pictureRadius ?? '50%',
  } as CSSProperties;
}

/**
 * A name they typed can have a longer word than a phone has room for. It is
 * set smaller then, down to half; the example names all fit.
 */
function fit(name: string): CSSProperties {
  const longest = Math.max(...name.split(/\s+/).map((word) => word.length));
  return longest > 9
    ? ({ '--fit': Math.max(0.5, 9 / longest).toFixed(2) } as CSSProperties)
    : {};
}

export type Words = ReturnType<typeof demoWords>;

/** What the phone puts in place of the plain words, to type on them. */
export type Parts = {
  name?: ReactNode;
  tagline?: ReactNode;
  title?: ReactNode;
  body?: ReactNode;
  buy?: ReactNode;
  /** Drawn over a section: its arrows. */
  over?: (section: SectionId) => ReactNode;
};

/**
 * A creator's page, drawn the way Levuche draws its sections. It is a
 * picture of a page: nothing in it is a heading or a link, so the home
 * page's own outline stays clean.
 */
export function CreatorPage({
  demo,
  sections = demo.sections,
  wide = false,
  parts = {},
}: {
  demo: Demo;
  sections?: SectionId[];
  wide?: boolean;
  parts?: Parts;
}) {
  const person = personOf(demo.person);
  const { theme, cards } = demoStyle(demo);
  const words = demoWords(demo);
  const places = wide ? placesOf(demo.layout, sections) : [];
  return (
    <div
      className={wide ? 'pg wide' : 'pg'}
      data-l={demo.layout}
      data-cards={cards}
      style={{ ...themeStyle(theme), ...fit(demo.name) }}
    >
      {sections.map((id, at) => (
        <div
          key={id}
          data-s={id}
          data-w={places[at]?.w}
          className={`blk ${KIND[id]}`}
          style={
            places[at] && {
              gridColumn: `${places[at].x + 1} / span ${places[at].w}`,
              gridRow: `${places[at].row + 1} / span ${places[at].rows}`,
            }
          }
        >
          <SectionBody
            id={id}
            layout={demo.layout}
            person={person}
            more={moreOf(demo.person)}
            words={words}
            price={demo.price}
            parts={parts}
          />
          {parts.over?.(id)}
        </div>
      ))}
    </div>
  );
}

/** A song's shape, in percent of its height. */
const WAVE = [30, 55, 80, 45, 95, 60, 35, 75, 100, 50, 70, 40, 85, 55, 30, 65];

/** Each section's own classes in home.css. */
const KIND: Record<SectionId, string> = {
  profile: 'hd',
  product: 'card prod',
  tips: 'card bk',
  links: 'lks',
  booking: 'card bk',
  video: 'vid',
  form: 'nl',
  gallery: 'gal',
  map: 'card mp',
  faq: 'qa',
  list: 'card ls',
  shelf: 'shf',
  dates: 'card dt',
  track: 'card tk',
  stats: 'st',
  steps: 'card sp',
  compare: 'cmp',
  note: 'nt',
};

function SectionBody({
  id,
  layout,
  person,
  more,
  words,
  price,
  parts,
}: {
  id: SectionId;
  layout: LayoutId;
  person: Person;
  more: More;
  words: Words;
  price: number;
  parts: Parts;
}) {
  switch (id) {
    case 'profile':
      return (
        <>
          <span className="av">
            <Drawing
              picture={
                layout === 'poster' ? person.product.picture : person.picture
              }
            />
          </span>
          <div className="nm">{parts.name ?? words.name}</div>
          <p>{parts.tagline ?? words.tagline}</p>
          <span className="so">
            {person.socials.map((icon) => (
              <i key={icon}>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden
                  dangerouslySetInnerHTML={{ __html: SOCIAL_ICONS[icon] }}
                />
              </i>
            ))}
          </span>
        </>
      );
    case 'product': {
      const { onPicture, onPictureColor, picture, button } = person.product;
      return (
        <>
          <div className="pic">
            <Drawing picture={picture} />
            {onPicture ? (
              <b aria-hidden style={{ color: onPictureColor ?? '#fff' }}>
                {onPicture}
              </b>
            ) : null}
          </div>
          <div>
            <div className="h">{parts.title ?? words.title}</div>
            <p>{parts.body ?? words.body}</p>
          </div>
          <div className="row">
            <span className="pr">${price}</span>
            {parts.buy ?? <span className="b">{button}</span>}
          </div>
        </>
      );
    }
    case 'tips':
      return (
        <>
          <div>
            <div className="h">Leave a tip</div>
            <p>If something here helped.</p>
          </div>
          <div className="amts">
            <span>$3</span>
            <span className="on">$5</span>
            <span>$10</span>
          </div>
          <span className="b w">Tip $5</span>
        </>
      );
    case 'links':
      return person.links.map((link) => (
        <div key={link.title} className="lk">
          <span className="th">
            <Drawing picture={link.picture} />
          </span>
          <span>
            {link.title} <small>{link.body}</small>
          </span>
        </div>
      ));
    case 'booking':
      return (
        <>
          <div>
            <div className="h">{person.booking.title}</div>
            <p>{person.booking.body}</p>
          </div>
          <div className="row">
            <span>{person.booking.length}</span>
            <strong>{person.booking.price}</strong>
          </div>
          <span className="b w">{person.booking.button}</span>
        </>
      );
    case 'video':
      return (
        <>
          <div className="pic">
            <Drawing picture={person.video.picture} />
          </div>
          <p>{person.video.title}</p>
        </>
      );
    case 'form':
      return (
        <>
          <div>
            <div className="h">{person.form.title}</div>
            <p>{person.form.body}</p>
          </div>
          <div className="join">
            <span>Your email</span>
            <span className="b">Join</span>
          </div>
        </>
      );
    case 'gallery':
      return galleryOf(person, more, layout).map((picture, i) => (
        <div key={i}>
          <Drawing picture={picture} />
        </div>
      ));
    case 'map':
      return (
        <>
          <div className="m">
            <Drawing picture={['map']} />
          </div>
          <div>
            <div className="h">{more.place.title}</div>
            <p>{more.place.text}</p>
          </div>
          <div className="hrs">
            {more.place.hours.map(({ days, time }) => (
              <span key={days}>
                <b>{days}</b> {time}
              </span>
            ))}
          </div>
        </>
      );
    case 'list':
      return (
        <>
          <div className="h">{more.goods.title}</div>
          {more.goods.items.map((item) => (
            <div key={item.title} className="li">
              <span>
                {item.title} <small>{item.text}</small>
              </span>
              <i />
              <b>{item.price}</b>
              {more.goods.button ? (
                <span className="b">{more.goods.button}</span>
              ) : null}
            </div>
          ))}
        </>
      );
    case 'shelf':
      return (
        <>
          <div className="h">{more.goods.title}</div>
          <div className="g">
            {more.goods.items.map((item) => (
              <div key={item.title}>
                <div className="pic">
                  <Drawing picture={item.picture} />
                </div>
                <span>{item.title}</span>
                <b>{item.price}</b>
              </div>
            ))}
          </div>
        </>
      );
    case 'dates':
      return more.dates.map((date) => (
        <div key={date.title} className="d">
          <span className="day">
            <b>{date.day}</b> {date.month}
          </span>
          <span>
            {date.title} <small>{date.text}</small>
          </span>
        </div>
      ));
    case 'track':
      return (
        <>
          <div className="pic">
            <Drawing picture={more.track.picture} />
          </div>
          <div className="now">
            <span>
              {more.track.title} <small>{more.track.text}</small>
            </span>
            <span className="wv">
              {WAVE.map((height, i) => (
                <i key={i} style={{ height: `${height}%` }} />
              ))}
            </span>
          </div>
          <span className="pl" />
        </>
      );
    case 'stats':
      return more.stats.map((stat) => (
        <div key={stat.label}>
          <b>{stat.value}</b>
          <span>{stat.label}</span>
        </div>
      ));
    case 'steps':
      return (
        <>
          <div className="h">{more.steps.title}</div>
          {more.steps.items.map((step) => (
            <div key={step.when} className="s">
              <small>{step.when}</small> {step.title}
            </div>
          ))}
        </>
      );
    case 'compare':
      return (
        <>
          <div className="ab">
            <div>
              <Drawing picture={more.compare.before} />
            </div>
            <div>
              <Drawing picture={more.compare.after} />
            </div>
          </div>
          <p>{more.compare.text}</p>
        </>
      );
    case 'note':
      return <p>{more.note}</p>;
    case 'faq':
      return (
        <div>
          {person.faq.question}
          <p>{person.faq.answer}</p>
        </div>
      );
  }
}
