-- ============================================================================
--  CMS audit cleanup — drop columns the public portfolio never reads
--
--  Every column below was checked against the ACTUAL rendered output of each
--  public component (not assumptions) and confirmed unused:
--
--    hero.primary_button_url   — the primary CTA always scrolls to #projects
--    hero.availability_text,
--    hero.show_availability    — no availability badge exists in this design
--
--    about.title               — the heading is a fixed two-tone gradient
--                                 treatment, not prop-driven
--    about.image_url           — was dropped here (About had only a decorative
--                                 panel), then REINSTATED by migration 011
--                                 when that panel became a real photo card.
--                                 No longer dropped below, so a fresh install
--                                 does not create-then-drop-then-re-add it.
--    about.years_experience,
--    about.projects_completed,
--    about.clients_count,
--    about.client_satisfaction — superseded by the normalised about_stats
--                                 table (see 004_messages_and_stats.sql)
--
--    skills.category           — the public grid is flat, no grouping headers
--    skills.proficiency        — no proficiency bar is rendered
--    skills.description        — never displayed
--
--    experience.location,
--    experience.employment_type,
--    experience.technologies,
--    experience.company_logo   — the timeline card shows only role, company,
--                                 period and description
--
--    site_settings.primary_email,
--    site_settings.contact_phone,
--    site_settings.location    — Contact reads these from social_links, not
--                                 from site_settings
--    site_settings.logo_url    — the navbar/footer mark is a fixed styled
--                                 "P", never an <img>
--
--  projects.description and projects.gallery were also unused by this design
--  but are dropped separately, by migration 008.
--
--  Idempotent — DROP COLUMN IF EXISTS is safe to run more than once, and this
--  cannot break RLS: no policy in 002_rls.sql references any column here,
--  every policy is written against is_visible/is_active/user_id only.
-- ============================================================================

alter table public.hero
  drop column if exists primary_button_url,
  drop column if exists availability_text,
  drop column if exists show_availability;

alter table public.about
  drop column if exists title,
  drop column if exists years_experience,
  drop column if exists projects_completed,
  drop column if exists clients_count,
  drop column if exists client_satisfaction;

alter table public.skills
  drop column if exists category,
  drop column if exists proficiency,
  drop column if exists description;

alter table public.experience
  drop column if exists location,
  drop column if exists employment_type,
  drop column if exists technologies,
  drop column if exists company_logo;

alter table public.site_settings
  drop column if exists primary_email,
  drop column if exists contact_phone,
  drop column if exists location,
  drop column if exists logo_url;
