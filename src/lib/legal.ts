/**
 * The legal and trust pages from the MarketingPages board. Their text is
 * the Buildbase doc `legal/<slug>`, in the Docs folder `legal` (see
 * docs/BUILDBASE.md); a page without a published doc says its text is
 * still being written. The text must be
 * reviewed before launch; nothing in this repository is legal advice.
 *
 * Each doc carries its version and effective date in a front matter block
 * at the top of its Markdown (src/lib/legal-doc.ts), shown as the page's
 * version line. Any change to a doc's text needs a new version:
 * e2e/legal-versions.spec.ts compares each page's text hash with
 * content/legal-versions.json.
 *
 * Keep this file free of `@/` imports: the e2e specs import it.
 */
export type LegalGroup = 'Legal' | 'Trust';

export interface LegalPage {
  slug: string;
  title: string;
  /** Shorter name for the footer and breadcrumbs. */
  group: LegalGroup;
  description: string;
  /**
   * The page is about selling, which isn't open yet: it says so above its
   * text, so nobody reads it as something they can do today.
   */
  sellingSoon?: boolean;
}

export const legalPages: LegalPage[] = [
  {
    slug: 'terms',
    title: 'Terms of service',
    group: 'Legal',
    description: 'The terms for using Levuche, operated by Jagodana LLC.',
  },
  {
    slug: 'privacy',
    title: 'Privacy policy',
    group: 'Legal',
    description:
      'How Levuche, operated by Jagodana LLC, collects and uses personal data.',
  },
  {
    slug: 'cookies',
    title: 'Cookie policy',
    group: 'Legal',
    description: 'The cookies levuche.com and Levuche sites use.',
  },
  {
    slug: 'seller-terms',
    sellingSoon: true,
    title: 'Seller terms',
    group: 'Legal',
    description:
      'The terms for creators who sell from their Levuche page, with a section for each kind of product.',
  },
  {
    slug: 'fees',
    sellingSoon: true,
    title: 'Fees',
    group: 'Legal',
    description: 'What Levuche charges creators, and what Stripe charges.',
  },
  {
    slug: 'creator-rules',
    sellingSoon: true,
    title: 'Creator rules',
    group: 'Legal',
    description: 'What creators may and may not sell or publish on Levuche.',
  },
  {
    slug: 'buying-from-a-creator',
    sellingSoon: true,
    title: 'Buying from a creator',
    group: 'Legal',
    description:
      'What to expect when you buy from a creator’s Levuche page, and how to report a page.',
  },
  {
    slug: 'affiliate-terms',
    title: 'Affiliate terms',
    group: 'Legal',
    description:
      'The terms of the Levuche affiliate program: what you earn, how you are paid and how you may promote Levuche.',
  },
  {
    slug: 'refunds',
    title: 'Refund policy',
    group: 'Legal',
    description:
      'When you can get your money back for what you buy from Levuche: the page add-on and section packs.',
  },
  {
    slug: 'copyright',
    title: 'Copyright and takedowns',
    group: 'Legal',
    description: 'How to report content that infringes your copyright.',
  },
  {
    slug: 'security',
    title: 'Security',
    group: 'Trust',
    description:
      'How Levuche protects accounts and data, and how to report a security issue.',
  },
  {
    slug: 'subprocessors',
    title: 'Subprocessors',
    group: 'Trust',
    description: 'The third-party services that process data for Levuche.',
  },
  {
    slug: 'accessibility',
    title: 'Accessibility statement',
    group: 'Trust',
    description:
      'How Levuche works to be usable by everyone, and how to report a barrier.',
  },
];

/**
 * The Seller terms have one section per kind of product a creator sells,
 * each a `## <Name>` heading in the doc whose slug is the anchor here
 * (`## Downloads` is `/seller-terms#downloads`). The app links to them from
 * each sale card. Downloads come first; add a kind here when it can be sold
 * and its section is in the doc.
 */
export const SELLER_TERMS_ANCHORS = ['downloads'] as const;

/** Anchors a legal page keeps without the `md-` prefix content ids get. */
export function legalAnchors(slug: string): readonly string[] {
  return slug === 'seller-terms' ? SELLER_TERMS_ANCHORS : [];
}

export function getLegalPage(slug: string): LegalPage | undefined {
  return legalPages.find((page) => page.slug === slug);
}
