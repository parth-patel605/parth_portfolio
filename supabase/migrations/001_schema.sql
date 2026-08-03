-- ============================================================================
--  Parth Patel portfolio — schema
--  Run this FIRST in the Supabase SQL editor, then 002_rls.sql, then 003_seed.sql
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- utilities
-- Keeps updated_at honest without the app having to remember.
-- search_path is pinned even though this is not SECURITY DEFINER: a trigger
-- inherits the caller's search_path otherwise, which Supabase's linter flags
-- (function_search_path_mutable) and which makes `now()` resolvable from a
-- shadowing schema.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------- hero
-- primary_button_url, availability_text and show_availability were dropped
-- by migration 006: the primary CTA always scrolls to #projects, and no
-- availability badge exists in the current design. Not defined here at all,
-- so a fresh install never creates them in the first place.
create table if not exists public.hero (
  id                    uuid primary key default gen_random_uuid(),
  greeting              text,
  heading_line_1        text,
  heading_line_2        text,
  subtitle              text,
  description           text,
  primary_button_text   text,
  secondary_button_text text,
  secondary_button_url  text,
  is_active             boolean     not null default true,
  updated_at            timestamptz not null default now()
);

-- --------------------------------------------------------------------- about
-- title and the four stat columns were dropped by migration 006: the heading
-- is a fixed two-tone gradient (not prop-driven), and the figures live in the
-- normalised about_stats table instead. `image_url` was dropped then too, and
-- reinstated by migration 011 once the About visual became a real photo card.
create table if not exists public.about (
  id                  uuid primary key default gen_random_uuid(),
  headline_line_1     text,
  headline_line_2     text,
  headline_highlight  text,
  description         text,
  image_url           text,
  is_active           boolean     not null default true,
  updated_at          timestamptz not null default now()
);

-- -------------------------------------------------------------------- skills
-- category, proficiency and description were dropped by migration 006: the
-- public grid is a flat list of name + icon, with no grouping headers,
-- proficiency bar or description ever rendered.
create table if not exists public.skills (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  icon          text,
  display_order integer     not null default 0,
  is_visible    boolean     not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ------------------------------------------------------------------ projects
-- `short_description` is the card blurb; `description` is the long-form copy
-- on /projects/[slug]. `gallery` is an array of Storage URLs shown in that
-- page's screenshot gallery. `status`/`platform`/`version` back the detail
-- page's project-information card.
create table if not exists public.projects (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  slug              text unique not null,
  short_description text,
  description       text,
  image_url         text,
  gallery           jsonb       not null default '[]'::jsonb,
  technologies      jsonb       not null default '[]'::jsonb,
  category          text,
  github_url        text,
  live_url          text,
  status            text,
  platform          text,
  version           text,
  featured          boolean     not null default false,
  display_order     integer     not null default 0,
  is_visible        boolean     not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- A database that ran this file before `description`/`gallery`/`status`/
-- `platform`/`version` existed already has `projects` — CREATE TABLE IF NOT
-- EXISTS above is then a no-op and never adds them. This runs unconditionally
-- so 003_seed.sql can always rely on every column existing, on a fresh
-- install and an upgraded one alike; ADD COLUMN IF NOT EXISTS is a no-op
-- where CREATE TABLE just created them.
alter table public.projects
  add column if not exists description text,
  add column if not exists gallery     jsonb not null default '[]'::jsonb,
  add column if not exists status      text,
  add column if not exists platform    text,
  add column if not exists version     text;

-- ---------------------------------------------------------------- experience
-- location, employment_type, technologies and company_logo were dropped by
-- migration 006: the timeline card only ever shows role, company, period
-- and description.
create table if not exists public.experience (
  id              uuid primary key default gen_random_uuid(),
  company_name    text,
  role            text,
  start_date      date,
  end_date        date,
  is_current      boolean     not null default false,
  description     text,
  display_order   integer     not null default 0,
  is_visible      boolean     not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- -------------------------------------------------------------- testimonials
create table if not exists public.testimonials (
  id            uuid primary key default gen_random_uuid(),
  client_name   text not null,
  client_role   text,
  company_name  text,
  client_image  text,
  testimonial   text not null,
  rating        integer check (rating between 1 and 5),
  -- Sample copy must never be presented as real client feedback.
  is_placeholder boolean    not null default false,
  display_order integer     not null default 0,
  is_visible    boolean     not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- -------------------------------------------------------------- social_links
create table if not exists public.social_links (
  id            uuid primary key default gen_random_uuid(),
  platform      text not null,
  url           text not null,
  icon          text,
  display_order integer     not null default 0,
  is_visible    boolean     not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ------------------------------------------------------------- site_settings
-- logo_url, primary_email, contact_phone and location were dropped by
-- migration 006: the navbar/footer mark is a fixed styled "P" (never an
-- <img>), and Contact reads its details from social_links, not here.
create table if not exists public.site_settings (
  id               uuid primary key default gen_random_uuid(),
  site_name        text,
  site_title       text,
  site_description text,
  keywords         text,
  favicon_url      text,
  og_image_url     text,
  updated_at       timestamptz not null default now()
);

-- ------------------------------------------------------------ admin_profiles
create table if not exists public.admin_profiles (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid unique not null references auth.users (id) on delete cascade,
  full_name  text,
  email      text,
  role       text        not null default 'admin',
  is_active  boolean     not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------------ indexes
create index if not exists projects_visible_order_idx
  on public.projects (is_visible, display_order);
create index if not exists projects_featured_idx
  on public.projects (featured) where featured;
create index if not exists skills_visible_order_idx
  on public.skills (is_visible, display_order);
create index if not exists experience_visible_order_idx
  on public.experience (is_visible, display_order);
create index if not exists testimonials_visible_order_idx
  on public.testimonials (is_visible, display_order);
create index if not exists social_links_visible_order_idx
  on public.social_links (is_visible, display_order);
create index if not exists admin_profiles_user_id_idx
  on public.admin_profiles (user_id);

-- ----------------------------------------------------------------- triggers
do $$
declare t text;
begin
  foreach t in array array[
    'hero','about','skills','projects',
    'experience','testimonials','social_links','site_settings','admin_profiles'
  ]
  loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format(
      'create trigger touch_%1$s before update on public.%1$s
         for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;
