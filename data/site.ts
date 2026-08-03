export const site = {
  name: 'Parth Patel',
  firstName: 'Parth',
  lastName: 'Patel',
  role: 'Full-Stack Developer & AI Enthusiast',
  tagline: 'Building digital solutions that make a difference.',
  description:
    'I build exceptional digital experiences that are fast, scalable, intelligent, and powered by modern technologies.',
  about:
    "I'm a Computer Science student and full-stack developer who loves turning ideas into reality. I specialize in building modern web applications, desktop solutions and AI-powered tools.",
  email: 'parthpatel.dev@gmail.com',
  /** Drop a real PDF at /public/parth-patel-cv.pdf to make this live. */
  resumeUrl: '/parth-patel-cv.pdf',
  socials: {
    github: 'https://github.com/',
    linkedin: 'https://www.linkedin.com/',
    twitter: 'https://x.com/',
  },
} as const;

export type NavItem = { label: string; href: string; id: string };

export const navItems: NavItem[] = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Projects', href: '#projects', id: 'projects' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'Experience', href: '#experience', id: 'experience' },
  { label: 'Certificates', href: '#certificates', id: 'certificates' },
  { label: 'Testimonials', href: '#testimonials', id: 'testimonials' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

export const services: string[] = [
  'Web Development',
  'Desktop Applications',
  'AI/ML Solutions',
  'API Development',
  'Database Design',
  'Consulting',
];

/** Fallback for `about_stats` when Supabase is unreachable — see lib/queries/portfolio.ts. */
export const stats = [
  { value: '10+',  label: 'Projects Completed' },
  { value: '5+',   label: 'Happy Clients'       },
  { value: '3+',   label: 'Years Experience'    },
  { value: '100%', label: 'Client Satisfaction' },
];
