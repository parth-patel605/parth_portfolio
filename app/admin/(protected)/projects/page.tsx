import { getAdminProjects } from '@/lib/queries/admin';
import { CrudManager } from '@/components/admin/crud-manager';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'Projects' };

/**
 * The card shows `short_description` only. `description`, `gallery`,
 * `status`, `platform` and `version` all feed the Project Details page at
 * /projects/[slug] instead — see app/projects/[slug]/page.tsx.
 */
const SPECS: FieldSpec[] = [
  { name: 'title', label: 'Title', type: 'text' },
  { name: 'slug', label: 'Slug', type: 'text', hint: 'lowercase-with-dashes — this is the /projects/ URL' },
  {
    name: 'category',
    label: 'Category',
    type: 'select',
    options: ['Web Apps', 'Desktop Apps', 'AI/ML', 'Tools'],
  },
  {
    name: 'image_url',
    label: 'Thumbnail',
    type: 'image',
    bucket: 'project-images',
    wide: true,
    hint: 'Used on the project card and the detail page’s hero banner.',
  },
  {
    name: 'gallery',
    label: 'Gallery images',
    type: 'gallery',
    bucket: 'project-gallery',
    wide: true,
    hint: 'Screenshots shown in the detail page’s gallery, in upload order.',
  },
  {
    name: 'short_description',
    label: 'Short description',
    type: 'textarea',
    wide: true,
    rows: 3,
    hint: 'Shown on the project card and the detail page’s hero banner.',
  },
  {
    name: 'description',
    label: 'Full description',
    type: 'textarea',
    wide: true,
    rows: 6,
    hint: 'The long write-up on the detail page, below the technology badges.',
  },
  {
    name: 'technologies',
    label: 'Technologies',
    type: 'list',
    wide: true,
    placeholder: 'Next.js, Tailwind, TypeScript',
  },
  { name: 'github_url', label: 'GitHub URL', type: 'url', hint: 'Leave blank to hide the button' },
  { name: 'live_url', label: 'Live demo URL', type: 'url', hint: 'Leave blank to hide the button' },
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    options: ['Completed', 'In Progress', 'Planned', 'Maintained'],
  },
  { name: 'platform', label: 'Platform', type: 'text', placeholder: 'Web Browser, Windows/macOS/Linux…' },
  { name: 'version', label: 'Version', type: 'text', placeholder: '1.0.0' },
  { name: 'display_order', label: 'Display order', type: 'number' },
  { name: 'featured', label: 'Featured', type: 'toggle', hint: 'Featured projects lead the "All" tab' },
  { name: 'is_visible', label: 'Published', type: 'toggle' },
];

export default async function ProjectsPage() {
  const { rows, error } = await getAdminProjects();
  return (
    <CrudManager
      table="projects"
      title="Projects"
      description="Featured projects lead the home page; every visible project appears in the grid."
      specs={SPECS}
      rows={rows as never}
      loadError={error}
      primaryField="title"
      secondaryField="category"
    />
  );
}
