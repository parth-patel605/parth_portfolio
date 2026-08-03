import 'server-only';
import { cache } from 'react';
import { createPublicClient } from '@/lib/supabase/public';
import type {
  AboutRow,
  AboutStatRow,
  CertificateRow,
  EducationRow,
  ExperienceRow,
  HeroRow,
  ProjectRow,
  SiteSettingsRow,
  SkillRow,
  SocialLinkRow,
  TestimonialRow,
} from '@/types/database.types';
import { site, stats as staticStats } from '@/data/site';
import { presentUrl } from '@/lib/utils';
import { projects as staticProjects } from '@/data/projects';
import { skillCategories as staticSkillCategories } from '@/data/skills';
import { experience as staticExperience } from '@/data/experience';
import { testimonials as staticTestimonials } from '@/data/testimonials';

/**
 * Read layer for the public site.
 *
 * Every function returns the bundled `data/` content when Supabase is absent or
 * errors. That is deliberate: the portfolio must never render blank because a
 * key is missing or the database is briefly unreachable. Once Supabase is
 * configured and seeded, the same shapes come from the database instead.
 */

/*
 * There is deliberately no `export const dynamic` here. Route segment config
 * is only honoured in page/layout/route files — exporting it from a helper
 * module like this one did nothing at all. Caching policy now lives in the
 * routes themselves, and admin edits stay instant because every mutation in
 * lib/mutations/actions.ts already calls revalidatePath().
 */

async function safe<T>(
  run: () => Promise<T>,
  fallback: T,
  label: string,
): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`[queries:${label}] falling back to static content:`, error);
    }
    return fallback;
  }
}

/* ------------------------------------------------------------------- hero */

export type HeroContent = {
  greeting: string;
  headingLine1: string;
  headingLine2: string;
  subtitle: string;
  description: string;
  primaryButtonText: string;
  secondaryButtonText: string;
  secondaryButtonUrl: string;
};

const heroFallback: HeroContent = {
  greeting: "Hello, I'm",
  headingLine1: site.firstName,
  headingLine2: site.lastName,
  subtitle: site.role,
  description: site.description,
  primaryButtonText: 'View My Work',
  secondaryButtonText: 'Download CV',
  secondaryButtonUrl: site.resumeUrl,
};

export const getHero = cache(async (): Promise<HeroContent> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return heroFallback;
      const { data } = await supabase
        .from('hero')
        .select('greeting, heading_line_1, heading_line_2, subtitle, description, primary_button_text, secondary_button_text, secondary_button_url')
        .eq('is_active', true)
        .limit(1)
        .maybeSingle<HeroRow>();
      if (!data) return heroFallback;
      return {
        greeting: data.greeting ?? heroFallback.greeting,
        headingLine1: data.heading_line_1 ?? heroFallback.headingLine1,
        headingLine2: data.heading_line_2 ?? heroFallback.headingLine2,
        subtitle: data.subtitle ?? heroFallback.subtitle,
        description: data.description ?? heroFallback.description,
        primaryButtonText: data.primary_button_text ?? heroFallback.primaryButtonText,
        secondaryButtonText: data.secondary_button_text ?? heroFallback.secondaryButtonText,
        secondaryButtonUrl: data.secondary_button_url ?? heroFallback.secondaryButtonUrl,
      };
    },
    heroFallback,
    'hero',
  );
});

/* ------------------------------------------------------------------ about */

export type AboutContent = {
  headlineLine1: string;
  headlineLine2: string;
  headlineHighlight: string;
  description: string;
  /** Null renders the monogram fallback — never a hardcoded image path. */
  imageUrl: string | null;
};

/**
 * Used only when Supabase is unreachable. These are not the component's
 * defaults — about.tsx renders whatever it is given and has no strings of
 * its own — they exist so a database outage degrades to the previous copy
 * instead of an empty heading.
 */
const aboutFallback: AboutContent = {
  headlineLine1: 'Turning Ideas',
  headlineLine2: 'Into',
  headlineHighlight: 'Powerful Digital Solutions',
  description: site.about,
  imageUrl: null,
};

