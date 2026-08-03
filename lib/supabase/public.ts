import 'server-only';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database.types';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from './config';

/**
 * Read-only client for PUBLIC content, deliberately free of `cookies()`.
 *
 * This exists for one reason: reading a cookie opts a route out of static
 * rendering permanently. `lib/supabase/server.ts` calls `cookies()` so RLS can
 * see the signed-in admin, which is correct for /admin — but the public site
 * never needs that. Every public query filters on `is_visible`/`is_active`
 * explicitly and returns the same rows for every visitor, signed in or not, so
 * binding those reads to a session bought nothing and cost the entire route
 * cache: all 11 homepage queries re-ran on every single request.
 *
 * With no cookie access, `/` and `/projects/[slug]` prerender at build time and
 * are then served from cache until an admin edit calls `revalidatePath()`.
 *
 * Anon key only, and `persistSession: false` — there is no session to persist
 * on a server that shares one module instance across all visitors, and leaving
 * it on would let one request's auth state leak into another's.
 */
export function createPublicClient() {
  if (!isSupabaseConfigured) return null;

  return createSupabaseClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
