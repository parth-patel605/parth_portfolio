export type ProjectCategory = 'Web Apps' | 'Desktop Apps' | 'AI/ML' | 'Tools';

export type Project = {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  categories: ProjectCategory[];
  image: string;
  /** Accent used for the small icon tile on the featured cards. */
  accent: 'blue' | 'green' | 'violet' | 'amber';
  icon: 'code' | 'chart' | 'camera' | 'globe';
  featured: boolean;
  github?: string;
  live?: string;
};

export const projectFilters: Array<'All' | ProjectCategory> = [
  'All',
  'Web Apps',
  'Desktop Apps',
  'AI/ML',
  'Tools',
];

export const projects: Project[] = [
  {
    slug: 'wiregen-ai',
    title: 'WireGen AI',
    description:
      'AI-powered desktop application that generates ESP32/ESP8266 code from simple instructions.',
    tags: ['Electron', 'React', 'TypeScript'],
    categories: ['Desktop Apps', 'AI/ML', 'Tools'],
    image: '/projects/wiregen-ai.svg',
    accent: 'blue',
    icon: 'code',
    featured: true,
    github: 'https://github.com/',
    live: 'https://example.com/',
  },
  {
    slug: 'ecotouch-erp',
    title: 'EcoTouch ERP',
    description:
      'Complete ERP solution for business management with beautiful desktop interface.',
    tags: ['Python', 'PyQt6', 'SQLite'],
    categories: ['Desktop Apps', 'Tools'],
    image: '/projects/ecotouch-erp.svg',
    accent: 'green',
    icon: 'chart',
    featured: true,
    github: 'https://github.com/',
    live: 'https://example.com/',
  },
  {
    slug: 'camera-studio',
    title: 'Camera Studio',
    description:
      'AI-powered camera application with background removal and photo enhancement.',
    tags: ['Next.js', 'Tailwind', 'AI/ML'],
    categories: ['Web Apps', 'AI/ML'],
    image: '/projects/camera-studio.svg',
    accent: 'violet',
    icon: 'camera',
    featured: true,
    github: 'https://github.com/',
    live: 'https://example.com/',
  },
  {
    slug: 'portfolio-website',
    title: 'Portfolio Website',
    description:
      'My personal portfolio website built with Next.js and Tailwind CSS.',
    tags: ['Next.js', 'Tailwind', 'TypeScript'],
    categories: ['Web Apps'],
    image: '/projects/portfolio-website.svg',
    accent: 'amber',
    icon: 'globe',
    featured: false,
    github: 'https://github.com/',
    live: 'https://example.com/',
  },
];
