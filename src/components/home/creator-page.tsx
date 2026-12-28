import type { CSSProperties, ReactNode } from 'react';
import { Drawing } from '@/components/home/drawing';
import { SOCIAL_ICONS } from '@/components/home/drawings';
import { demoStyle, demoWords, type Demo } from '@/lib/home/demo';
import {
  PEOPLE,
  type Person,
  type SectionId,
  type Theme,
} from '@/lib/home/people';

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
    '--r': theme.radius ?? '16px',
    '--br': theme.buttonRadius ?? '99px',
    '--avr': theme.pictureRadius ?? '50%',
  } as CSSProperties;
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

const WIDE_FILL = ['', 'f6', 'f4'];

/**
 * On a wide page the profile fills two rows at the left, with something to
 * sell, or up to four small sections, beside it. Below that, three small
 * sections share a row. The last one grows to fill what is left of its row.
 */
function fills(sections: SectionId[]): Partial<Record<SectionId, string>> {
  const small = sections.filter((id) => id !== 'profile' && id !== 'product');
  const last = small.at(-1);
  if (!last) return {};
  if (sections.includes('product'))
    return { [last]: WIDE_FILL[small.length % 3] };
  if (small.length < 4) return small.length === 2 ? {} : { [last]: 'f4' };
  return { [last]: WIDE_FILL[(small.length - 4) % 3] };
}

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
  const person = PEOPLE[demo.person];
  const { theme, cards } = demoStyle(demo);
  const words = demoWords(demo);
  const fill = wide ? fills(sections) : {};
  return (
    <div
      className={wide ? 'pg wide' : 'pg'}
      data-cards={cards}
      style={themeStyle(theme)}
    >
      {sections.map((id) => (
        <div
          key={id}
          data-s={id}
          className={['blk', KIND[id], fill[id]].filter(Boolean).join(' ')}
        >
          <SectionBody
            id={id}
            person={person}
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
};

function SectionBody({
  id,
  person,
  words,
  price,
  parts,
}: {
  id: SectionId;
  person: Person;
  words: Words;
  price: number;
  parts: Parts;
}) {
  switch (id) {
    case 'profile':
      return (
        <>
          <span className="av">
            <Drawing picture={person.picture} />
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
      return person.gallery.map((picture, i) => (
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
          <div className="h">Where to find me</div>
          <p>Saturday market, 8 AM to noon</p>
        </>
      );
    case 'faq':
      return (
        <div>
          {person.faq.question}
          <p>{person.faq.answer}</p>
        </div>
      );
  }
}
