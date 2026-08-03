'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { parseStoragePublicUrl } from '@/lib/supabase/config';
import type { CertificateRow, ProjectRow } from '@/types/database.types';
import {
  aboutSchema,
  experienceSchema,
  heroSchema,
  projectSchema,
  siteSettingsSchema,
  skillSchema,
  socialLinkSchema,
  testimonialSchema,
  aboutStatSchema,
  educationSchema,
  certificateSchema,
} from '@/lib/validations/schemas';
import type { z } from 'zod';

/**
 * Admin write layer.
 *
 * Everything here is a real Supabase write. Authorisation is NOT decided in
 * this file — RLS decides it. These actions run with the caller's session, so
 * a non-admin gets a policy violation from Postgres even if they reach the
 * action directly.
 */

export type ActionResult =
  | { ok: true; message: string; id?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

/** Public pages that must reflect an admin edit immediately. */
const PUBLIC_PATHS = ['/'];

function revalidatePublic(table?: TableName) {
  for (const p of PUBLIC_PATHS) revalidatePath(p, 'page');
  // Covers every /projects/[slug] page in one call, regardless of which
  // project changed — force-dynamic already means this is belt-and-braces.
  if (table === 'projects') revalidatePath('/projects/[slug]', 'page');
}

/**
 * Best-effort storage cleanup for a row that has already been deleted.
 * Grouped per bucket so each bucket takes one round trip rather than one
 * per file.
 */
async function deleteStorageFiles(
  supabase: Awaited<ReturnType<typeof client>>,
  urls: (string | null | undefined)[],
) {
  const byBucket = new Map<string, string[]>();
  for (const url of urls) {
    const parsed = parseStoragePublicUrl(url);
    if (!parsed) continue;
    const paths = byBucket.get(parsed.bucket) ?? [];
    paths.push(parsed.path);
    byBucket.set(parsed.bucket, paths);
  }
  for (const [bucket, paths] of byBucket) {
    await supabase.storage.from(bucket).remove(paths);
  }
}

/** Table name -> its admin route (they are not all a simple slug swap). */
function adminPathFor(table: TableName): string {
  if (table === 'about_stats') return '/admin/stats';
  return `/admin/${table.replace('_', '-')}`;
}

function flattenIssues(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '_');
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Turns Postgres/PostgREST failures into something an admin can act on. */
function explain(error: { code?: string; message: string }): string {
  if (error.code === '42501' || /row-level security/i.test(error.message)) {
    return 'Permission denied. Your account is not an active admin — add a row to admin_profiles for this user.';
  }
  if (error.code === '23505') return 'That value must be unique. A record with this slug already exists.';
  if (error.code === '23514') return 'A value is out of range. Check ratings (1–5) and proficiency (0–100).';
  if (error.code === '42P01' || error.code === 'PGRST205')
    return 'Table not found. Run supabase/RUN_THIS_IN_SUPABASE.sql in the Supabase SQL editor.';
  return error.message || 'Something went wrong.';
}

async function client() {
  const supabase = await createClient();
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.',
    );
  }
  return supabase;
}

/* ------------------------------------------------------------ generic CRUD */

type TableName =
  | 'skills'
  | 'projects'
  | 'experience'
  | 'testimonials'
  | 'social_links'
  | 'about_stats'
  | 'certificates';

const SCHEMAS = {
  skills: skillSchema,
  projects: projectSchema,
  experience: experienceSchema,
  testimonials: testimonialSchema,
  social_links: socialLinkSchema,
  about_stats: aboutStatSchema,
  certificates: certificateSchema,
} as const;

const LABELS: Record<TableName, string> = {
  skills: 'Skill',
  projects: 'Project',
  experience: 'Experience',
  testimonials: 'Testimonial',
  social_links: 'Social link',
  about_stats: 'Stat',
  certificates: 'Certificate',
};

export async function createRecord(
  table: TableName,
  payload: unknown,
): Promise<ActionResult> {
  const parsed = SCHEMAS[table].safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields.', fieldErrors: flattenIssues(parsed.error) };
  }
  try {
    const supabase = await client();
    const { data, error } = await supabase
      .from(table)
      .insert(parsed.data as never)
      .select('id')
      .single();
    if (error) return { ok: false, message: explain(error) };
    revalidatePublic(table);
    revalidatePath(adminPathFor(table));
    return { ok: true, message: `${LABELS[table]} created.`, id: (data as { id: string }).id };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Unexpected error.' };
  }
}