export const getAbout = cache(async (): Promise<AboutContent> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return aboutFallback;
      const { data } = await supabase
        .from('about')
        .select('headline_line_1, headline_line_2, headline_highlight, description, image_url')
        .eq('is_active', true)
        .limit(1)
        .maybeSingle<AboutRow>();
      if (!data) return aboutFallback;
      return {
        headlineLine1: data.headline_line_1 ?? aboutFallback.headlineLine1,
        headlineLine2: data.headline_line_2 ?? aboutFallback.headlineLine2,
        headlineHighlight: data.headline_highlight ?? aboutFallback.headlineHighlight,
        description: data.description ?? aboutFallback.description,
        // Empty string is what the admin's "clear image" control writes, and
        // it is not nullish — so it has to be treated as "no image" here.
        imageUrl: data.image_url && data.image_url.trim() ? data.image_url : null,
      };
    },
    aboutFallback,
    'about',
  );
});

/* --------------------------------------------------------------- projects */

export type ProjectContent = {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  category: string;
  image: string;
  github: string | null;
  live: string | null;
  featured: boolean;
};

const projectsFallback: ProjectContent[] = staticProjects.map((p, i) => ({
  id: p.slug,
  slug: p.slug,
  title: p.title,
  description: p.description,
  tags: [...p.tags],
  category: p.categories[0] ?? 'Web Apps',
  image: p.image,
  github: p.github ?? null,
  live: p.live ?? null,
  featured: p.featured,
}));

/**
 * Exactly the columns the card needs. Declaring the narrow shape — rather
 * than the whole row — means the compiler rejects any future select that
 * stops fetching one of them, instead of failing at runtime.
 */
type ProjectCardRow = Pick<
  ProjectRow,
  | 'id'
  | 'slug'
  | 'title'
  | 'short_description'
  | 'image_url'
  | 'technologies'
  | 'category'
  | 'github_url'
  | 'live_url'
  | 'featured'
>;

function toProject(row: ProjectCardRow): ProjectContent {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.short_description ?? '',
    tags: Array.isArray(row.technologies) ? row.technologies : [],
    category: row.category ?? 'Web Apps',
    image: presentUrl(row.image_url, '/projects/portfolio-website.svg'),
    github: row.github_url,
    live: row.live_url,
    featured: row.featured,
  };
}

export const getProjects = cache(async (): Promise<ProjectContent[]> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return projectsFallback;
      // RLS already restricts to is_visible; the filter keeps admin sessions
      // (which can see everything) consistent with the public view.
      const { data } = await supabase
        .from('projects')
        .select('id, slug, title, short_description, image_url, technologies, category, github_url, live_url, featured')
        .eq('is_visible', true)
        .order('display_order', { ascending: true });
      if (!data?.length) return projectsFallback;
      return data.map(toProject);
    },
    projectsFallback,
    'projects',
  );
});

/* ------------------------------------------------------- project details */

export type ProjectDetail = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  tags: string[];
  category: string;
  image: string;
  gallery: string[];
  github: string | null;
  live: string | null;
  status: string | null;
  platform: string | null;
  version: string | null;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
};

