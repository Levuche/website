'use client';

import {
  AudioPlayer,
  ActionCard,
  BeforeAfter,
  BookingCard,
  Collection,
  CreatorHeader,
  CreatorTheme,
  EventList,
  FaqList,
  FeaturedLink,
  ImageGrid,
  LinkList,
  lookTheme,
  MapCard,
  MediaKit,
  MessageCard,
  NewsletterBand,
  PreviewMode,
  SiteGrid,
  SocialIcons,
  SocialPlatformIcon,
  StatsRow,
  Testimonials,
  socialPlatformFromHref,
  EmailIcon,
  TextBlock,
  TileGallery,
  Timeline,
  VideoTile,
  type BlockKind,
  type SiteTheme,
} from '@levuche/ui';
import {
  useContext,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { SectionWords, type PageProps } from '@/components/home/creator-page';
import { piecesOf, placesInApp, SITE, type Piece } from '@/lib/home/blocks';
import { demoStyle, type Demo } from '@/lib/home/demo';
import { personOf } from '@/lib/home/everyone';
import { appTheme, gapOf, WIDE } from '@/lib/home/hand-off';
import { isEditorLook } from '@/lib/home/looks';

/**
 * The editor's sections a page here is made of, by the name it saves, and
 * what the grid counts each as. Both are in Levuche/ui's registry, which is
 * far too big for this page's script; real-page.test.ts compares the two.
 */
const SECTIONS: Record<string, [ComponentType<never>, BlockKind]> = {
  'action-card': [ActionCard, 'card'],
  'audio-player': [AudioPlayer, 'card'],
  'before-after': [BeforeAfter, 'media'],
  'booking-card': [BookingCard, 'card'],
  collection: [Collection, 'gallery'],
  'creator-header': [CreatorHeader, 'profile'],
  'event-list': [EventList, 'gallery'],
  'faq-list': [FaqList, 'text'],
  'featured-link': [FeaturedLink, 'card'],
  'image-grid': [ImageGrid, 'gallery'],
  'link-list': [LinkList, 'links'],
  'map-card': [MapCard, 'card'],
  'media-kit': [MediaKit, 'card'],
  'message-card': [MessageCard, 'card'],
  'newsletter-band': [NewsletterBand, 'band'],
  'social-icons': [SocialIcons, 'link'],
  'stats-row': [StatsRow, 'band'],
  testimonials: [Testimonials, 'text'],
  'text-block': [TextBlock, 'text'],
  'tile-gallery': [TileGallery, 'gallery'],
  timeline: [Timeline, 'text'],
  'video-tile': [VideoTile, 'media'],
};

/** This site's own files by their path, so a preview shows its own. */
function local(value: unknown): unknown {
  if (typeof value === 'string')
    return value.startsWith(`${SITE}/`) ? value.slice(SITE.length) : value;
  if (Array.isArray(value)) return value.map(local);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([key, one]) => [key, local(one)])
    );
  return value;
}

/** An account's own mark, as the app gives each. */
const marked = (links: { href: string }[]) =>
  links.map((link) => {
    const platform = socialPlatformFromHref(link.href);
    return {
      ...link,
      icon: platform ? (
        <SocialPlatformIcon platform={platform} size={20} />
      ) : (
        <EmailIcon size={20} />
      ),
    };
  });

function drawn({ type, props }: Piece): ReactNode {
  const Section = SECTIONS[type][0] as ComponentType<Record<string, unknown>>;
  const own = local(props) as Record<string, unknown>;
  if (type === 'social-icons')
    own.links = marked(own.links as { href: string }[]);
  // The home page's own outline stays clean: a name here is no heading.
  if (type === 'creator-header') own.headingAs = 'p';
  return <Section {...own} />;
}

/** The page's design, as the app draws it. */
function designOf(demo: Demo): SiteTheme {
  const { language } = personOf(demo.person);
  if (isEditorLook(demo.look))
    return {
      ...lookTheme(demo.look),
      language,
      width: WIDE,
      sectionGap: gapOf(demo),
    };
  const { theme, cards } = demoStyle(demo);
  return {
    ...appTheme(theme, cards, gapOf(demo)),
    language,
    font: undefined,
    headingFont: undefined,
  };
}

/** Its typefaces: this site's own copies, already on the page. */
function fontsOf(demo: Demo): CSSProperties | undefined {
  if (isEditorLook(demo.look)) return undefined;
  const { theme } = demoStyle(demo);
  return {
    '--site-font': theme.bodyFont,
    '--site-heading-font': theme.headingFont,
  } as CSSProperties;
}

/**
 * A creator's page, drawn with the editor's own sections (@levuche/ui), so
 * it is what the app makes when a visitor keeps it. In preview: nothing in
 * it opens, sends or plays from another site.
 */
export default function RealPage({
  demo,
  sections = demo.sections,
  wide = false,
  parts = {},
}: PageProps) {
  const words = useContext(SectionWords);
  const shown = parts.words ? { ...demo, ...parts.words } : demo;
  const pieces = piecesOf(shown, sections);
  const ids = pieces.map(({ section, under }) =>
    under ? `${section}-under` : section
  );
  return (
    <CreatorTheme
      theme={designOf(demo)}
      words={words}
      style={fontsOf(demo)}
      className="pg"
      data-l={demo.layout}
    >
      {/* Another person's page starts afresh, so no picture of the last one
          stays up while its own is on the way. */}
      <PreviewMode key={demo.person}>
        <SiteGrid
          as="div"
          data-frame=""
          blocks={pieces.map((piece, at) => ({
            id: ids[at],
            kind: SECTIONS[piece.type][1],
            // The one section with a size of its own.
            size: piece.type === 'text-block' ? { minWidth: 9 } : undefined,
            children: (
              <div
                className="blk"
                data-s={piece.under ? undefined : piece.section}
              >
                {drawn(piece)}
                {piece.under ? null : parts.over?.(piece.section)}
              </div>
            ),
          }))}
          layouts={
            wide
              ? {
                  desktop: placesInApp(demo, sections).map((place, at) => ({
                    i: ids[at],
                    ...place,
                  })),
                }
              : undefined
          }
        />
      </PreviewMode>
    </CreatorTheme>
  );
}
