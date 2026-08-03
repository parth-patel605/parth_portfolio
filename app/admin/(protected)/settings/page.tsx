import { getAdminSiteSettings } from '@/lib/queries/admin';
import { SingletonForm } from '@/components/admin/singleton-form';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'Site settings' };

/**
 * Only fields that actually feed generateMetadata() in app/layout.tsx.
 * Contact email/phone/location and a separate logo image were never read by
 * anything — the public Contact section pulls its email from Social Links,
 * not from here, and there is no rendered site logo image (the navbar/footer
 * mark is a fixed styled "P", not an <img>).
 */
const SPECS: FieldSpec[] = [
  { name: 'site_name', label: 'Site name', type: 'text', hint: 'Used in the browser tab title template and og:site_name' },
  { name: 'site_title', label: 'SEO title', type: 'text', wide: true, hint: 'Used as the browser tab title and og:title' },
  { name: 'site_description', label: 'SEO description', type: 'textarea', wide: true, rows: 3 },
  { name: 'keywords', label: 'Keywords', type: 'text', wide: true, hint: 'Comma separated' },
  { name: 'favicon_url', label: 'Favicon', type: 'image', bucket: 'site-assets' },
  { name: 'og_image_url', label: 'Social share image', type: 'image', bucket: 'site-assets', wide: true },
];

export default async function SettingsPage() {
  const { row, error } = await getAdminSiteSettings();
  const initial = Object.fromEntries(
    SPECS.map((s) => [s.name, (row as Record<string, unknown> | null)?.[s.name] ?? '']),
  );
  return (
    <SingletonForm
      table="site_settings"
      title="Site settings"
      description="SEO and browser-tab metadata. Applied without touching source code."
      specs={SPECS}
      initial={initial}
      loadError={error}
    />
  );
}
