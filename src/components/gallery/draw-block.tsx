'use client';

import {
  AmazonMusicEmbed,
  AppBadges,
  AppleMusicEmbed,
  AudioPlayer,
  BeforeAfter,
  BookingCard,
  BookingEmbed,
  CalendarEmbed,
  Collection,
  ContactForm,
  Countdown,
  CreatorHeader,
  CreatorTheme,
  DeezerEmbed,
  DiscountCode,
  EmailIcon,
  FaqList,
  ActionCard,
  FeaturedLink,
  FormSection,
  GlobeIcon,
  GoalTracker,
  ImageCarousel,
  ImageGrid,
  InstagramPost,
  LinkCard,
  LinkChip,
  LinkEmbed,
  LinkList,
  LocalTime,
  LogoStrip,
  LogoTile,
  MapCard,
  MediaKit,
  MembershipCard,
  MessageCard,
  NewsletterBand,
  NowPlaying,
  PreviewMode,
  ProgressList,
  QrCode,
  QuoteBlock,
  ReelGrid,
  SaveContact,
  SectionHeading,
  SiteImage,
  SitePage,
  SocialCard,
  SocialIcons,
  SocialPlatformIcon,
  socialPlatformFromHref,
  SoundCloudEmbed,
  Spacer,
  SpotifyEmbed,
  StatsRow,
  TechStack,
  TopPicks,
  EventCard,
  EventList,
  LockedLink,
  LatestVideos,
  LatestPosts,
  PodcastEpisodes,
  RepoCard,
  RepoList,
  PackageStats,
  ContributionGraph,
  LiveStatus,
  GitHubProfile,
  Testimonials,
  TextBlock,
  TextStrip,
  TicketEmbed,
  TikTokVideo,
  TileGallery,
  Timeline,
  VideoIcon,
  VideoTile,
  YouTubeVideo,
  type SiteTheme,
} from '@levuche/ui';
import {
  Maximize2Icon,
  SmartphoneIcon,
  MonitorIcon,
  XIcon,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from 'react';
import { useNear } from '@/components/use-near';
import { cn } from '@/lib/utils';

/*
 * Draws a block of the gallery from its settings, as the app's page does
 * (src/components/page-blocks.tsx in the app): the same components, with an
 * icon for each social and list link. Shown inside <PreviewMode>, so links
 * don't open and players from other sites show a still picture: the gallery
 * is for looking, the editor for making.
 */

/**
 * An icon that fits a link's address, as the app picks it (app#685): the
 * platform's own mark for a social account, so TikTok, Pinterest and
 * Spotify each look like themselves, an envelope for email, a play button
 * for another video site and a globe for the rest (app#1243).
 */
function linkIcon(href: string): ReactNode {
  const platform = socialPlatformFromHref(href);
  if (platform) return <SocialPlatformIcon platform={platform} />;
  const address = href.toLowerCase();
  if (address.startsWith('mailto:')) return <EmailIcon size={20} />;
  if (/vimeo\.com|loom\.com/.test(address)) return <VideoIcon size={20} />;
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
  'action-card': ActionCard,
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
  collection: Collection,
  'contact-form': ContactForm,
  'newsletter-band': NewsletterBand,
  'form-section': FormSection,
  'local-time': LocalTime,
  'youtube-video': YouTubeVideo,
  'spotify-embed': SpotifyEmbed,
  'soundcloud-embed': SoundCloudEmbed,
  'apple-music-embed': AppleMusicEmbed,
  'deezer-embed': DeezerEmbed,
  'amazon-music-embed': AmazonMusicEmbed,
  'tiktok-video': TikTokVideo,
  'instagram-post': InstagramPost,
  'link-embed': LinkEmbed,
  'calendar-embed': CalendarEmbed,
  'ticket-embed': TicketEmbed,
  'booking-embed': BookingEmbed,
  'tech-stack': TechStack,
  countdown: Countdown,
  'reel-grid': ReelGrid,
  'image-carousel': ImageCarousel,
  'before-after': BeforeAfter,
  'now-playing': NowPlaying,
  'logo-strip': LogoStrip,
  'text-strip': TextStrip,
  'media-kit': MediaKit,
  'stats-row': StatsRow,
  timeline: Timeline,
  'goal-tracker': GoalTracker,
  'progress-list': ProgressList,
  'discount-code': DiscountCode,
  'tile-gallery': TileGallery,
  'video-tile': VideoTile,
  'audio-player': AudioPlayer,
  'top-picks': TopPicks,
  'event-list': EventList,
  'event-card': EventCard,
  'locked-link': LockedLink,
  'github-profile': GitHubProfile,
  'latest-videos': LatestVideos,
  'latest-posts': LatestPosts,
  'podcast-episodes': PodcastEpisodes,
  'repo-card': RepoCard,
  'repo-list': RepoList,
  'package-stats': PackageStats,
  'contribution-graph': ContributionGraph,
  'live-status': LiveStatus,
} as unknown as Record<string, ComponentType<Props>>;

/**
 * The setting each section the app reads takes its link from: the app's to
 * read, not one the section draws.
 */
const READ_FROM: Record<string, string> = {
  'github-profile': 'profile',
  'latest-videos': 'channel',
  'latest-posts': 'feed',
  'podcast-episodes': 'feed',
  'repo-card': 'repo',
  'repo-list': 'profile',
  'package-stats': 'package',
  'contribution-graph': 'profile',
  'live-status': 'channel',
};

/** One block, or nothing for a block the gallery doesn't draw. */
export function drawBlock(id: string, given: Props): ReactNode {
  const props = { ...given };
  if (READ_FROM[id]) delete props[READ_FROM[id]];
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

/** Sections with a mark of their own in the corner Open larger sits in. */
const CORNER_TAKEN = new Set(['logo-tile', 'live-status']);

const noChange = () => () => {};
const inTheBrowser = () => true;
const onTheServer = () => false;

/**
 * True once the page runs in the browser. Previews are drawn there and not
 * in the page's HTML: a section's page shows dozens of them, and drawing
 * them all on the server made pages too heavy for the site's Worker
 * (Cloudflare error 1102).
 */
export function useInBrowser(): boolean {
  return useSyncExternalStore(noChange, inTheBrowser, onTheServer);
}

/** How tall the first preview drawn in a list is, set on the list. */
const PREVIEW_HEIGHT = '--lv-preview-h';

type PreviewProps = {
  id: string;
  settings: Props;
  theme: SiteTheme;
  label: string;
  className?: string;
  /** More of the same section, drawn in a row with it (link chips). */
  beside?: Props[];
  /**
   * Only a picture of the section, as on the home page: its links and
   * headings are hidden from screen readers and keyboards, and the figure's
   * label names it (website#352).
   */
  decorative?: boolean;
  /**
   * Draw it as soon as the page runs, not once it is near the screen: for a
   * page's one main preview, and where the part around it already waited.
   */
  eager?: boolean;
};

/**
 * A block in a page's theme, as a creator's page would show it: a small
 * piece of page with its background, in preview so nothing leaves the site.
 * `label` names it for screen readers ("Profile, layout Row"). Unless `zoom`
 * is false, a button in its corner opens it larger, in a pop-up.
 */
export function BlockPreview({
  zoom = true,
  className,
  ...props
}: PreviewProps & { zoom?: boolean }) {
  const [open, setOpen] = useState(false);
  if (!zoom) return <Drawn {...props} className={className} />;
  return (
    <div className={cn('group relative flex min-w-0 flex-col', className)}>
      <Drawn {...props} className="flex-1" />
      <button
        type="button"
        aria-label={`Open larger: ${props.label}`}
        aria-haspopup="dialog"
        data-zoom={props.id}
        onClick={() => setOpen(true)}
        className="bg-lv-surface/90 text-lv-text border-lv-line hover:bg-lv-surface focus-visible:outline-lv-focus absolute top-2 right-2 z-10 inline-flex size-9 items-center justify-center rounded-full border opacity-80 shadow-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2"
      >
        <Maximize2Icon aria-hidden className="size-4" />
      </button>
      {open ? <ZoomDialog {...props} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}

/**
 * The drawn block, in its figure. A section's page holds close to a hundred
 * of these and the gallery one per section, so each draws only once it comes
 * near the screen (website#351); until then the figure is an empty card with
 * its name. It is about as tall as the first one drawn in the same list
 * (`--lv-preview-h`, set on the <ul>), so the page hardly grows as they fill
 * in. `data-drawn` marks the drawn ones, for the tests.
 */
function Drawn({
  id,
  settings,
  theme,
  label,
  className,
  beside,
  decorative,
  eager = false,
}: PreviewProps) {
  const inBrowser = useInBrowser();
  const [figure, near] = useNear<HTMLElement>('800px');
  const drawn = inBrowser && (eager || near);
  useEffect(() => {
    const list = drawn ? figure.current?.closest('ul') : null;
    if (!list || list.style.getPropertyValue(PREVIEW_HEIGHT)) return;
    list.style.setProperty(
      PREVIEW_HEIGHT,
      `${figure.current?.offsetHeight ?? 0}px`
    );
  }, [drawn, figure]);
  const page = (
    <PreviewMode>
      <SitePage>
        {!drawn ? null : beside?.length ? (
          <div className="grid grid-cols-4 gap-2">
            {[settings, ...beside].map((one, i) => (
              <div key={i} className="min-w-0">
                {drawBlock(id, one)}
              </div>
            ))}
          </div>
        ) : (
          drawBlock(id, settings)
        )}
      </SitePage>
    </PreviewMode>
  );
  return (
    <figure
      ref={figure}
      aria-label={label}
      data-gallery-preview={id}
      data-drawn={drawn ? '' : undefined}
      className={cn(
        'm-0 min-w-0',
        !drawn && 'min-h-[var(--lv-preview-h,10rem)]',
        className
      )}
    >
      <CreatorTheme
        theme={theme}
        className={cn(
          'rounded-card border-lv-line h-full overflow-hidden border p-4 sm:p-5',
          // Room above it, so the button doesn't cover its arrow or badge (#387).
          CORNER_TAKEN.has(id) && 'pt-14 sm:pt-14'
        )}
      >
        {decorative ? (
          // Nothing here can be scrolled, so a row to swipe shows no scroll
          // bar (website#373).
          <div
            aria-hidden
            inert
            className="h-full [&_[data-items-track]]:[scrollbar-width:none]!"
          >
            {page}
          </div>
        ) : (
          page
        )}
      </CreatorTheme>
    </figure>
  );
}

const WIDTHS = [
  {
    id: 'phone',
    label: 'Phone',
    icon: SmartphoneIcon,
    className: 'max-w-[400px]',
  },
  { id: 'wide', label: 'Wide', icon: MonitorIcon, className: 'max-w-none' },
] as const;

/**
 * A block larger, in a pop-up (a modal <dialog>): as wide as a phone or as
 * the screen, closed with its button, Escape or a click outside it.
 */
function ZoomDialog({
  onClose,
  ...props
}: PreviewProps & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [width, setWidth] = useState<(typeof WIDTHS)[number]['id']>('phone');
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.showModal();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = overflow;
      if (node.open) node.close();
    };
  }, []);
  const title = props.label;
  return (
    <dialog
      ref={dialog}
      aria-label={`${title}, larger`}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="bg-lv-surface text-lv-text border-lv-line rounded-card m-auto max-h-[calc(100dvh-2rem)] w-[min(1100px,calc(100vw-2rem))] max-w-none border p-0 shadow-2xl backdrop:bg-black/60"
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <div className="border-lv-line flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
          <p className="text-body m-0 min-w-0 font-bold">{title}</p>
          <div className="flex items-center gap-2">
            <div role="group" aria-label="Width" className="flex gap-1">
              {WIDTHS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={width === item.id}
                  onClick={() => setWidth(item.id)}
                  className={cn(
                    'text-small inline-flex min-h-9 items-center gap-1.5 rounded-full border-2 px-3 font-semibold',
                    width === item.id
                      ? 'border-lv-brand bg-lv-brand text-lv-on-brand'
                      : 'border-lv-line text-lv-text hover:border-lv-link'
                  )}
                >
                  <item.icon aria-hidden className="size-4" />
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              autoFocus
              aria-label="Close"
              onClick={() => dialog.current?.close()}
              className="text-lv-text-2 hover:text-lv-text hover:bg-lv-surface-2 inline-flex size-9 items-center justify-center rounded-full"
            >
              <XIcon aria-hidden className="size-5" />
            </button>
          </div>
        </div>
        <div className="bg-lv-surface-2 overflow-auto p-4 sm:p-8">
          <Drawn
            {...props}
            decorative={false}
            eager
            label={`${title}, larger`}
            className={cn(
              'mx-auto w-full',
              WIDTHS.find((item) => item.id === width)?.className
            )}
          />
        </div>
      </div>
    </dialog>
  );
}
