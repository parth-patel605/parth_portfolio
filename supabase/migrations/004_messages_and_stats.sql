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
