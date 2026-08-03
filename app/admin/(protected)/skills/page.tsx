import { getAdminSkills } from '@/lib/queries/admin';
import { CrudManager } from '@/components/admin/crud-manager';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'Skills' };

/**
 * The public grid renders only a name and an icon, in one flat list — no
 * category headers, no proficiency bar, no description. Category and
 * proficiency fields would be editable controls with no visible effect, so
 * they are not offered here.
 */
const SPECS: FieldSpec[] = [
  { name: 'name', label: 'Name', type: 'text' },
  {
    name: 'icon',
    label: 'Custom icon',
    type: 'image',
    bucket: 'skill-icons',
    wide: true,
    hint: 'Optional. Leave empty to use the built-in logo, or a generated monogram if there is none.',
  },
  { name: 'display_order', label: 'Display order', type: 'number' },
  { name: 'is_visible', label: 'Visible on the site', type: 'toggle', wide: true },
];

export default async function SkillsPage() {
  const { rows, error } = await getAdminSkills();
  return (
    <CrudManager
      table="skills"
      title="Skills"
      description="One flat grid of name + icon — no categories or proficiency bars in the current design."
      specs={SPECS}
      rows={rows as never}
      loadError={error}
      primaryField="name"
    />
  );
}
