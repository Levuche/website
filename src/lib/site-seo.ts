import type { Faq } from '@buildbase/sdk/server';
import type { Offer } from '@/lib/billing';
import { plainText } from '@/lib/content';
import { PUBLISHER } from '@/lib/gallery-seo';
import { absoluteUrl, site } from '@/lib/site';

/*
 * Structured data (schema.org JSON-LD) for the home page and /pricing
 * (website#331). It says only what the page shows: the questions from
 * Buildbase and the prices from Buildbase Billing. The gallery, examples,
 * docs and posts have their own, beside their pages.
 */

/** The site itself, for the home page. */
export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: site.name,
    url: absoluteUrl('/'),
    description: site.description,
    inLanguage: 'en',
    publisher: PUBLISHER,
  };
}

/** The page's questions and answers, or null with none. */
export function faqJsonLd(faqs: Pick<Faq, 'question' | 'answer'>[]) {
  const questions = faqs
    .map((faq) => ({
      question: faq.question.trim(),
      answer: plainText(faq.answer),
    }))
    .filter(({ question, answer }) => question && answer);
  return questions.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: questions.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      }
    : null;
}

/** "$1,250.50" as "1250.50", or null when it has no number. */
function amount(price: string): string | null {
  return /\d[\d,]*(?:\.\d+)?/.exec(price)?.[0].replaceAll(',', '') ?? null;
}

/**
 * Levuche as an app with what it costs, for /pricing: one offer for each
 * thing bought once. A plan that renews needs its billing period spelled
 * out, so it is left out. Null when nothing is on sale.
 */
export function appJsonLd(offers: Offer[], currency: string) {
  const sold = offers.flatMap((offer) => {
    const price = offer.once ? amount(offer.once) : null;
    return price
      ? [
          {
            '@type': 'Offer',
            name: offer.name,
            price,
            priceCurrency: currency.toUpperCase(),
            availability: 'https://schema.org/InStock',
            url: absoluteUrl('/pricing'),
          },
        ]
      : [];
  });
  return sold.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: site.name,
        url: absoluteUrl('/'),
        description: site.description,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        publisher: PUBLISHER,
        offers: sold,
      }
    : null;
}
