import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactChatLine } from '@/components/chat-button';
import { SiteShell } from '@/components/site-shell';
import { ContactForm } from '@/components/contact-form';
import { contact } from '@/lib/contact';
import { pageMetadata } from '@/lib/metadata';
import { site } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/contact',
  title: 'Contact',
  image: '/og/contact.png',
  description:
    'How to reach the Levuche team about your page, your account, billing, privacy, security or copyright.',
});

function Address({ value }: { value: string }) {
  return (
    <a href={`mailto:${value}`} className="text-lv-link font-semibold">
      {value}
    </a>
  );
}

/**
 * Contact page in the marketing pages' style. The form sends to the Contact
 * form in Buildbase (see /api/contact); each card has its own address from
 * src/lib/contact.ts.
 */
export default function ContactPage() {
  const card =
    'bg-lv-surface border-lv-line flex flex-col gap-2 rounded-card border p-6';
  const text = 'text-lv-text-2 m-0 text-body leading-relaxed';
  return (
    <SiteShell>
      <div className="max-w-article px-gutter mx-auto flex flex-col gap-8 pt-7 pb-16">
        <div className="flex flex-col gap-2.5">
          <h1 className="text-h1 m-0">Contact</h1>
          <p className="text-lv-text-2 text-body m-0 leading-relaxed">
            Questions about Levuche, your site or your data? Write to us.
          </p>
          <ContactChatLine />
        </div>

        <section className="bg-lv-surface border-lv-line rounded-card flex flex-col gap-4 border p-6">
          <h2 className="text-lead m-0 font-bold">Send us a message</h2>
          <ContactForm />
        </section>

        {/* Every address the legal pages give, so each is easy to find
            (website#293). Two to a row: the longest fits at any width. */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section className={card}>
            <h2 className="text-lead m-0 font-bold">General and support</h2>
            <p className={text}>
              <Address value={contact.general} />
            </p>
          </section>
          <section className={card}>
            <h2 className="text-lead m-0 font-bold">Billing and refunds</h2>
            <p className={text}>
              <Address value={contact.billing} />
            </p>
            <p className="text-lv-text-3 text-small m-0">
              See the{' '}
              <Link href="/refunds" className="text-lv-link">
                refund policy
              </Link>
              .
            </p>
          </section>
          <section className={card}>
            <h2 className="text-lead m-0 font-bold">Privacy</h2>
            <p className={text}>
              <Address value={contact.privacy} />
            </p>
            <p className="text-lv-text-3 text-small m-0">
              See the{' '}
              <Link href="/privacy" className="text-lv-link">
                privacy policy
              </Link>
              .
            </p>
          </section>
          <section className={card}>
            <h2 className="text-lead m-0 font-bold">Security</h2>
            <p className={text}>
              <Address value={contact.security} />
            </p>
            <p className="text-lv-text-3 text-small m-0">
              Please report issues privately. See{' '}
              <Link href="/security" className="text-lv-link">
                Security
              </Link>
              .
            </p>
          </section>
          <section className={card}>
            <h2 className="text-lead m-0 font-bold">Legal</h2>
            <p className={text}>
              <Address value={contact.legal} />
            </p>
            <p className="text-lv-text-3 text-small m-0">
              See the{' '}
              <Link href="/terms" className="text-lv-link">
                terms of service
              </Link>
              .
            </p>
          </section>
          <section className={card}>
            <h2 className="text-lead m-0 font-bold">Copyright</h2>
            <p className={text}>
              <Address value={contact.copyright} />
            </p>
            <p className="text-lv-text-3 text-small m-0">
              See{' '}
              <Link href="/copyright" className="text-lv-link">
                copyright and takedowns
              </Link>
              .
            </p>
          </section>
        </div>

        <section className="bg-lv-surface-2 rounded-card flex flex-col gap-2 p-6">
          <h2 className="text-lead m-0 font-bold">Who runs Levuche</h2>
          <p className={text}>
            Levuche was founded by {site.owner.founder} and is operated by{' '}
            <a href={site.owner.url} className="text-lv-link">
              {site.owner.name}
            </a>
            .
          </p>
          <p className={text}>
            {site.owner.name}, {site.owner.address}
          </p>
        </section>
      </div>
    </SiteShell>
  );
}
