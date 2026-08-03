import { getAdminCertificates } from '@/lib/queries/admin';
import { CrudManager } from '@/components/admin/crud-manager';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'Certificates' };

/**
 * The category list is fixed rather than free text: the public filter rail
 * renders one button per category, so an arbitrary value would create a
 * one-item filter nobody asked for.
 */
const SPECS: FieldSpec[] = [
  { name: 'title', label: 'Certificate title', type: 'text', wide: true },
  { name: 'issuer', label: 'Issued by', type: 'text', placeholder: 'Google, Coursera, NPTEL…' },
  { name: 'issue_date', label: 'Issue date', type: 'date' },
  {
    name: 'category',
    label: 'Category',
    type: 'select',
    options: ['Programming', 'AI', 'Python', 'Web Development', 'Cloud', 'Cyber Security', 'Database', 'College', 'Other'],
  },
  { name: 'credential_id', label: 'Credential ID', type: 'text' },
  {
    name: 'verification_url',
    label: 'Verification URL',
    type: 'url',
    wide: true,
    hint: 'Optional. Adds a "Verify" link on the card and in the viewer.',
  },
  {
    name: 'image_url',
    label: 'Certificate image (HD)',
    type: 'image',
    bucket: 'certificates',
    wide: true,
    hint: 'Shown full-screen in the viewer. Upload the highest resolution you have.',
  },
  {
    name: 'thumbnail_url',
    label: 'Thumbnail',
    type: 'image',
    bucket: 'certificates',
    wide: true,
    hint: 'Optional. The grid falls back to the HD image when this is empty.',
  },
  {
    name: 'pdf_url',
    label: 'PDF (optional)',
    type: 'image',
    bucket: 'certificates',
    wide: true,
    hint: 'If set, the Download button serves this instead of the image.',
  },
  {
    name: 'description',
    label: 'Short description',
    type: 'textarea',
    wide: true,
    rows: 3,
    hint: 'Shown on the card, trimmed to two lines.',
  },
  {
    name: 'skills',
    label: 'Skills learned',
    type: 'list',
    wide: true,
    placeholder: 'Python, Pandas, NumPy',
    hint: 'Comma separated. The card shows the first three.',
  },
  { name: 'display_order', label: 'Display order', type: 'number' },
  { name: 'featured', label: 'Featured', type: 'toggle', hint: 'Adds a Featured badge on the card' },
  { name: 'is_visible', label: 'Visible on the site', type: 'toggle' },
];

export default async function CertificatesPage() {
  const { rows, error } = await getAdminCertificates();
  return (
    <CrudManager
      table="certificates"
      title="Certificates"
      description="Shown in the Education & Certifications gallery, ordered by display order."
      specs={SPECS}
      rows={rows as never}
      loadError={error}
      primaryField="title"
      secondaryField="issuer"
    />
  );
}