function toProjectDetail(row: ProjectRow): ProjectDetail {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.short_description ?? '',
    description: row.description ?? row.short_description ?? '',
    tags: Array.isArray(row.technologies) ? row.technologies : [],
    category: row.category ?? 'Web Apps',
    image: presentUrl(row.image_url, '/projects/portfolio-website.svg'),
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    github: row.github_url,
    live: row.live_url,
    status: row.status,
    platform: row.platform,
    version: row.version,
    featured: row.featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Bundled-content stand-in for a slug when Supabase is unreachable. */
function staticProjectDetail(slug: string): ProjectDetail | null {
  const p = staticProjects.find((sp) => sp.slug === slug);
  if (!p) return null;
  return {
    id: p.slug,
    slug: p.slug,
    title: p.title,
    shortDescription: p.description,
    description: p.description,
    tags: [...p.tags],
    category: p.categories[0] ?? 'Web Apps',
    image: p.image,
    gallery: [],
    github: p.github ?? null,
    live: p.live ?? null,
    status: null,
    platform: null,
    version: null,
    featured: p.featured,
    createdAt: '',
    updatedAt: '',
  };
}

/** Null means "no such project" (wrong slug or not visible) — the caller renders a 404. */
export const getProjectBySlug = cache(async (slug: string): Promise<ProjectDetail | null> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return staticProjectDetail(slug);
      const { data } = await supabase
        .from('projects')
        .select('id, slug, title, short_description, description, image_url, gallery, technologies, category, github_url, live_url, status, platform, version, featured, created_at, updated_at')
        .eq('slug', slug)
        .eq('is_visible', true)
        .maybeSingle();
      return data ? toProjectDetail(data as ProjectRow) : null;
    },
    staticProjectDetail(slug),
    'project-detail',
  );
});

/** Up to `limit` other visible projects sharing a category, for the "Related Projects" section. */
export const getRelatedProjects = cache(async (
  category: string,
  excludeSlug: string,
  limit = 3,
): Promise<ProjectContent[]> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) {
        return projectsFallback.filter((p) => p.category === category && p.slug !== excludeSlug).slice(0, limit);
      }
      const { data } = await supabase
        .from('projects')
        .select('id, slug, title, short_description, image_url, technologies, category, github_url, live_url, featured')
        .eq('is_visible', true)
        .eq('category', category)
        .neq('slug', excludeSlug)
        .order('display_order', { ascending: true })
        .limit(limit);
      return (data ?? []).map((row) => toProject(row as ProjectRow));
    },
    [],
    'related-projects',
  );
});

/* ----------------------------------------------------------------- skills */

export type SkillContent = {
  id: string;
  name: string;
  /** Optional icon key/URL chosen in the dashboard. */
  icon: string | null;
};

const skillsFallback: SkillContent[] = staticSkillCategories.flatMap((c) =>
  c.items.map((name) => ({
    id: `${c.title}:${name}`,
    name: String(name),
    icon: null,
  })),
);

export const getSkills = cache(async (): Promise<SkillContent[]> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return skillsFallback;
      const { data } = await supabase
        .from('skills')
        .select('id, name, icon')
        .eq('is_visible', true)
        .order('display_order', { ascending: true });
      if (!data?.length) return skillsFallback;
      return (data as SkillRow[]).map((s) => ({
        id: s.id,
        name: s.name,
        icon: s.icon,
      }));
    },
    skillsFallback,
    'skills',
  );
});

/* ------------------------------------------------------------- experience */

export type ExperienceContent = {
  id: string;
  period: string;
  title: string;
  company: string;
  description: string;
};

const experienceFallback: ExperienceContent[] = staticExperience.map((e, i) => ({
  id: String(i),
  period: e.period,
  title: e.title,
  company: '',
  description: e.description,
}));

/** "2024 – Present" / "2023 – 2024", matching the existing timeline copy. */
function formatPeriod(row: ExperienceRow): string {
  const year = (d: string | null) => (d ? new Date(d).getUTCFullYear() : null);
  const from = year(row.start_date);
  const to = row.is_current ? 'Present' : year(row.end_date);
  if (from && to) return `${from} – ${to}`;
  if (from) return `${from}`;
  return '';
}

export const getExperience = cache(async (): Promise<ExperienceContent[]> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return experienceFallback;
      const { data } = await supabase
        .from('experience')
        .select('id, role, company_name, start_date, end_date, is_current, description')
        .eq('is_visible', true)
        .order('display_order', { ascending: true });
      if (!data?.length) return experienceFallback;
      return (data as ExperienceRow[]).map((e) => ({
        id: e.id,
        period: formatPeriod(e),
        title: e.role ?? '',
        company: e.company_name ?? '',
        description: e.description ?? '',
      }));
    },
    experienceFallback,
    'experience',
  );
});

