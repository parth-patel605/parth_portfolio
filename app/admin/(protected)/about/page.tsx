import { getAdminAbout } from '@/lib/queries/admin';
import { SingletonForm } from '@/components/admin/singleton-form';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'About' };

/**
 * No per-metric fields of its own — the heading is a fixed two-tone gradient
 * treatment, and the four figures live in their own CRUD at /admin/stats.
 * The paragraph and the visual card image are the editable pieces.
 */
const SPECS: FieldSpec[] = [
  {
    name: 'headline_line_1',
    label: 'Headline line 1',
    type: 'text',
    placeholder: 'Turning Ideas',
    hint: 'First line of the heading, in the default ink colour.',
  },
  {
    name: 'headline_line_2',
    label: 'Headline line 2',
    type: 'text',
    placeholder: 'Into',
    hint: 'Starts the second line. Leave empty to run the highlight on alone.',
  },
  {
    name: 'headline_highlight',
    label: 'Headline highlight',
    type: 'text',
    wide: true,
    placeholder: 'Powerful Digital Solutions',
    hint: 'Rendered in the indigo → purple gradient, on the second line.',
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea',
    wide: true,
    rows: 5,
    hint: 'The only editable text in this section. The heading is a fixed design element. Edit the four figures at About Stats.',
  },
  {
    name: 'image_url',
    label: 'About image',
    type: 'image',
    bucket: 'site-assets',
    wide: true,
    hint: 'Shown in the floating glass card beside the text. Uses object-contain, so the whole image is always visible and never cropped. Leave empty for the monogram fallback.',
  },
];

export default async function AboutPage() {
  const { row, error } = await getAdminAbout();
  const initial = Object.fromEntries(
    SPECS.map((s) => [s.name, (row as Record<string, unknown> | null)?.[s.name] ?? '']),
  );
  return (
    <SingletonForm
      table="about"
      title="About section"
      description="Only the description paragraph is dynamic — see the hint below."
      specs={SPECS}
      initial={initial}
      loadError={error}
    />
  );
}