export async function updateRecord(
  table: TableName,
  id: string,
  payload: unknown,
): Promise<ActionResult> {
  const parsed = SCHEMAS[table].safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields.', fieldErrors: flattenIssues(parsed.error) };
  }
  try {
    const supabase = await client();
    const { error } = await supabase
      .from(table)
      .update(parsed.data as never)
      .eq('id', id);
    if (error) return { ok: false, message: explain(error) };
    revalidatePublic(table);
    revalidatePath(adminPathFor(table));
    return { ok: true, message: `${LABELS[table]} updated.` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Unexpected error.' };
  }
}

export async function deleteRecord(table: TableName, id: string): Promise<ActionResult> {
  try {
    const supabase = await client();

    // Deleting a row that owns uploaded files must delete those files too.
    // They are read before the row goes, because afterwards there is nothing
    // left to learn the URLs from.
    let ownedFiles: (string | null | undefined)[] = [];
    if (table === 'projects') {
      const { data } = await supabase
        .from('projects')
        .select('image_url, gallery')
        .eq('id', id)
        .maybeSingle();
      const row = data as Pick<ProjectRow, 'image_url' | 'gallery'> | null;
      if (row) ownedFiles = [row.image_url, ...(row.gallery ?? [])];
    } else if (table === 'certificates') {
      const { data } = await supabase
        .from('certificates')
        .select('image_url, thumbnail_url, pdf_url')
        .eq('id', id)
        .maybeSingle();
      const row = data as Pick<CertificateRow, 'image_url' | 'thumbnail_url' | 'pdf_url'> | null;
      if (row) ownedFiles = [row.image_url, row.thumbnail_url, row.pdf_url];
    }

    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) return { ok: false, message: explain(error) };

    if (ownedFiles.length) {
      try {
        await deleteStorageFiles(supabase, ownedFiles);
      } catch {
        // Row deletion already succeeded; a storage cleanup failure is not
        // reported as a failed delete.
      }
    }

    revalidatePublic(table);
    revalidatePath(adminPathFor(table));
    return { ok: true, message: `${LABELS[table]} deleted.` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Unexpected error.' };
  }
}

/** Flips is_visible without opening the whole editor. */
export async function toggleVisibility(
  table: TableName,
  id: string,
  next: boolean,
): Promise<ActionResult> {
  try {
    const supabase = await client();
    const { error } = await supabase
      .from(table)
      .update({ is_visible: next } as never)
      .eq('id', id);
    if (error) return { ok: false, message: explain(error) };
    revalidatePublic(table);
    revalidatePath(adminPathFor(table));
    return { ok: true, message: next ? 'Now visible.' : 'Hidden from the site.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Unexpected error.' };
  }
}

/** Persists a reordered list in one round trip per row. */
export async function reorderRecords(
  table: TableName,
  ordered: { id: string; display_order: number }[],
): Promise<ActionResult> {
  try {
    const supabase = await client();
    for (const row of ordered) {
      const { error } = await supabase
        .from(table)
        .update({ display_order: row.display_order } as never)
        .eq('id', row.id);
      if (error) return { ok: false, message: explain(error) };
    }
    revalidatePublic(table);
    revalidatePath(adminPathFor(table));
    return { ok: true, message: 'Order saved.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Unexpected error.' };
  }
}

/* -------------------------------------------------------- singleton tables */

type SingletonTable = 'hero' | 'about' | 'site_settings' | 'education';

const SINGLETON_SCHEMAS = {
  hero: heroSchema,
  about: aboutSchema,
  site_settings: siteSettingsSchema,
  education: educationSchema,
} as const;

const SINGLETON_LABELS: Record<SingletonTable, string> = {
  hero: 'Hero',
  about: 'About',
  site_settings: 'Site settings',
  education: 'Education',
};

/**
 * Upsert for the one-row tables. If the row does not exist yet (fresh database
 * with no seed) it is inserted, so the admin never hits a dead end.
 */
export async function saveSingleton(
  table: SingletonTable,
  payload: unknown,
): Promise<ActionResult> {
  const parsed = SINGLETON_SCHEMAS[table].safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: 'Please fix the highlighted fields.', fieldErrors: flattenIssues(parsed.error) };
  }
  try {
    const supabase = await client();
    const { data: existing, error: readError } = await supabase
      .from(table)
      .select('id')
      .limit(1)
      .maybeSingle();
    if (readError) return { ok: false, message: explain(readError) };

    if (existing) {
      const { error } = await supabase
        .from(table)
        .update(parsed.data as never)
        .eq('id', (existing as { id: string }).id);
      if (error) return { ok: false, message: explain(error) };
    } else {
      const { error } = await supabase.from(table).insert(parsed.data as never);
      if (error) return { ok: false, message: explain(error) };
    }

    revalidatePublic();
    revalidatePath('/admin');
    return { ok: true, message: `${SINGLETON_LABELS[table]} saved.` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Unexpected error.' };
  }
}