/* ----------------------------------------------------------- testimonials */

export type TestimonialContent = {
  id: string;
  quote: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  placeholder: boolean;
};

const testimonialsFallback: TestimonialContent[] = staticTestimonials.map((t, i) => ({
  id: String(i),
  quote: t.quote,
  name: t.name,
  role: t.role,
  avatar: t.avatar,
  rating: t.rating,
  placeholder: t.placeholder,
}));

export const getTestimonials = cache(async (): Promise<TestimonialContent[]> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return testimonialsFallback;
      const { data } = await supabase
        .from('testimonials')
        .select('id, testimonial, client_name, client_role, company_name, client_image, rating, is_placeholder')
        .eq('is_visible', true)
        .order('display_order', { ascending: true });
      if (!data?.length) return testimonialsFallback;
      return (data as TestimonialRow[]).map((t) => ({
        id: t.id,
        quote: t.testimonial,
        name: t.client_name,
        role: [t.client_role, t.company_name].filter(Boolean).join(', '),
        avatar: presentUrl(t.client_image, '/avatars/avatar-1.svg'),
        rating: t.rating ?? 5,
        // Carried through so the UI keeps flagging sample copy as sample copy.
        placeholder: t.is_placeholder,
      }));
    },
    testimonialsFallback,
    'testimonials',
  );
});

/* ----------------------------------------------------------- social links */

export type SocialContent = { id: string; platform: string; url: string; icon: string };

const socialFallback: SocialContent[] = [
  { id: 'github', platform: 'GitHub', url: site.socials.github, icon: 'github' },
  { id: 'linkedin', platform: 'LinkedIn', url: site.socials.linkedin, icon: 'linkedin' },
  { id: 'twitter', platform: 'Twitter', url: site.socials.twitter, icon: 'twitter' },
  { id: 'email', platform: 'Email', url: `mailto:${site.email}`, icon: 'mail' },
];

export const getSocialLinks = cache(async (): Promise<SocialContent[]> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return socialFallback;
      const { data } = await supabase
        .from('social_links')
        .select('id, platform, url, icon')
        .eq('is_visible', true)
        .order('display_order', { ascending: true });
      if (!data?.length) return socialFallback;
      return (data as SocialLinkRow[]).map((s) => ({
        id: s.id,
        platform: s.platform,
        url: s.url,
        icon: s.icon ?? s.platform.toLowerCase(),
      }));
    },
    socialFallback,
    'social_links',
  );
});

/* ------------------------------------------------------------ about stats */

export type AboutStatContent = { id: string; value: string; label: string };

const aboutStatsFallback: AboutStatContent[] = staticStats.map((s, i) => ({
  id: String(i),
  value: s.value,
  label: s.label,
}));

/** Normalised stats — add/reorder/hide from the dashboard, nothing hardcoded. */
export const getAboutStats = cache(async (): Promise<AboutStatContent[]> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return aboutStatsFallback;
      const { data } = await supabase
        .from('about_stats')
        .select('id, value, label')
        .eq('is_visible', true)
        .order('display_order', { ascending: true });
      if (!data?.length) return aboutStatsFallback;
      return (data as AboutStatRow[]).map((r) => ({
        id: r.id,
        value: r.value,
        label: r.label,
      }));
    },
    aboutStatsFallback,
    'about_stats',
  );
});

/* ------------------------------------------------ education & certificates */

export type EducationContent = {
  collegeName: string;
  university: string;
  degree: string;
  branch: string;
  cgpa: string;
  semester: string;
  startYear: string;
  endYear: string;
  location: string;
  description: string;
  logoUrl: string | null;
  achievements: string[];
  activities: string[];
};

