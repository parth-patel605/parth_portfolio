-- ############################################################################
--  PARTH PATEL PORTFOLIO — COMPLETE DATABASE SETUP
--  Run instead:   npm run db:setup
-- ############################################################################


-- ===========================================================================
-- SOURCE: migrations/001_schema.sql
-- ===========================================================================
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

-- ===========================================================================
-- SOURCE: migrations/002_rls.sql
-- ===========================================================================
-- ============================================================================
--  Row Level Security + Storage
--  Run AFTER 001_schema.sql
--
--  Model:
--    anon / public  → SELECT only, and only rows flagged visible/active
--    admin          → full CRUD, proven by a row in admin_profiles
--
--  Security is enforced here, at the database. Route guards in the app are
--  convenience only — a leaked anon key still cannot write anything.
-- ============================================================================

-- ---------------------------------------------------------------- is_admin()
-- SECURITY DEFINER is required: this function is called *from* the policy on
-- admin_profiles, so without it the lookup would re-enter that same policy and
-- recurse forever. The fixed search_path stops the definer rights being abused
-- via a shadowed table name.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.admin_profiles a
    where a.user_id = auth.uid()
      and a.is_active
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ------------------------------------------------------------- enable RLS
alter table public.hero           enable row level security;
alter table public.about          enable row level security;
alter table public.skills         enable row level security;
alter table public.projects       enable row level security;
alter table public.experience     enable row level security;
alter table public.testimonials   enable row level security;
alter table public.social_links   enable row level security;
alter table public.site_settings  enable row level security;
alter table public.admin_profiles enable row level security;

