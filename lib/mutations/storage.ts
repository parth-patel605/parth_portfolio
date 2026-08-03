'use client';

import { createClient } from '@/lib/supabase/client';
import { storagePublicUrl } from '@/lib/supabase/config';
import type { StorageBucket } from '@/types/database.types';

export type UploadResult =
  | { ok: true; path: string; publicUrl: string }
  | { ok: false; message: string };

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf',
];

/**
 * Uploads run from the browser with the user's session, so Storage RLS applies
 * the same admin check as the tables. The service-role key is never involved.
 */
export async function uploadFile(
  bucket: StorageBucket,
  file: File,
): Promise<UploadResult> {
  const supabase = createClient();
  if (!supabase) return { ok: false, message: 'Supabase is not configured.' };

  if (file.size > MAX_BYTES) {
    return { ok: false, message: `"${file.name}" is larger than 5 MB.` };
  }
  if (!ALLOWED.includes(file.type)) {
    return { ok: false, message: `"${file.type || 'unknown'}" is not an allowed file type.` };
  }

  // Collision-proof, and keeps the original name readable in the media grid.
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-60);
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    const denied = /row-level security|not authorized|violates/i.test(error.message);
    return {
      ok: false,
      message: denied
        ? 'Upload denied. Your account is not an active admin.'
        : error.message,
    };
  }

  return { ok: true, path, publicUrl: storagePublicUrl(bucket, path) };
}

export async function deleteFile(
  bucket: StorageBucket,
  path: string,
): Promise<{ ok: boolean; message: string }> {
  const supabase = createClient();
  if (!supabase) return { ok: false, message: 'Supabase is not configured.' };
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: 'File deleted.' };
}

export type StoredFile = {
  name: string;
  bucket: StorageBucket;
  publicUrl: string;
  size: number;
  createdAt: string | null;
};

export type ListFilesResult = { files: StoredFile[]; error: string | null };

/**
 * Returns the error alongside the (possibly empty) list, so the UI can tell
 * "this bucket really is empty" apart from "listing failed" — collapsing
 * both into `[]` would silently hide permission and network failures behind
 * a normal-looking empty state.
 */
export async function listFiles(bucket: StorageBucket): Promise<ListFilesResult> {
  const supabase = createClient();
  if (!supabase) return { files: [], error: 'Supabase is not configured.' };
  const { data, error } = await supabase.storage
    .from(bucket)
    .list('', { limit: 100, sortBy: { column: 'created_at', order: 'desc' } });
  if (error) return { files: [], error: error.message };
  return {
    files: (data ?? [])
      .filter((f) => f.id !== null)
      .map((f) => ({
        name: f.name,
        bucket,
        publicUrl: storagePublicUrl(bucket, f.name),
        size: (f.metadata?.size as number | undefined) ?? 0,
        createdAt: f.created_at ?? null,
      })),
    error: null,
  };
}