/** Null when nothing has been entered yet — the section then hides itself. */
export const getEducation = cache(async (): Promise<EducationContent | null> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return null;
      const { data } = await supabase
        .from('education')
        .select('college_name, university, degree, branch, cgpa, semester, start_year, end_year, location, description, logo_url, achievements, activities')
        .eq('is_active', true)
        .limit(1)
        .maybeSingle<EducationRow>();
      if (!data) return null;
      return {
        collegeName: data.college_name ?? '',
        university: data.university ?? '',
        degree: data.degree ?? '',
        branch: data.branch ?? '',
        cgpa: data.cgpa ?? '',
        semester: data.semester ?? '',
        startYear: data.start_year ?? '',
        endYear: data.end_year ?? '',
        location: data.location ?? '',
        description: data.description ?? '',
        logoUrl: data.logo_url && data.logo_url.trim() ? data.logo_url : null,
        achievements: Array.isArray(data.achievements) ? data.achievements : [],
        activities: Array.isArray(data.activities) ? data.activities : [],
      };
    },
    null,
    'education',
  );
});

export type CertificateContent = {
  id: string;
  title: string;
  issuer: string;
  issueDate: string | null;
  category: string;
  credentialId: string;
  verificationUrl: string | null;
  description: string;
  skills: string[];
  image: string;
  /** Grid thumbnail; falls back to the full image when not set separately. */
  thumbnail: string;
  pdfUrl: string | null;
  featured: boolean;
};

const CERTIFICATE_FALLBACK_IMAGE = '/projects/portfolio-website.svg';

export const getCertificates = cache(async (): Promise<CertificateContent[]> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return [];
      const { data } = await supabase
        .from('certificates')
        .select('id, title, issuer, issue_date, category, credential_id, verification_url, description, skills, image_url, thumbnail_url, pdf_url, featured')
        .eq('is_visible', true)
        .order('display_order', { ascending: true });
      return (data ?? []).map((row) => {
        const c = row as CertificateRow;
        const image = presentUrl(c.image_url, CERTIFICATE_FALLBACK_IMAGE);
        return {
          id: c.id,
          title: c.title,
          issuer: c.issuer ?? '',
          issueDate: c.issue_date,
          category: c.category ?? 'Other',
          credentialId: c.credential_id ?? '',
          verificationUrl: c.verification_url && c.verification_url.trim() ? c.verification_url : null,
          description: c.description ?? '',
          skills: Array.isArray(c.skills) ? c.skills : [],
          image,
          thumbnail: presentUrl(c.thumbnail_url, image),
          pdfUrl: c.pdf_url && c.pdf_url.trim() ? c.pdf_url : null,
          featured: c.featured,
        };
      });
    },
    [],
    'certificates',
  );
});

/* ---------------------------------------------------------- site settings */

export type SiteSettingsContent = {
  siteName: string;
  siteTitle: string;
  siteDescription: string;
  keywords: string;
  faviconUrl: string;
  ogImageUrl: string | null;
};

const settingsFallback: SiteSettingsContent = {
  siteName: site.name,
  siteTitle: `${site.name} — ${site.role}`,
  siteDescription: site.description,
  keywords: 'Parth Patel, Full-Stack Developer, Next.js, React, TypeScript, AI, Portfolio',
  faviconUrl: '/favicon.svg',
  ogImageUrl: null,
};

export const getSiteSettings = cache(async (): Promise<SiteSettingsContent> => {
  return safe(
    async () => {
      const supabase = createPublicClient();
      if (!supabase) return settingsFallback;
      const { data } = await supabase
        .from('site_settings')
        .select('site_name, site_title, site_description, keywords, favicon_url, og_image_url')
        .limit(1)
        .maybeSingle<SiteSettingsRow>();
      if (!data) return settingsFallback;
      return {
        siteName: data.site_name ?? settingsFallback.siteName,
        siteTitle: data.site_title ?? settingsFallback.siteTitle,
        siteDescription: data.site_description ?? settingsFallback.siteDescription,
        keywords: data.keywords ?? settingsFallback.keywords,
        faviconUrl: data.favicon_url ?? settingsFallback.faviconUrl,
        ogImageUrl: data.og_image_url,
      };
    },
    settingsFallback,
    'site_settings',
  );
});
