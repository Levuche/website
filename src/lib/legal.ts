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
}

export const legalPages: LegalPage[] = [
  {
    slug: 'terms',
    title: 'Terms of service',
    group: 'Legal',
    description:
      'The terms for using Levuche, operated by Jagodana LLC: your account, your page and what you publish, paying for Levuche, selling and ending your account.',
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
    description:
      'The cookies levuche.com and Levuche pages use: the ones the site needs to work, analytics cookies and those other services set.',
  },
  {
    slug: 'seller-terms',
    title: 'Seller terms',
    group: 'Legal',
    description:
      'The terms for creators who sell from their Levuche page, with a section for each kind of product.',
  },
  {
    slug: 'fees',
    title: 'Fees',
    group: 'Legal',
    description:
      'What Levuche charges creators and what Stripe charges, set out with worked examples so you can see the whole cost before you pay or sell.',
  },
  {
    slug: 'creator-rules',
    title: 'Creator rules',
    group: 'Legal',
    description:
      'What creators may and may not sell or publish on Levuche, what happens when a page breaks the rules, and how to report copyright.',
  },
  {
    slug: 'buying-from-a-creator',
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
    description:
      'How to report content on a Levuche page that infringes your copyright, what happens next, and what to do if your own content was removed.',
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
    description:
      'The third-party services that process data for Levuche, listed in one place, and how to contact us with a question about any of them.',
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
 * and its section is in the doc. Goods (Levuche/app#349), bookings
 * (Levuche/app#344) and services (Levuche/app#348) come with Seller terms
 * 1.3; until that's published, their links open the page at the top.
 */
export const SELLER_TERMS_ANCHORS = [
  'downloads',
  'goods',
  'bookings',
  'services',
  'memberships',
] as const;

/** Anchors a legal page keeps without the `md-` prefix content ids get. */
export function legalAnchors(slug: string): readonly string[] {
  return slug === 'seller-terms' ? SELLER_TERMS_ANCHORS : [];
}

export function getLegalPage(slug: string): LegalPage | undefined {
  return legalPages.find((page) => page.slug === slug);
}
