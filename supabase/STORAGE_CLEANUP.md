# Orphaned storage buckets (optional manual cleanup)

Two buckets from earlier admin fields that have since been removed are no
longer created by a fresh install and no longer referenced by any code:

| Bucket | Backed | Why it's gone |
|---|---|---|
| `profile-images` | `/admin/profile`'s "Profile image" field | That whole page — and the `profiles` table it edited (migration 007) — was deleted. Nothing on the public site renders a personal photo. |
| `experience-logos` | A "Company logo" field on Experience | The timeline card only ever shows role, company, period and description. |

If your project was set up before this cleanup, these 2 buckets may still
physically exist in Storage (confirmed empty — no files were ever uploaded to
any of them). Nothing depends on removing them; the app works identically
either way.

`project-gallery` is **not** in this list — migration 009 re-introduced it as
the real upload target for the Project Details page's screenshot gallery.

## Why this repo can't delete them for you

Supabase blocks raw SQL `DELETE` on `storage.buckets` / `storage.objects`
outright, for every role, including the one this project's setup script uses
— the database itself raises `Direct deletion from storage tables is not
allowed. Use the Storage API instead.` The only supported way to remove a
bucket is the Storage API's dedicated delete-bucket endpoint, and that
endpoint requires the `service_role` key.

This project intentionally never holds or requests a `service_role` key —
only `NEXT_PUBLIC_SUPABASE_ANON_KEY` (browser-safe) and, for schema
migrations, a personal access token (schema DDL only, no bearing on Storage's
bucket-level permission check). So there is no code path here that can
perform this deletion, and none was added.

## If you want to remove them anyway

Optional, cosmetic, safe (buckets are empty): in the Supabase dashboard, go to
**Storage**, open each of the 2 buckets above, and click **Delete bucket**.
That runs under your own dashboard session — it never touches this repo's
keys or code.
