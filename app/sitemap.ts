import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/queries/portfolio';
import { SITE_URL } from '@/lib/site-url';

/**
 * Home plus every visible project detail page. Project entries come from the
 * same query the site renders from, so unpublishing a project removes it from
 * the sitemap on the next crawl without a redeploy.
 *
 * Revalidated hourly rather than per-request: search engines fetch this
 * rarely, and an hour-old sitemap is harmless where an uncached database
 * round trip on every crawler hit is not.
 */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const projects = await getProjects().catch(() => []);

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...projects.map((p) => ({
      url: `${SITE_URL}/projects/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
