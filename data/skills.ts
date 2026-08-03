import type { TechName } from '@/components/ui/tech-icons';

export type SkillCategory = {
  title: string;
  /** Share of the divider rendered in the accent colour, 0–1. */
  progress: number;
  items: TechName[];
};

export const skillCategories: SkillCategory[] = [
  {
    title: 'Frontend Development',
    progress: 0.85,
    items: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'JavaScript',
      'HTML5',
      'CSS3',
    ],
  },
  {
    title: 'Backend Development',
    progress: 0.75,
    items: [
      'Node.js',
      'Python',
      'Express.js',
      'REST APIs',
      'GraphQL',
      'Socket.io',
    ],
  },
  {
    title: 'Databases & Cloud',
    progress: 0.7,
    items: ['MongoDB', 'PostgreSQL', 'Firebase', 'Supabase', 'AWS', 'Docker'],
  },
  {
    title: 'Tools & Others',
    progress: 0.8,
    items: ['Git', 'GitHub', 'VS Code', 'Figma', 'Postman', 'Linux'],
  },
];

/** The compact grid shown in the About section. */
export const techStack: TechName[] = [
  'React',
  'Next.js',
  'Node.js',
  'TypeScript',
  'Python',
  'AI / ML' as TechName,
  'MongoDB',
  'PostgreSQL',
  'Tailwind CSS',
  'Docker',
  'Git',
  'AWS',
];