-- Idempotent re-run.
do $$
declare r record;
begin
  for r in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('hero','about','skills','projects',
                        'experience','testimonials','social_links',
                        'site_settings','admin_profiles')
  loop
    execute format('drop policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
end $$;

-- ------------------------------------------------- singleton content tables
-- Public reads the active row; admins do everything.
create policy "public reads active hero"     on public.hero
  for select to anon, authenticated using (is_active);
create policy "admin writes hero"            on public.hero
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public reads active about"    on public.about
  for select to anon, authenticated using (is_active);
create policy "admin writes about"           on public.about
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public reads site settings"   on public.site_settings
  for select to anon, authenticated using (true);
create policy "admin writes site settings"   on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------- visibility-gated lists
create policy "public reads visible skills"       on public.skills
  for select to anon, authenticated using (is_visible);
create policy "admin writes skills"               on public.skills
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public reads visible projects"     on public.projects
  for select to anon, authenticated using (is_visible);
create policy "admin writes projects"             on public.projects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public reads visible experience"   on public.experience
  for select to anon, authenticated using (is_visible);
create policy "admin writes experience"           on public.experience
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public reads visible testimonials" on public.testimonials
  for select to anon, authenticated using (is_visible);
create policy "admin writes testimonials"         on public.testimonials
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public reads visible socials"      on public.social_links
  for select to anon, authenticated using (is_visible);
create policy "admin writes socials"              on public.social_links
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------ admin_profiles
-- Never readable by anon: it maps real identities to auth users.
create policy "admin reads own row"  on public.admin_profiles
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "admin writes admins"  on public.admin_profiles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ==========================================================================
--  Storage
-- ==========================================================================
-- profile-images and experience-logos are deliberately absent: each backed an
-- admin upload field for content the public site never rendered (see the 006
-- migration comments). Not created here, so a fresh install never has them.
-- Older installs may still have these 2 empty buckets from before that
-- cleanup — see supabase/STORAGE_CLEANUP.md for how to remove them (requires
-- a service_role key this project never holds).
--
-- project-gallery holds the screenshots shown on /projects/[slug] — distinct
-- from project-images, which holds only each project's card thumbnail.
insert into storage.buckets (id, name, public)
values
  ('project-images',     'project-images',     true),
  ('project-gallery',    'project-gallery',    true),
  ('skill-icons',        'skill-icons',        true),
  ('testimonial-images', 'testimonial-images', true),
  ('resume',             'resume',             true),
  ('site-assets',        'site-assets',        true),
  ('certificates',       'certificates',       true)
on conflict (id) do update set public = excluded.public;

do $$
declare r record;
begin
  for r in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname like 'portfolio %'
  loop
    execute format('drop policy %I on storage.objects', r.policyname);
  end loop;
end $$;

-- Buckets are public-read so <img> and next/image can fetch without a token.
create policy "portfolio public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('project-images','project-gallery','skill-icons','testimonial-images','resume','site-assets','certificates'));

-- Writes are admin-only, enforced by the same is_admin() check as the tables.
create policy "portfolio admin insert" on storage.objects
  for insert to authenticated
  with check (
    public.is_admin()
    and bucket_id in ('project-images','project-gallery','skill-icons','testimonial-images','resume','site-assets','certificates')
  );

create policy "portfolio admin update" on storage.objects
  for update to authenticated
  using (
    public.is_admin()
    and bucket_id in ('project-images','project-gallery','skill-icons','testimonial-images','resume','site-assets','certificates')
  );

create policy "portfolio admin delete" on storage.objects
  for delete to authenticated
  using (
    public.is_admin()
    and bucket_id in ('project-images','project-gallery','skill-icons','testimonial-images','resume','site-assets','certificates')
  );

-- ===========================================================================
-- SOURCE: migrations/003_seed.sql
-- ===========================================================================
-- ============================================================================
--  Seed — migrated verbatim from the existing hardcoded portfolio content
--  (data/site.ts, projects.ts, skills.ts, experience.ts, testimonials.ts).
--  Nothing here is invented. Run AFTER 002_rls.sql.
--
--  Safe to re-run: every statement is idempotent.
-- ============================================================================

-- --------------------------------------------------------------------- hero
-- No primary_button_url / availability_text / show_availability: those
-- columns no longer exist (see 001_schema.sql / 006).
insert into public.hero (
  greeting, heading_line_1, heading_line_2, subtitle, description,
  primary_button_text, secondary_button_text, secondary_button_url
)
select
  'Hello, I''m', 'Parth', 'Patel', 'Full-Stack Developer & AI Enthusiast',
  'I build exceptional digital experiences that are fast, scalable, intelligent, and powered by modern technologies.',
  'View My Work', 'Download CV', '/parth-patel-cv.pdf'
where not exists (select 1 from public.hero);

-- -------------------------------------------------------------------- about
-- Only `description` exists — the heading is a fixed gradient treatment, and
-- the stat figures live in about_stats (below), not here.
insert into public.about (description)
select
  'I''m a Computer Science student and full-stack developer who loves turning ideas into reality. I specialize in building modern web applications, desktop solutions and AI-powered tools.'
where not exists (select 1 from public.about);

-- ------------------------------------------------------------- site_settings
-- No primary_email / contact_phone / location: Contact reads those from
-- social_links, not site_settings (see 001_schema.sql / 006).
insert into public.site_settings (
  site_name, site_title, site_description, keywords, favicon_url
)
select
  'Parth Patel',
  'Parth Patel — Full-Stack Developer & AI Enthusiast',
  'I build exceptional digital experiences that are fast, scalable, intelligent, and powered by modern technologies.',
  'Parth Patel, Full-Stack Developer, Next.js, React, TypeScript, AI, Portfolio',
  '/favicon.svg'
where not exists (select 1 from public.site_settings);

-- ------------------------------------------------------------- social_links
insert into public.social_links (platform, url, icon, display_order)
select v.platform, v.url, v.icon, v.display_order
from (values
  ('GitHub',   'https://github.com/',         'github',   1),
  ('LinkedIn', 'https://www.linkedin.com/',   'linkedin', 2),
  ('Twitter',  'https://x.com/',              'twitter',  3),
  ('Email',    'mailto:parthpatel.dev@gmail.com', 'mail', 4)
) as v(platform, url, icon, display_order)
where not exists (select 1 from public.social_links);

-- ----------------------------------------------------------------- projects
-- `gallery` starts empty — there are no real screenshots to seed; upload them
-- from Project Edit and they show up on /projects/[slug] immediately.
insert into public.projects (
  title, slug, short_description, description, image_url,
  technologies, category, github_url, live_url, status, platform, version,
  featured, display_order
)
select
  v.title, v.slug, v.descr, v.descr, v.image,
  v.tech::jsonb, v.category, 'https://github.com/', 'https://example.com/',
  v.status, v.platform, v.version, v.featured, v.display_order
from (values
  ('WireGen AI', 'wiregen-ai',
   'AI-powered desktop application that generates ESP32/ESP8266 code from simple instructions.',
   '/projects/wiregen-ai.svg', '["Electron","React","TypeScript"]', 'Desktop Apps',
   'Completed', 'Windows, macOS, Linux', '1.0.0', true, 1),
  ('EcoTouch ERP', 'ecotouch-erp',
   'Complete ERP solution for business management with beautiful desktop interface.',
   '/projects/ecotouch-erp.svg', '["Python","PyQt6","SQLite"]', 'Desktop Apps',
   'Completed', 'Windows, macOS, Linux', '1.0.0', true, 2),
  ('Camera Studio', 'camera-studio',
   'AI-powered camera application with background removal and photo enhancement.',
   '/projects/camera-studio.svg', '["Next.js","Tailwind","AI/ML"]', 'AI/ML',
   'Completed', 'Web Browser', '1.0.0', true, 3),
  ('Portfolio Website', 'portfolio-website',
   'My personal portfolio website built with Next.js and Tailwind CSS.',
   '/projects/portfolio-website.svg', '["Next.js","Tailwind","TypeScript"]', 'Web Apps',
   'Completed', 'Web Browser', '1.0.0', false, 4)
) as v(title, slug, descr, image, tech, category, status, platform, version, featured, display_order)
where not exists (select 1 from public.projects);

-- ------------------------------------------------------------------- skills
-- No category / proficiency: the public grid is a flat list of name + icon,
-- with no grouping headers or proficiency bar ever rendered (see 006).
-- `icon` is seeded to the skill's own name, which is what TechIcon looks up
-- to find its bundled logo.
insert into public.skills (name, icon, display_order)
select v.name, v.name, v.display_order
from (values
  ('Next.js',1),('React',2),('TypeScript',3),('Tailwind CSS',4),('JavaScript',5),
  ('HTML5',6),('CSS3',7),('Node.js',8),('Python',9),('Express.js',10),
  ('REST APIs',11),('GraphQL',12),('Socket.io',13),('MongoDB',14),('PostgreSQL',15),
  ('Firebase',16),('Supabase',17),('AWS',18),('Docker',19),('Git',20),
  ('GitHub',21),('VS Code',22),('Figma',23),('Postman',24),('Linux',25)
) as v(name, display_order)
where not exists (select 1 from public.skills);

-- --------------------------------------------------------------- experience
-- The source data has only a period string ("2024 – Present"), so start_date
-- is set to 1 Jan of that year and end_date left null where ongoing.
insert into public.experience (
  role, company_name, description, start_date, end_date, is_current, display_order
)
select v.role, v.company, v.descr, v.start_date::date, v.end_date::date,
       v.is_current, v.display_order
from (values
  ('Full-Stack Developer (Freelance)', 'Freelance',
   'Working on multiple projects including web applications, desktop tools and AI-powered solutions for clients worldwide.',
   '2024-01-01', null, true, 1),
  ('Web Developer Intern', 'Startup',
   'Worked at a startup where I built responsive websites and learned modern development practices.',
   '2023-01-01', '2024-01-01', false, 2),
  ('AI/ML Enthusiast', 'Self-directed',
   'Explored machine learning, computer vision and built AI-powered applications and tools.',
   '2023-01-01', '2023-12-31', false, 3),
  ('Learning & Building', 'Self-directed',
   'Started my journey in programming and built various projects to sharpen my skills.',
   '2021-01-01', '2022-12-31', false, 4)
) as v(role, company, descr, start_date, end_date, is_current, display_order)
where not exists (select 1 from public.experience);

-- -------------------------------------------------------------- testimonials
-- ⚠️ These are the SAMPLE quotes already in the codebase, carried over with
-- is_placeholder = true so the UI keeps labelling them as sample content.
-- Set is_placeholder = false only once you have permission to publish a real
-- quote — the public site renders a "Sample" badge while it is true.
insert into public.testimonials (
  client_name, client_role, company_name, client_image,
  testimonial, rating, is_placeholder, display_order
)
select v.name, v.role, v.company, v.image, v.quote, v.rating, true, v.display_order
from (values
  ('Kishan Shah','Founder','TechStart','/avatars/avatar-1.svg',
   'Parth is an exceptional developer who delivers high-quality work on time. His problem-solving skills and attention to detail are outstanding.',5,1),
  ('Priya Patel','CEO','Business Solutions','/avatars/avatar-2.svg',
   'Working with Parth was a great experience. He understood requirements perfectly and built a fantastic solution for our business.',5,2),
  ('Meet Joshi','CTO','InnovateHub','/avatars/avatar-3.svg',
   'Parth''s technical skills are impressive. He is dedicated, hardworking and always ready to learn new technologies.',5,3)
) as v(name, role, company, image, quote, rating, display_order)
where not exists (select 1 from public.testimonials);

-- ===========================================================================
-- SOURCE: migrations/004_messages_and_stats.sql
-- ===========================================================================
-- ============================================================================
--  contact_messages + about_stats
--  Run AFTER 003_seed.sql
-- ============================================================================

-- ------------------------------------------------------------ contact_messages
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  subject    text,
  message    text not null,
  is_read    boolean     not null default false,
  ip_hash    text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_messages_unread_idx
  on public.contact_messages (is_read, created_at desc);

-- ---------------------------------------------------------------- about_stats
-- Normalised so the four figures are editable rows, not hardcoded columns.
-- No `icon`: dropped by migration 007 — the About strip renders value/label
-- as plain text only, with no icon slot in the markup.
create table if not exists public.about_stats (
  id            uuid primary key default gen_random_uuid(),
  value         text not null,
  label         text not null,
  display_order integer     not null default 0,
  is_visible    boolean     not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists about_stats_visible_order_idx
  on public.about_stats (is_visible, display_order);

-- ------------------------------------------------------------------ triggers
do $$
declare t text;
begin
  foreach t in array array['contact_messages','about_stats']
  loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format(
      'create trigger touch_%1$s before update on public.%1$s
         for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ----------------------------------------------------------------- RLS
alter table public.contact_messages enable row level security;
alter table public.about_stats      enable row level security;

do $$
declare r record;
begin
  for r in
    select tablename, policyname from pg_policies
    where schemaname = 'public'
      and tablename in ('contact_messages','about_stats')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- Anyone may SEND a message. Nobody but an admin may read them back — that is
-- the whole point: the inbox is private, the letterbox is public.
create policy "anyone can submit a message" on public.contact_messages
  for insert to anon, authenticated with check (true);
create policy "admin reads messages" on public.contact_messages
  for select to authenticated using (public.is_admin());
create policy "admin updates messages" on public.contact_messages
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin deletes messages" on public.contact_messages
  for delete to authenticated using (public.is_admin());

create policy "public reads visible stats" on public.about_stats
  for select to anon, authenticated using (is_visible);
create policy "admin writes stats" on public.about_stats
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------------- seed
-- Carried over from the figures the site already renders. These are the
-- existing values, not new claims.
insert into public.about_stats (value, label, display_order)
select v.value, v.label, v.display_order
from (values
  ('10+',  'Projects Completed', 1),
  ('5+',   'Happy Clients',      2),
  ('3+',   'Years Experience',   3),
  ('100%', 'Client Satisfaction',4)
) as v(value, label, display_order)
where not exists (select 1 from public.about_stats);

-- ===========================================================================
-- SOURCE: migrations/005_bootstrap_admin.sql
-- ===========================================================================
-- ============================================================================
--  First-admin bootstrap
--
--  Lets /admin/setup promote exactly one account to admin using only the
--  publishable key. Without this the app would be stuck: inserting into
--  admin_profiles requires is_admin(), and is_admin() requires a row in
--  admin_profiles. This function breaks that cycle exactly once.
-- ============================================================================

create or replace function public.admin_exists()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.admin_profiles where is_active);
$$;

revoke all on function public.admin_exists() from public;
grant execute on function public.admin_exists() to anon, authenticated;

/*
  Promotes the CALLER to admin, and only when no active admin exists yet.

  Security properties:
    * auth.uid() is taken from the verified JWT — a caller cannot promote
      anyone but themselves, and an anonymous caller is rejected outright.
    * The `admin_exists()` guard makes this single-use. Once any active admin
      exists it raises, so the endpoint is closed forever after first use.
    * SECURITY DEFINER is required to write past the admin_profiles policy;
      search_path is pinned so the definer rights cannot be redirected.
*/
create or replace function public.bootstrap_first_admin(full_name text default null)
returns public.admin_profiles
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller uuid := auth.uid();
  caller_email text;
  created public.admin_profiles;
begin
  if caller is null then
    raise exception 'Not authenticated' using errcode = '28000';
  end if;

  -- Serialises concurrent bootstraps. Without it the admin_exists() check and
  -- the insert below are not atomic: two simultaneous callers could both
  -- observe "no admin yet" and both get promoted. The lock is held only for
  -- this transaction, and this function runs at most once in the app's life.
  lock table public.admin_profiles in exclusive mode;

  if public.admin_exists() then
    raise exception 'An admin already exists; setup is closed'
      using errcode = '42501';
  end if;

  select email into caller_email from auth.users where id = caller;

  insert into public.admin_profiles (user_id, full_name, email, role, is_active)
  values (caller, coalesce(full_name, caller_email), caller_email, 'admin', true)
  on conflict (user_id) do update
    set is_active = true, role = 'admin'
  returning * into created;

  return created;
end;
$$;

revoke all on function public.bootstrap_first_admin(text) from public;
-- Only a signed-in user may call it, and only while no admin exists.
grant execute on function public.bootstrap_first_admin(text) to authenticated;

-- ===========================================================================
-- SOURCE: migrations/006_audit_cleanup.sql
-- ===========================================================================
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

-- ===========================================================================
-- SOURCE: migrations/007_drop_unused_profiles.sql
-- ===========================================================================
-- ============================================================================
--  Drop the unused `profiles` table
--
--  Every column here (full_name, first_name, last_name, profile_image,
--  professional_title, short_bio, long_bio, location, email, phone,
--  resume_url) duplicated content that now genuinely lives elsewhere and is
--  actually rendered:
--
--    name / role              -> hero.heading_line_1/2, hero.subtitle
--    bio                      -> about.description
--    email / socials          -> social_links
--    resume                   -> hero.secondary_button_url (the "Download CV" button)
--    profile_image            -> nothing. The public Hero/About never render
--                                a personal photo, so this field had no
--                                frontend element at all.
--
--  The admin page that edited this table (/admin/profile) was already
--  removed, along with every query, mutation, schema and type that touched
--  it. This migration removes the table itself so the database matches:
--  no admin control may exist for a table with zero live consumers, and no
--  table may exist with zero live consumers.
--
--  Plain `public` schema table — unlike storage.buckets/storage.objects,
--  nothing blocks a normal DROP TABLE here. Dependent policies and the
--  touch_updated_at trigger are removed automatically by CASCADE.
-- ============================================================================

drop table if exists public.profiles cascade;

-- ===========================================================================
-- SOURCE: migrations/008_audit_cleanup_2.sql
-- ===========================================================================
-- ============================================================================
--  CMS audit cleanup, round 2 — same rule as 006: no column may exist with
--  no admin field and no frontend consumer.
--
--    about_stats.icon          — had a full 7-option admin Select field, but
--                                 the About strip renders value/label as
--                                 plain text only; there is no icon slot in
--                                 the markup at all.
--
--  projects.description and projects.gallery were dropped here too in the
--  original version of this migration, for the same reason. Migration 009
--  re-adds both: a dedicated Project Details page (/projects/[slug]) now
--  renders the full description and a real screenshot gallery, so they have
--  a genuine admin field and a genuine frontend consumer again.
-- ============================================================================

alter table public.about_stats
  drop column if exists icon;

-- ===========================================================================
-- SOURCE: migrations/009_email_delivery_status.sql
-- ===========================================================================
-- ============================================================================
--  SMTP delivery status for contact messages
--
--  The only schema change the email feature needs. The admin inbox shows a
--  per-message delivery state, and a failed send has to stay visible after
--  the request that produced it is long gone — neither is possible without
--  persisting it, so these two columns are genuinely required rather than
--  convenient.
--
--    email_status    'pending'   — row saved, notification not sent yet
--                    'delivered' — SMTP accepted the notification
--                    'failed'    — SMTP rejected it or was unreachable
--    email_error     the SMTP response / error text for a failed send, so a
--                    misconfiguration is diagnosable from the dashboard. Only
--                    ever written from server code, and never contains
--                    credentials (see lib/email/transport.ts redaction).
--
--  Defaults to 'pending' so rows written before this migration — and any row
--  whose send never completes — read as pending rather than silently looking
--  delivered.
-- ============================================================================

alter table public.contact_messages
  add column if not exists email_status text not null default 'pending',
  add column if not exists email_error  text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'contact_messages_email_status_check'
  ) then
    alter table public.contact_messages
      add constraint contact_messages_email_status_check
      check (email_status in ('pending', 'delivered', 'failed'));
  end if;
end $$;

-- The inbox filters on this, and a partial index keeps the common
-- "show me what failed" lookup cheap without indexing every delivered row.
create index if not exists contact_messages_email_status_idx
  on public.contact_messages (email_status)
  where email_status <> 'delivered';

-- ---------------------------------------------------------------------------
--  record_email_status()
--
--  A visitor submitting the form is anon. Anon may INSERT a message but has
--  no UPDATE policy — correctly, since it must never edit an inbox — yet the
--  send happens after the insert and its outcome has to be written back.
--  This function is the only way anon can touch that column, and it is
--  deliberately narrow:
--
--    * writes email_status/email_error and nothing else
--    * one-way: only a row still 'pending' can transition, so a delivered or
--      failed result cannot be overwritten or replayed
--    * expires after 10 minutes, so an id leaked later is useless
--    * rejects any status outside the two terminal values
--
--  Worst case for a caller who somehow guesses a fresh row's uuid is marking
--  one message failed instead of delivered. No message content is readable
--  or writable through it.
-- ---------------------------------------------------------------------------
create or replace function public.record_email_status(
  message_id uuid,
  status     text,
  error_text text default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if status not in ('delivered', 'failed') then
    raise exception 'Invalid email status: %', status using errcode = '22023';
  end if;

  update public.contact_messages
     set email_status = status,
         -- Cap it: an SMTP server can return a very long response, and this
         -- is only ever read as a diagnostic hint in the dashboard.
         email_error  = left(error_text, 500)
   where id = message_id
     and email_status = 'pending'
     and created_at > now() - interval '10 minutes';
end;
$$;

revoke all on function public.record_email_status(uuid, text, text) from public;
grant execute on function public.record_email_status(uuid, text, text) to anon, authenticated;

-- ===========================================================================
-- SOURCE: migrations/010_education_certificates.sql
-- ===========================================================================
-- ============================================================================
--  Education & Certifications
--
--  Two shapes, matching how the section renders:
--    education    — a single row (one degree in progress), so it follows the
--                   hero/about singleton pattern rather than being a list.
--    certificates — a list with ordering, visibility and a featured flag,
--                   following the projects/skills pattern.
--
--  Every column below is rendered by the public section or edited in the
--  admin CMS. Nothing is speculative.
-- ============================================================================

-- ------------------------------------------------------------------ education
create table if not exists public.education (
  id            uuid primary key default gen_random_uuid(),
  college_name  text,
  university    text,
  degree        text,
  branch        text,
  cgpa          text,          -- text, not numeric: "8.5", "8.5/10" and "First Class" are all real answers
  semester      text,
  start_year    text,
  end_year      text,          -- may read "Present"
  location      text,
  description   text,
  logo_url      text,
  achievements  jsonb       not null default '[]'::jsonb,
  activities    jsonb       not null default '[]'::jsonb,
  is_active     boolean     not null default true,
  updated_at    timestamptz not null default now()
);

-- --------------------------------------------------------------- certificates
create table if not exists public.certificates (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  issuer           text,
  issue_date       date,
  category         text,
  credential_id    text,
  verification_url text,
  description      text,
  skills           jsonb       not null default '[]'::jsonb,
  image_url        text,         -- full-resolution certificate
  thumbnail_url    text,         -- optional; the grid falls back to image_url
  pdf_url          text,         -- optional downloadable original
  featured         boolean     not null default false,
  display_order    integer     not null default 0,
  is_visible       boolean     not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- The grid reads visible rows in display order; the filter narrows by
-- category. Both are covered without indexing hidden rows.
create index if not exists certificates_visible_order_idx
  on public.certificates (is_visible, display_order);
create index if not exists certificates_category_idx
  on public.certificates (category)
  where is_visible;

-- ------------------------------------------------------------------ triggers
do $$
declare t text;
begin
  foreach t in array array['education','certificates']
  loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format(
      'create trigger touch_%1$s before update on public.%1$s
         for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ----------------------------------------------------------------------- RLS
alter table public.education    enable row level security;
alter table public.certificates enable row level security;

do $$
declare r record;
begin
  for r in
    select tablename, policyname from pg_policies
    where schemaname = 'public' and tablename in ('education','certificates')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

create policy "public reads active education" on public.education
  for select to anon, authenticated using (is_active);
create policy "admin writes education" on public.education
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public reads visible certificates" on public.certificates
  for select to anon, authenticated using (is_visible);
create policy "admin writes certificates" on public.certificates
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ------------------------------------------------------------------ storage
-- Separate bucket so certificate scans are not mixed in with project art in
-- the Media manager.
insert into storage.buckets (id, name, public)
values ('certificates', 'certificates', true)
on conflict (id) do update set public = excluded.public;

-- 002_rls.sql owns the storage policies and already lists this bucket; it is
-- re-applied here so this migration is self-sufficient when run alone.
do $$
declare r record;
begin
  for r in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname like 'portfolio %'
  loop
    execute format('drop policy %I on storage.objects', r.policyname);
  end loop;
end $$;

create policy "portfolio public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('project-images','project-gallery','skill-icons','testimonial-images','resume','site-assets','certificates'));

create policy "portfolio admin insert" on storage.objects
  for insert to authenticated
  with check (
    public.is_admin()
    and bucket_id in ('project-images','project-gallery','skill-icons','testimonial-images','resume','site-assets','certificates')
  );

create policy "portfolio admin update" on storage.objects
  for update to authenticated
  using (
    public.is_admin()
    and bucket_id in ('project-images','project-gallery','skill-icons','testimonial-images','resume','site-assets','certificates')
  );

create policy "portfolio admin delete" on storage.objects
  for delete to authenticated
  using (
    public.is_admin()
    and bucket_id in ('project-images','project-gallery','skill-icons','testimonial-images','resume','site-assets','certificates')
  );

-- --------------------------------------------------------------------- seed
-- One empty-ish education row so the admin form has something to edit rather
-- than opening on a dead end. Real values are entered from the dashboard.
insert into public.education (college_name, university, degree, branch, start_year, end_year, location)
select 'Silver Oak University', 'Silver Oak University', 'B.Tech in Computer Science',
       'Computer Science & Engineering', '2023', '2027', 'Gujarat, India'
where not exists (select 1 from public.education);

-- ===========================================================================
-- SOURCE: migrations/011_about_image.sql
-- ===========================================================================
-- ============================================================================
--  Reinstate about.image_url
--
--  Migration 006 dropped this column, correctly at the time: the About
--  section rendered a decorative "</>" tile and nothing read the value, so an
--  admin upload control for it would have been a field with no visible
--  effect.
--
--  That is no longer true. The About visual is now a real photo card fed
--  from the dashboard, so the column has a rendering consumer and an admin
--  field again. Nullable with no default: when it is empty the card falls
--  back to the monogram treatment rather than a broken image.
-- ============================================================================

alter table public.about
  add column if not exists image_url text;

-- ===========================================================================
-- SOURCE: migrations/012_about_headline.sql
-- ===========================================================================
-- ============================================================================
--  About headline from the CMS
--
--  The section heading was three hardcoded strings in about.tsx:
--
--      Turning Ideas
--      Into <gradient>Powerful Digital Solutions</gradient>
--
--  Split into three columns rather than one, because the third is styled
--  differently (the two-tone gradient treatment) and a single string could
--  not express where that highlight begins without embedding markup in the
--  content — which would put HTML in the database and force the renderer to
--  trust it.
--
--  Seeded with the exact wording that was hardcoded, so applying this
--  migration changes nothing visually until the values are edited.
-- ============================================================================

alter table public.about
  add column if not exists headline_line_1   text,
  add column if not exists headline_line_2   text,
  add column if not exists headline_highlight text;

update public.about
   set headline_line_1   = coalesce(headline_line_1, 'Turning Ideas'),
       headline_line_2   = coalesce(headline_line_2, 'Into'),
       headline_highlight = coalesce(headline_highlight, 'Powerful Digital Solutions');
