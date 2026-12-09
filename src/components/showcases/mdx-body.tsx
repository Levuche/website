import { toJsxRuntime, type Components } from 'hast-util-to-jsx-runtime';
import type { ComponentProps, ReactNode } from 'react';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { literalEvaluater, mdxToHast } from '@/lib/mdx';
import {
  allowedImage,
  expiringLevucheLink,
  readDevice,
  type ImageSize,
  type ShowcaseScreenshot,
} from '@/lib/showcase-data';
import { cn } from '@/lib/utils';
import { BeforeAfterView } from './before-after';
import { Callout } from './callout';
import { CodeBlock } from './code-block';
import { ShowcasePicture } from './picture';
import { PromptBlock } from './prompt-block';
import { ScreenshotFigure } from './screenshot';
import { SettingsTable } from './settings-table';
import { Step, Steps } from './steps';

type Sizes = Record<string, ImageSize>;

const str = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/** A picture given as a URL or as { src, alt }. */
function pictureOf(value: unknown, alt: unknown) {
  if (value && typeof value === 'object') {
    const v = value as Record<string, unknown>;
    return { src: v.src, alt: str(v.alt) || str(alt) };
  }
  return { src: value, alt: str(alt) };
}

/** Where a link in a case study may go: never javascript: or a share link. */
function safeHref(href: unknown): string | null {
  const value = str(href);
  if (!value) return null;
  if (/^(#|\/(?!\/))/.test(value)) return value;
  if (/^mailto:/i.test(value)) return value;
  if (!/^https?:\/\//i.test(value)) return null;
  return expiringLevucheLink(value) ? null : value;
}

function components(sizes: Sizes): Components {
  const picture = (
    src: string,
    alt: string,
    sizesAttr?: string,
    className?: string
  ) => (
    <ShowcasePicture
      src={src}
      alt={alt}
      size={sizes[src]}
      sizes={sizesAttr}
      className={className}
    />
  );

  function Screenshot(props: Record<string, unknown>) {
    const { src, alt } = pictureOf(props.src, props.alt);
    if (!allowedImage(src) || !alt) {
      console.warn(
        'Showcase <Screenshot> left out: it needs a stored src and alt.'
      );
      return null;
    }
    const device = readDevice(props.device);
    return (
      <ScreenshotFigure
        src={src}
        alt={alt}
        caption={str(props.caption)}
        device={device}
        picture={picture(
          src,
          alt,
          device === 'phone'
            ? '300px'
            : device === 'tablet'
              ? '560px'
              : '(min-width: 1024px) 960px, 100vw'
        )}
        large={picture(
          src,
          alt,
          '100vw',
          'max-h-[calc(100dvh-9rem)] w-auto max-w-full object-contain'
        )}
      />
    );
  }

  return {
    Screenshot,
    DeviceGallery: ({ children }: { children?: ReactNode }) => (
      <div
        data-testid="showcase-device-gallery"
        className="my-8 flex flex-col items-center gap-6 md:flex-row md:items-end md:justify-center [&>[data-device=computer]]:md:flex-[3] [&>[data-device=phone]]:md:flex-1 [&>[data-device=tablet]]:md:flex-[2] [&>figure]:md:min-w-0"
      >
        {children}
      </div>
    ),
    BeforeAfter: (props: Record<string, unknown>) => {
      const before = pictureOf(props.before, props.beforeAlt);
      const after = pictureOf(props.after, props.afterAlt);
      if (
        !allowedImage(before.src) ||
        !allowedImage(after.src) ||
        !before.alt ||
        !after.alt
      ) {
        console.warn(
          'Showcase <BeforeAfter> left out: it needs two stored pictures with alt text.'
        );
        return null;
      }
      return (
        <div className="my-8">
          <BeforeAfterView
            before={picture(before.src, before.alt)}
            after={picture(after.src, after.alt)}
            beforeAlt={before.alt}
            afterAlt={after.alt}
          />
        </div>
      );
    },
    PromptBlock: (props: { text?: string }) => (
      <PromptBlock text={props.text} />
    ),
    Steps,
    Step,
    SettingsTable,
    Callout,
    CodeBlock,
    a: ({ href, children, ...rest }: ComponentProps<'a'>) => {
      const safe = safeHref(href);
      if (!safe) return <>{children}</>;
      const external = /^https?:\/\//i.test(safe);
      return (
        <a
          {...rest}
          href={safe}
          {...(external
            ? { target: '_blank', rel: 'nofollow noopener noreferrer' }
            : {})}
        >
          {children}
        </a>
      );
    },
    img: ({ src, alt }: ComponentProps<'img'>) => {
      const text = str(alt);
      if (!allowedImage(src) || !text) return null;
      return picture(src, text, undefined, 'rounded-xl');
    },
    table: ({ className, ...props }: ComponentProps<'table'>) => (
      <div className="my-6 max-w-full overflow-x-auto">
        <table {...props} className={cn('m-0', className)} />
      </div>
    ),
  } as unknown as Components;
}

/**
 * A showcase's MDX body, drawn on the server with the section's
 * components (src/lib/mdx.ts says what is kept and what isn't).
 */
export async function MdxBody({
  source,
  sizes = {},
  className,
}: {
  source: string;
  sizes?: Sizes;
  className?: string;
}) {
  const tree = await mdxToHast(source);
  const map = components(sizes);
  const content = toJsxRuntime(tree, {
    Fragment,
    jsx,
    jsxs,
    components: map,
    createEvaluater: literalEvaluater(map as Record<string, unknown>),
    elementAttributeNameCase: 'react',
    stylePropertyNameCase: 'dom',
    ignoreInvalidStyle: true,
  });
  return <div className={cn('lv-prose', className)}>{content}</div>;
}

/**
 * A story's own pictures (website#466): its cover, then its saved
 * screenshots in their device frames, computer first, each opening larger.
 */
export function StoryCover({
  src,
  alt,
  sizes = {},
}: {
  src: string;
  alt: string;
  sizes?: Sizes;
}) {
  if (!allowedImage(src)) return null;
  return (
    <div
      data-testid="showcase-cover"
      className="border-lv-border rounded-card bg-lv-surface overflow-hidden border"
    >
      <ShowcasePicture
        src={src}
        alt={alt}
        size={sizes[src]}
        sizes="(min-width: 768px) 720px, 100vw"
        eager
        className="block h-auto w-full"
      />
    </div>
  );
}

const DEVICE_ORDER = { computer: 0, tablet: 1, phone: 2 } as const;

export function StoryScreenshots({
  shots,
  sizes = {},
}: {
  shots: ShowcaseScreenshot[];
  sizes?: Sizes;
}) {
  if (!shots.length) return null;
  const { Screenshot } = components(sizes) as unknown as {
    Screenshot: (props: Record<string, unknown>) => ReactNode;
  };
  const sorted = [...shots].sort(
    (a, b) => DEVICE_ORDER[a.device] - DEVICE_ORDER[b.device]
  );
  return (
    <section
      aria-labelledby="showcase-screenshots"
      data-testid="showcase-screenshots"
      className="flex flex-col gap-4"
    >
      <h2 id="showcase-screenshots" className="text-h2 m-0">
        Screenshots
      </h2>
      <div className="grid grid-cols-1 items-end justify-items-center gap-6 sm:grid-cols-2 [&>[data-device=computer]]:sm:col-span-2">
        {sorted.map((shot) => (
          <Screenshot key={`${shot.src}-${shot.device}`} {...shot} />
        ))}
      </div>
    </section>
  );
}
