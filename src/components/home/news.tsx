'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useLaterDemo } from '@/components/home/home-demo';
import { addressFor, demoWords } from '@/lib/home/demo';
import type { NewsCard, NewsKind } from '@/lib/home/news';

/**
 * What tells the owner that something happened, on the page they are making:
 * a notice about a teammate, a sign-up in a spreadsheet and the weekly email.
 * The words in the notice and the email are the ones the app sends. Drawn,
 * with made-up people, and the page says so.
 */
export function News({ cards }: { cards: NewsCard[] }) {
  const later = useLaterDemo();
  const { name, title } = demoWords(later);
  const address = addressFor(name);
  const drawings: Record<NewsKind, ReactNode> = {
    team: (
      <>
        <div className="ntc">
          <b>Sam published {name}</b>
          <span>What changed: New prices</span>
        </div>
        <div className="ntc old">
          <b>Sam put {name} back online</b>
          <span>Visitors can see it again.</span>
        </div>
      </>
    ),
    apps: (
      <div className="sht">
        <b>Newsletter sign-ups</b>
        <span>leo@example.com</span>
        <span>ana@example.com</span>
        <span className="new">
          maya@example.com <i>just now</i>
        </span>
      </div>
    ),
    week: (
      <div className="eml">
        <b>Your week on {address}: 214 visits</b>
        <p>{address} had 214 visits last week, up from 180 the week before.</p>
        <p>
          Pressed most:
          <br />
          {title}, 41 times
        </p>
      </div>
    ),
  };
  return (
    <ul className="cds nws">
      {cards.map(({ kind, title: heading, body, more }) => (
        <li key={kind} data-news={kind}>
          <div className="pic" aria-hidden>
            {drawings[kind]}
          </div>
          <h3>{heading}</h3>
          <p>{body}</p>
          {more ? (
            <Link href={more.href} prefetch={false} className="more">
              {more.label}
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
