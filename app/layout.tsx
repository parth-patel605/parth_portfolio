import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { getSiteSettings, getSocialLinks } from '@/lib/queries/portfolio';
import { SITE_URL } from '@/lib/site-url';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

/** SEO comes from site_settings, so the admin can change it without a deploy. */
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  return {
    // Derived, not hardcoded: preview deployments then emit canonicals that
    // point at themselves rather than at production.
    metadataBase: new URL(SITE_URL),
    title: { default: s.siteTitle, template: `%s | ${s.siteName}` },
    description: s.siteDescription,
    keywords: s.keywords.split(',').map((k) => k.trim()).filter(Boolean),
    authors: [{ name: s.siteName }],
    creator: s.siteName,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: SITE_URL,
      title: s.siteTitle,
      description: s.siteDescription,
      siteName: s.siteName,
      images: s.ogImageUrl ? [{ url: s.ogImageUrl }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: s.siteTitle,
      description: s.siteDescription,
      images: s.ogImageUrl ? [s.ogImageUrl] : undefined,
    },
    icons: { icon: s.faviconUrl },
  };
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Structured data. Both queries are already cached per request by the ones
  // the page itself runs, so this adds no extra round trips.
  const [settings, socials] = await Promise.all([getSiteSettings(), getSocialLinks()]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: settings.siteName,
        url: SITE_URL,
        description: settings.siteDescription,
        // sameAs is what links this profile to the same identity elsewhere,
        // so it is built from the CMS social links rather than duplicated.
        sameAs: socials
          .map((s) => s.url)
          .filter((u) => /^https?:\/\//i.test(u)),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: settings.siteTitle,
        description: settings.siteDescription,
        publisher: { '@id': `${SITE_URL}/#person` },
        inLanguage: 'en-US',
      },
    ],
  };

  return (
    // suppressHydrationWarning is required, not a workaround: the inline
    // script below deliberately rewrites data-theme before React hydrates, so
    // a visitor with theme=light stored has `light` in the DOM while the
    // server rendered `dark`. React would flag that as a mismatch even though
    // it is the intended behaviour. This suppresses the warning for THIS
    // element's attributes only — one level deep, so genuine mismatches
    // anywhere inside the tree are still reported.
    <html
      lang="en"
      className={inter.variable}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        {/* Applies the stored theme before paint so there is no flash.
            Dark is the default — light is opt-in via the navbar toggle. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}else{document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();`,
          }}
        />
        {/* Scroll-reveal animations render their hidden initial state as an
            inline style during SSR, so without JS every revealed section would
            stay invisible forever. This reveals them instead of hiding the
            page's content from anyone whose bundle fails to load. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {/* JSON.stringify, never raw interpolation: CMS values reach this
            script tag, and stringify escapes the quotes and angle brackets
            that would otherwise let stored text break out of it. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </head>
      <body>
        <a
          href="#home"
          className="sr-only rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100]"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
