import { getAdminEducation } from '@/lib/queries/admin';
import { SingletonForm } from '@/components/admin/singleton-form';
import type { FieldSpec } from '@/components/admin/field-spec';

export const metadata = { title: 'Education' };

/**
 * One row, like Hero and About — a single degree in progress. Every field
 * here is rendered by the education card in the public Education &
 * Certifications section.
 */
const SPECS: FieldSpec[] = [
  { name: 'college_name', label: 'College name', type: 'text', placeholder: 'Silver Oak University' },
  { name: 'university', label: 'University', type: 'text', hint: 'Omit if the same as the college' },
  { name: 'degree', label: 'Degree', type: 'text', placeholder: 'B.Tech in Computer Science' },
  { name: 'branch', label: 'Branch', type: 'text', placeholder: 'Computer Science & Engineering' },
  { name: 'cgpa', label: 'CGPA', type: 'text', placeholder: '8.5', hint: 'Free text — "8.5", "8.5/10" and "First Class" all work' },
  { name: 'semester', label: 'Current year / semester', type: 'text', placeholder: 'Semester 5' },
  { name: 'start_year', label: 'Start year', type: 'text', placeholder: '2023' },
  { name: 'end_year', label: 'End year', type: 'text', placeholder: '2027', hint: 'May read "Present"' },
  { name: 'location', label: 'Location', type: 'text', placeholder: 'Gujarat, India' },
  {
    name: 'logo_url',
    label: 'College logo',
    type: 'image',
    bucket: 'certificates',
    wide: true,
    hint: 'Optional. A graduation-cap icon is shown when empty.',
  },
  {
    name: 'description',
    label: 'Short description',
    type: 'textarea',
    wide: true,
    rows: 3,
  },
  {
    name: 'achievements',
    label: 'Achievements',
    type: 'list',
    wide: true,
    placeholder: "Dean's List, Hackathon winner",
    hint: 'Comma separated. Hidden when empty.',
  },
  {
    name: 'activities',
    label: 'Activities',
    type: 'list',
    wide: true,
    placeholder: 'Coding Club, Tech Fest volunteer',
    hint: 'Comma separated. Hidden when empty.',
  },
];

export default async function EducationPage() {
  const { row, error } = await getAdminEducation();
  const initial = Object.fromEntries(
    SPECS.map((s) => {
      const value = (row as Record<string, unknown> | null)?.[s.name];
      if (s.type === 'list') return [s.name, Array.isArray(value) ? value : []];
      return [s.name, value ?? ''];
    }),
  );
  return (
    <SingletonForm
      table="education"
      title="Education"
      description="The education card in the Education & Certifications section."
      specs={SPECS}
      initial={initial}
      loadError={error}
    />
  );
}
