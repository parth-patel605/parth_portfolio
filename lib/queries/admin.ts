import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type {
  AboutRow,
  AboutStatRow,
  CertificateRow,
  EducationRow,
  ContactMessageRow,
  ExperienceRow,
  HeroRow,
  ProjectRow,
  SiteSettingsRow,
  SkillRow,
  SocialLinkRow,
  TestimonialRow,
} from '@/types/database.types';

/**
 * Admin reads — unlike the public queries these do NOT filter by visibility,
 * because the dashboard must show hidden rows too. RLS still applies: only an
 * active admin can see anything beyond the public subset.
 */

export type AdminListResult<T> = { rows: T[]; error: string | null };

/** Only the tables this module is allowed to touch. */
type ListTable = 'skills' | 'projects' | 'experience' | 'testimonials' | 'social_links' | 'about_stats' | 'certificates';
type SingleTable = 'hero' | 'about' | 'site_settings' | 'education';

async function list<T>(
  table: ListTable,
  order: string,
): Promise<AdminListResult<T>> {
  const supabase = await createClient();
  if (!supabase) {
    return { rows: [], error: 'Supabase is not configured. Add your keys to .env.local.' };
  }
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .order(order, { ascending: true });
  if (error) {
    const missing = error.code === '42P01' || error.code === 'PGRST205';
    return {
      rows: [],
      error: missing
        ? 'Tables not found. Run supabase/migrations/001_schema.sql, 002_rls.sql and 003_seed.sql.'
        : error.message,
    };
  }
  return { rows: (data ?? []) as T[], error: null };
}

export const getAdminSkills = () => list<SkillRow>('skills', 'display_order');
export const getAdminProjects = () => list<ProjectRow>('projects', 'display_order');
export const getAdminExperience = () => list<ExperienceRow>('experience', 'display_order');
export const getAdminTestimonials = () => list<TestimonialRow>('testimonials', 'display_order');
export const getAdminSocialLinks = () => list<SocialLinkRow>('social_links', 'display_order');
export const getAdminStats = () => list<AboutStatRow>('about_stats', 'display_order');
export const getAdminCertificates = () => list<CertificateRow>('certificates', 'display_order');

/** Newest first — an inbox reads backwards. */
export async function getAdminMessages(): Promise<AdminListResult<ContactMessageRow>> {
  const supabase = await createClient();
  if (!supabase) {
    return { rows: [], error: 'Supabase is not configured. Add your keys to .env.local.' };
  }
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    return {
      rows: [],
      error:
        error.code === '42P01' || error.code === 'PGRST205'
          ? 'The contact_messages table does not exist yet. Run supabase/RUN_THIS_IN_SUPABASE.sql.'
          : error.message,
    };
  }
  return { rows: (data ?? []) as ContactMessageRow[], error: null };
}

async function single<T>(table: SingleTable): Promise<{ row: T | null; error: string | null }> {
  const supabase = await createClient();
  if (!supabase) {
    return { row: null, error: 'Supabase is not configured. Add your keys to .env.local.' };
  }
  const { data, error } = await supabase.from(table).select('*').limit(1).maybeSingle();
  if (error) {
    const missing = error.code === '42P01' || error.code === 'PGRST205';
    return {
      row: null,
      error: missing
        ? 'Tables not found. Run the SQL in supabase/migrations/.'
        : error.message,
    };
  }
  return { row: (data as T) ?? null, error: null };
}

export const getAdminHero = () => single<HeroRow>('hero');
export const getAdminAbout = () => single<AboutRow>('about');
export const getAdminSiteSettings = () => single<SiteSettingsRow>('site_settings');
export const getAdminEducation = () => single<EducationRow>('education');

/** Counts for the dashboard home. */
export async function getDashboardStats() {
  const supabase = await createClient();
  const empty = {
    projects: 0,
    publishedProjects: 0,
    unreadMessages: 0,
    skills: 0,
    experience: 0,
    testimonials: 0,
    socialLinks: 0,
    error: 'Supabase is not configured.' as string | null,
  };
  if (!supabase) return empty;

  const tables = [
    'projects', 'skills', 'experience', 'testimonials', 'social_links',
  ] as const;
  const results = await Promise.all(
    tables.map((t) =>
      supabase.from(t).select('*', { count: 'exact', head: true }),
    ),
  );

  // Counted separately: only unread matter on the dashboard.
  const [{ count: published }, { count: unread }] = await Promise.all([
    supabase.from('projects').select('*', { count: 'exact', head: true }).eq('is_visible', true),
    supabase.from('contact_messages').select('*', { count: 'exact', head: true }).eq('is_read', false),
  ]);

  const firstError = results.find((r) => r.error)?.error;
  return {
    projects: results[0].count ?? 0,
    publishedProjects: published ?? 0,
    unreadMessages: unread ?? 0,
    skills: results[1].count ?? 0,
    experience: results[2].count ?? 0,
    testimonials: results[3].count ?? 0,
    socialLinks: results[4].count ?? 0,
    error: firstError
      ? firstError.code === '42P01'
        ? 'Tables not found. Run the SQL in supabase/migrations/.'
        : firstError.message
      : null,
  };
}

/** Most recently touched projects, for the dashboard activity panel. */
export async function getRecentProjects(limit = 5) {
  const supabase = await createClient();
  if (!supabase) return [] as ProjectRow[];
  const { data } = await supabase
    .from('projects')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(limit);
  return (data ?? []) as ProjectRow[];
}
