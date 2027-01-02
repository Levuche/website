import type { Metadata, Viewport } from 'next';
import { preconnect } from 'react-dom';
import { NewRelicBrowser } from '@/components/new-relic-browser';
import { QueryProvider } from '@/components/query-provider';
import { ReferralCapture } from '@/components/referral-capture';
import { SaaSProvider } from '@/components/saas-provider';
import { ThemeProvider } from '@/components/theme-provider';
import { LevucheWebMcpTools } from '@/components/web-mcp-tools';
import { ToastProvider } from '@/components/ui/toaster';
import { agentSearchMeta } from '@/lib/agent-search';
import { buildbase } from '@/lib/buildbase-config';
import { isIndexable, site, siteUrl } from '@/lib/site';
import { sora } from './fonts';
// Buildbase's component styles first, so globals.css can theme them.
import '@buildbase/sdk/css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  // Brand kit favicon/head-snippet.html.
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  robots: isIndexable
    ? { index: true, follow: true }
    : { index: false, follow: false },
  // Where AI agents can search the site. A page that sets `other` itself
  // replaces these.
  other: agentSearchMeta(siteUrl),
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
};

/**
 * Opens the connections the tracking tags need while the page is still
 * loading, so the Meta pixel's PageView goes out sooner. The Buildbase SDK
 * first reads the site's tags from the Buildbase API (a CORS fetch without
 * cookies, so `anonymous`), then loads Meta's and Google's scripts. Most ad
 * visitors who leave do so in the first seconds, before Meta counts a
 * landing page view (17 Dec 2026).
 */
function preconnectTracking() {
  preconnect(new URL(buildbase.serverUrl).origin, { crossOrigin: 'anonymous' });
  preconnect('https://connect.facebook.net');
  preconnect('https://www.googletagmanager.com');
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  preconnectTracking();
  return (
    // data-scroll-behavior: links on a page glide (globals.css), but a new
    // page opens at its top at once. Without it, Next glides up to the top
    // from wherever the last page was.
    <html
      lang="en"
      className={sora.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="data-lv"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            <ToastProvider>
              <SaaSProvider>{children}</SaaSProvider>
            </ToastProvider>
            <ReferralCapture />
          </QueryProvider>
        </ThemeProvider>
        <NewRelicBrowser />
        <LevucheWebMcpTools />
      </body>
    </html>
  );
}
