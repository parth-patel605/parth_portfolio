import type { MetadataRoute } from 'next';
import { getSiteSettings } from '@/lib/queries/portfolio';

/**
 * Name and description come from site_settings so the installed-app title
 * tracks the CMS rather than drifting from it.
 *
 * `display: 'browser'` on purpose: this is a portfolio, not an app shell, and
 * a standalone window would strip the browser chrome visitors expect for
 * following outbound links to GitHub and live demos.
 */
export const revalidate = 3600;

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await getSiteSettings();

  return {
    name: s.siteTitle,
    short_name: s.siteName,
    description: s.siteDescription,
    start_url: '/',
    display: 'browser',
    background_color: '#fff0f5',
    theme_color: '#7c3aed',
    icons: [
      {
        src: s.faviconUrl || '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
