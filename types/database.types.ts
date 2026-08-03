/**
 * Hand-maintained mirror of supabase/migrations/001_schema.sql.
 * Regenerate with:
 *   npx supabase gen types typescript --project-id <id> > types/database.types.ts
 */
export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

export type HeroRow = {
  id: string;
  greeting: string | null;
  heading_line_1: string | null;
  heading_line_2: string | null;
  subtitle: string | null;
  description: string | null;
  primary_button_text: string | null;
  secondary_button_text: string | null;
  secondary_button_url: string | null;
  is_active: boolean;
  updated_at: string;
};

export type AboutRow = {
  id: string;
  /** Heading line 1, then line 2, then the gradient-highlighted phrase. */
  headline_line_1: string | null;
  headline_line_2: string | null;
  headline_highlight: string | null;
  description: string | null;
  /** Photo shown in the About visual card. Null renders the monogram fallback. */
  image_url: string | null;
  is_active: boolean;
  updated_at: string;
};

export type SkillRow = {
  id: string;
  name: string;
  icon: string | null;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type ProjectRow = {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  image_url: string | null;
  gallery: string[];
  technologies: string[];
  category: string | null;
  github_url: string | null;
  live_url: string | null;
  status: string | null;
  platform: string | null;
  version: string | null;
  featured: boolean;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type ExperienceRow = {
  id: string;
  company_name: string | null;
  role: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type TestimonialRow = {
  id: string;
  client_name: string;
  client_role: string | null;
  company_name: string | null;
  client_image: string | null;
  testimonial: string;
  rating: number | null;
  is_placeholder: boolean;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type SocialLinkRow = {
  id: string;
  platform: string;
  url: string;
  icon: string | null;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type SiteSettingsRow = {
  id: string;
  site_name: string | null;
  site_title: string | null;
  site_description: string | null;
  keywords: string | null;
  favicon_url: string | null;
  og_image_url: string | null;
  updated_at: string;
};

/** Mirrors the check constraint in migration 009. */
export type EmailStatus = 'pending' | 'delivered' | 'failed';

export type ContactMessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  is_read: boolean;
  ip_hash: string | null;
  /** SMTP delivery state of the owner notification for this message. */
  email_status: EmailStatus;
  /** Redacted SMTP response, present only when email_status is 'failed'. */
  email_error: string | null;
  created_at: string;
  updated_at: string;
};

export type AboutStatRow = {
  id: string;
  value: string;
  label: string;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type EducationRow = {
  id: string;
  college_name: string | null;
  university: string | null;
  degree: string | null;
  branch: string | null;
  /** Text, not numeric: "8.5", "8.5/10" and "First Class" are all valid. */
  cgpa: string | null;
  semester: string | null;
  start_year: string | null;
  end_year: string | null;
  location: string | null;
  description: string | null;
  logo_url: string | null;
  achievements: string[];
  activities: string[];
  is_active: boolean;
  updated_at: string;
};

export type CertificateRow = {
  id: string;
  title: string;
  issuer: string | null;
  issue_date: string | null;
  category: string | null;
  credential_id: string | null;
  verification_url: string | null;
  description: string | null;
  skills: string[];
  image_url: string | null;
  /** Optional; the grid falls back to image_url. */
  thumbnail_url: string | null;
  pdf_url: string | null;
  featured: boolean;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type AdminProfileRow = {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type TableDef<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      hero: TableDef<HeroRow>;
      about: TableDef<AboutRow>;
      skills: TableDef<SkillRow>;
      projects: TableDef<ProjectRow>;
      experience: TableDef<ExperienceRow>;
      testimonials: TableDef<TestimonialRow>;
      social_links: TableDef<SocialLinkRow>;
      site_settings: TableDef<SiteSettingsRow>;
      admin_profiles: TableDef<AdminProfileRow>;
      contact_messages: TableDef<ContactMessageRow>;
      about_stats: TableDef<AboutStatRow>;
      education: TableDef<EducationRow>;
      certificates: TableDef<CertificateRow>;
    };
    Views: Record<never, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      admin_exists: { Args: Record<string, never>; Returns: boolean };
      bootstrap_first_admin: {
        Args: { full_name?: string | null };
        Returns: AdminProfileRow;
      };
      record_email_status: {
        Args: { message_id: string; status: EmailStatus; error_text?: string | null };
        Returns: void;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

/**
 * Every bucket actually wired to an upload control. `profile-images` and
 * `experience-logos` were dropped by migration 007 — each backed an admin
 * field for content the public site never rendered. `project-gallery` was
 * dropped too, then reintroduced by migration 009 for the Project Details
 * page's screenshot gallery. `certificates` was added by migration 010.
 */
export const STORAGE_BUCKETS = [
  'project-images',
  'project-gallery',
  'skill-icons',
  'testimonial-images',
  'resume',
  'site-assets',
  'certificates',
] as const;

export type StorageBucket = (typeof STORAGE_BUCKETS)[number];
