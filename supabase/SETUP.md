# Supabase setup

Automated. You do **not** open the SQL editor, create tables, or make buckets by hand.

---

## One-time: give the setup script schema access

The publishable key in `.env.local` **cannot create tables** — PostgREST exposes
no DDL, by design. Add **one** of these lines to `.env.local`:

```bash
# Personal access token — https://supabase.com/dashboard/account/tokens
SUPABASE_ACCESS_TOKEN=sbp_...

# ...or the database password — Project Settings -> Database
SUPABASE_DB_PASSWORD=...
```

`.env.local` is gitignored, these are never prefixed `NEXT_PUBLIC_`, and they are
read only by `scripts/setup-supabase.mjs` in Node — never by app code, never in
the browser bundle. The script masks them in all output.

## Then run

```bash
npm run db:setup
```

That applies all eight migrations, creates the six storage buckets, and verifies
the result — tables, RLS, and the bootstrap function.

## Create your admin account

Open **`/admin/setup`**, enter name, email and password.

It is self-locking: `bootstrap_first_admin()` is a `SECURITY DEFINER` function
that promotes only `auth.uid()`, and only while no active admin exists. Postgres
enforces that, so the page closes permanently after the first success — it is not
an open endpoint.

If your project requires email confirmation (the default), confirm from the email
Supabase sends, then reload `/admin/setup` to finish.

## Verify

```bash
npm run db:verify
```

---

## What gets created

**11 tables** — hero, about, about_stats, skills, projects, experience,
testimonials, social_links, site_settings, contact_messages, admin_profiles.
(A `profiles` table existed early on for personal-bio content; every field it
held either had no frontend element — like a profile photo the public site
never renders — or was superseded by `hero`/`about`/`social_links`, so
migration 007 drops it.)

**28 RLS policies** — anon reads only visible/active rows and may INSERT a contact
message but never read one; admins get full CRUD via `is_admin()`.

**6 buckets** — project-images, project-gallery, skill-icons, testimonial-images,
resume, site-assets. Public read, admin-only write. (Older installs may still
have 2 now-unused buckets left over from removed admin fields — see
`supabase/STORAGE_CLEANUP.md`.)

**4 functions** — `is_admin()`, `admin_exists()`, `bootstrap_first_admin()`,
`touch_updated_at()`.

Seed data is migrated from the existing hardcoded content. Testimonials keep
`is_placeholder = true`, so the site keeps labelling them as samples.

---

## Fallback

`supabase/RUN_THIS_IN_SUPABASE.sql` is the same SQL in one file, if you ever want
to paste it manually. `npm run db:setup` is the supported path.

## Troubleshooting

| Symptom | Cause |
|---|---|
| `No credential with schema privileges` | Neither token nor password is in `.env.local` |
| `/admin/setup` says "not provisioned" | `npm run db:setup` has not run yet |
| `/admin/setup` redirects to login | An admin already exists — working as intended |
| "not an active admin" after login | `admin_profiles` row missing or `is_active = false` |
| Portfolio shows bundled content | Migrations have not run; the site is using its fallback |
