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
