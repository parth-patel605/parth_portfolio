/**
 * Canonical origin for absolute URLs (metadata, sitemap, robots, JSON-LD).
 *
 * Resolution order matters on Vercel: NEXT_PUBLIC_SITE_URL is what you set on
 * a custom domain, VERCEL_PROJECT_PRODUCTION_URL is the stable production
 * host, and VERCEL_URL is the per-deployment preview host. Falling back to
 * the preview host last means preview builds emit self-consistent canonicals
 * instead of pointing at production.
 */
function resolve(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');

  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prod) return `https://${prod.replace(/\/+$/, '')}`;

  const preview = process.env.VERCEL_URL?.trim();
  if (preview) return `https://${preview.replace(/\/+$/, '')}`;

  return 'https://parthpatel.dev';
}

export const SITE_URL = resolve();
