import { getAdminSocialLinks } from '@/lib/queries/admin';
import { CrudManager } from '@/components/admin/crud-manager';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'Social links' };

const SPECS: FieldSpec[] = [
  { name: 'platform', label: 'Platform', type: 'text', placeholder: 'GitHub' },
  {
    name: 'icon',
    label: 'Icon',
    type: 'select',
    // Exactly what the site knows how to render (see ui/social-links.tsx and
    // components/contact.tsx). Any other value would silently fall back to a
    // generic envelope icon, which is worse than not offering the choice.
    options: ['github', 'linkedin', 'twitter', 'mail'],
  },
  {
    name: 'url',
    label: 'URL',
    type: 'url',
    wide: true,
    placeholder: 'https://github.com/username',
  },
  { name: 'display_order', label: 'Display order', type: 'number' },
  { name: 'is_visible', label: 'Visible on the site', type: 'toggle' },
];

export default async function SocialLinksPage() {
  const { rows, error } = await getAdminSocialLinks();
  return (
    <CrudManager
      table="social_links"
      title="Social links"
      description="Shown in the hero, the footer and the contact section."
      specs={SPECS}
      rows={rows as never}
      loadError={error}
      primaryField="platform"
      secondaryField="url"
    />
  );
}
