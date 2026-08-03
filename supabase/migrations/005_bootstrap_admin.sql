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
