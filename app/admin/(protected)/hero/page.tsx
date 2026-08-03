import { getAdminHero } from '@/lib/queries/admin';
import { SingletonForm } from '@/components/admin/singleton-form';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'Hero' };

/**
 * Every field here maps to something the public Hero actually renders as a
 * prop. The primary button always scrolls to Projects (not URL-driven) and
 * there is no availability badge in the current design, so neither has a
 * field — an editable control with no visible effect would be misleading.
 */
const SPECS: FieldSpec[] = [
  { name: 'greeting', label: 'Greeting', type: 'text', placeholder: "Hello, I'm Parth" },
  { name: 'heading_line_1', label: 'Heading line 1', type: 'text', hint: 'Rendered in white' },
  { name: 'heading_line_2', label: 'Heading line 2', type: 'text', hint: 'Rendered in the gradient' },
  { name: 'subtitle', label: 'Subtitle', type: 'text', wide: true },
  { name: 'description', label: 'Description', type: 'textarea', wide: true },
  { name: 'primary_button_text', label: 'Primary button text', type: 'text', hint: 'Always scrolls to Projects' },
  { name: 'secondary_button_text', label: 'Secondary button text', type: 'text' },
  {
    name: 'secondary_button_url',
    label: 'Resume (PDF)',
    type: 'image',
    bucket: 'resume',
    wide: true,
    hint: 'Upload a PDF, or paste a URL. This is what "Download CV" links to.',
  },
];

export default async function HeroPage() {
  const { row, error } = await getAdminHero();
  const initial = Object.fromEntries(
    SPECS.map((s) => [s.name, (row as Record<string, unknown> | null)?.[s.name] ?? '']),
  );
  return (
    <SingletonForm
      table="hero"
      title="Hero section"
      description="The first thing visitors read. Changes appear on the site immediately."
      specs={SPECS}
      initial={initial}
      loadError={error}
    />
  );
}
