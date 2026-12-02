'use client';

import {
  AppBadges,
  AppleMusicEmbed,
  BookingCard,
  BookingEmbed,
  CalendarEmbed,
  CameraIcon,
  CreatorHeader,
  CreatorTheme,
  DeezerEmbed,
  EmailIcon,
  FaqList,
  FeaturedLink,
  GlobeIcon,
  ImageGrid,
  InstagramPost,
  LinkCard,
  LinkChip,
  LinkEmbed,
  LinkList,
  LogoTile,
  MapCard,
  MembershipCard,
  MessageCard,
  PreviewMode,
  QrCode,
  QuoteBlock,
  SaveContact,
  SectionHeading,
  SiteImage,
  SitePage,
  SocialCard,
  SocialIcons,
  SoundCloudEmbed,
  Spacer,
  SpotifyEmbed,
  Testimonials,
  TextBlock,
  TicketEmbed,
  TikTokVideo,
  VideoIcon,
  YouTubeVideo,
  type SiteTheme,
} from '@levuche/ui';
import {
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

/*
 * Draws a block of the gallery from its settings, as the app's page does
 * (src/components/page-blocks.tsx in the app): the same components, with an
 * icon for each social and list link. Shown inside <PreviewMode>, so links
 * don't open and players from other sites show a still picture: the gallery
 * is for looking, the editor for making.
 */

/** An icon that fits a link's address, as the app picks it. */
function linkIcon(href: string): ReactNode {
  const address = href.toLowerCase();
  if (address.startsWith('mailto:')) return <EmailIcon size={20} />;
  if (/instagram\.com|threads\.(net|com)|pinterest\./.test(address))
    return <CameraIcon size={20} />;
  if (/youtube\.com|youtu\.be|tiktok\.com|twitch\.tv|vimeo\.com/.test(address))
    return <VideoIcon size={20} />;
  return <GlobeIcon size={20} />;
}

type Props = Record<string, unknown>;

const withIcons = (links: unknown) =>
  Array.isArray(links)
    ? links.map((link: { href?: string }) => ({
        ...link,
        icon: linkIcon(String(link?.href ?? '')),
      }))
    : [];

/** The blocks drawn with their own settings as they are. */
const PLAIN: Record<string, ComponentType<Props>> = {
  'save-contact': SaveContact,
  'social-card': SocialCard,
  'link-card': LinkCard,
  'featured-link': FeaturedLink,
  'logo-tile': LogoTile,
  'link-chip': LinkChip,
  'app-badges': AppBadges,
  'booking-card': BookingCard,
  'membership-card': MembershipCard,
  'site-image': SiteImage,
  'image-grid': ImageGrid,
  'text-block': TextBlock,
  'section-heading': SectionHeading,
  'quote-block': QuoteBlock,
  spacer: Spacer,
  testimonials: Testimonials,
  'faq-list': FaqList,
  'message-card': MessageCard,
  'map-card': MapCard,
  'qr-code': QrCode,
  'youtube-video': YouTubeVideo,
  'spotify-embed': SpotifyEmbed,
  'soundcloud-embed': SoundCloudEmbed,
  'apple-music-embed': AppleMusicEmbed,
  'deezer-embed': DeezerEmbed,
  'tiktok-video': TikTokVideo,
  'instagram-post': InstagramPost,
  'link-embed': LinkEmbed,
  'calendar-embed': CalendarEmbed,
  'ticket-embed': TicketEmbed,
  'booking-embed': BookingEmbed,
} as unknown as Record<string, ComponentType<Props>>;

/** One block, or nothing for a block the gallery doesn't draw. */
export function drawBlock(id: string, props: Props): ReactNode {
  switch (id) {
    case 'creator-header': {
      // The gallery page has its own h1, so the name is not a heading here.
      const Header = CreatorHeader as unknown as ComponentType<Props>;
      return <Header {...props} headingAs="p" />;
    }
    case 'social-icons': {
      const Icons = SocialIcons as unknown as ComponentType<Props>;
      return <Icons {...props} links={withIcons(props.links)} />;
    }
    case 'link-list': {
      const List = LinkList as unknown as ComponentType<Props>;
      return <List {...props} links={withIcons(props.links)} />;
    }
    default: {
      const Drawn = PLAIN[id];
      return Drawn ? <Drawn {...props} /> : null;
    }
  }
}

const noChange = () => () => {};
const inTheBrowser = () => true;
const onTheServer = () => false;

/**
 * True once the page runs in the browser. Previews are drawn there and not
 * in the page's HTML: a section's page shows dozens of them, and drawing
 * them all on the server made pages too heavy for the site's Worker
 * (Cloudflare error 1102).
 */
function useInBrowser(): boolean {
  return useSyncExternalStore(noChange, inTheBrowser, onTheServer);
}

/**
 * A block in a page's theme, as a creator's page would show it: a small
 * piece of page with its background, in preview so nothing leaves the site.
 * `label` names it for screen readers ("Profile, layout Row").
 */
export function BlockPreview({
  id,
  settings,
  theme,
  label,
  className,
}: {
  id: string;
  settings: Props;
  theme: SiteTheme;
  label: string;
  className?: string;
}) {
  const inBrowser = useInBrowser();
  return (
    <figure
      aria-label={label}
      data-gallery-preview={id}
      className={cn('m-0 min-w-0', className)}
    >
      <CreatorTheme
        theme={theme}
        className="rounded-card border-lv-border h-full overflow-hidden border p-4 sm:p-5"
      >
        <PreviewMode>
          <SitePage>{inBrowser ? drawBlock(id, settings) : null}</SitePage>
        </PreviewMode>
      </CreatorTheme>
    </figure>
  );
}
