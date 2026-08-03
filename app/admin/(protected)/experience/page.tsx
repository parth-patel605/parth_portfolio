import { getAdminExperience } from '@/lib/queries/admin';
import { CrudManager } from '@/components/admin/crud-manager';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'Experience' };

/**
 * The public timeline renders only a role+company heading, a period (from
 * start/end/current) and a description — no location, employment type,
 * technology list or company logo appear anywhere on the card.
 */
const SPECS: FieldSpec[] = [
  { name: 'role', label: 'Role', type: 'text' },
  { name: 'company_name', label: 'Company', type: 'text' },
  { name: 'start_date', label: 'Start date', type: 'date' },
  {
    name: 'end_date',
    label: 'End date',
    type: 'date',
    hint: 'Leave blank while this is your current role.',
  },
  { name: 'description', label: 'Description', type: 'textarea', wide: true, rows: 3 },
  { name: 'display_order', label: 'Display order', type: 'number' },
  { name: 'is_current', label: 'Current position', type: 'toggle', hint: 'Shows "Present" in the period' },
  { name: 'is_visible', label: 'Visible on the site', type: 'toggle', wide: true },
];

export default async function ExperiencePage() {
  const { rows, error } = await getAdminExperience();
  return (
    <CrudManager
      table="experience"
      title="Experience"
      description="Rendered as the timeline, ordered by display order."
      specs={SPECS}
      rows={rows as never}
      loadError={error}
      primaryField="role"
      secondaryField="company_name"
    />
  );
}
