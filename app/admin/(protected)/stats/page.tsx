import { getAdminStats } from '@/lib/queries/admin';
import { CrudManager } from '@/components/admin/crud-manager';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'About stats' };

const SPECS: FieldSpec[] = [
  { name: 'value', label: 'Value', type: 'text', placeholder: '10+' },
  { name: 'label', label: 'Label', type: 'text', placeholder: 'Projects Completed' },
  { name: 'display_order', label: 'Display order', type: 'number' },
  { name: 'is_visible', label: 'Visible on the site', type: 'toggle', wide: true },
];

export default async function StatsPage() {
  const { rows, error } = await getAdminStats();
  return (
    <CrudManager
      table="about_stats"
      title="About stats"
      description="The figures in the About strip. Add, reorder, hide — nothing is hardcoded."
      specs={SPECS}
      rows={rows as never}
      loadError={error}
      primaryField="label"
      secondaryField="value"
    />
  );
}
