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
