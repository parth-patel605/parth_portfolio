import { getAdminTestimonials } from '@/lib/queries/admin';
import { CrudManager } from '@/components/admin/crud-manager';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'Testimonials' };

const SPECS: FieldSpec[] = [
  { name: 'client_name', label: 'Client name', type: 'text' },
  { name: 'client_role', label: 'Role', type: 'text' },
  { name: 'company_name', label: 'Company', type: 'text' },
  { name: 'rating', label: 'Rating (1-5)', type: 'number' },
  { name: 'testimonial', label: 'Quote', type: 'textarea', wide: true, rows: 4 },
  {
    name: 'client_image',
    label: 'Client photo',
    type: 'image',
    bucket: 'testimonial-images',
    wide: true,
  },
  { name: 'display_order', label: 'Display order', type: 'number' },
  {
    name: 'is_placeholder',
    label: 'Sample content (not a real quote)',
    type: 'toggle',
    hint: 'Leave on until you have written permission to publish. The public site shows a Sample badge while this is on.',
  },
  { name: 'is_visible', label: 'Visible on the site', type: 'toggle', wide: true },
];

export default async function TestimonialsPage() {
  const { rows, error } = await getAdminTestimonials();
  return (
    <CrudManager
      table="testimonials"
      title="Testimonials"
      description="Anything flagged as sample stays labelled as sample on the public site."
      specs={SPECS}
      rows={rows as never}
      loadError={error}
      primaryField="client_name"
      secondaryField="company_name"
    />
  );
}
