/**
 * Single source of truth for whether Supabase is wired up.
 *
 * The whole app is designed to work without it: every query falls back to the
 * bundled content in `data/`, so a missing or half-filled `.env.local` degrades
 * to the original static portfolio instead of crashing.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

/** True only when both values are present and the URL is well-formed. */
export const isSupabaseConfigured: boolean = (() => {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return false;
  try {
    const u = new URL(SUPABASE_URL);
    return u.protocol === 'https:' || u.hostname === 'localhost';
  } catch {
    return false;
  }
})();

/** Buckets are public-read, so a public URL can be built without a round-trip. */
export function storagePublicUrl(bucket: string, path: string): string {
  if (!isSupabaseConfigured || !path) return path;
  if (/^https?:\/\//i.test(path) || path.startsWith('/')) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}

/**
 * Inverse of `storagePublicUrl`. Used to find what to remove from Storage
 * when a row referencing it is deleted — e.g. a project's thumbnail and
 * gallery images. Returns null for anything not hosted in this project's
 * Storage (a bundled `/public` asset, an external URL), since there is
 * nothing to delete for those.
 */
export function parseStoragePublicUrl(
  url: string | null | undefined,
): { bucket: string; path: string } | null {
  if (!url) return null;
  const marker = '/storage/v1/object/public/';
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const rest = url.slice(idx + marker.length);
  const slash = rest.indexOf('/');
  if (slash === -1) return null;
  return { bucket: rest.slice(0, slash), path: rest.slice(slash + 1) };
}
