import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-url';

/**
 * /admin is disallowed because it has no public value in an index — it is
 * already gated by middleware and RLS, so this is about crawl budget and
 * keeping the dashboard out of search results, not about access control.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
