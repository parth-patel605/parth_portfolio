'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database.types';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from './config';

type Client = ReturnType<typeof createBrowserClient<Database>>;

let cached: Client | null = null;

/**
 * Browser client — anon key only, which is safe to ship: RLS is what actually
 * guards the data. Memoised so realtime subscriptions and auth state are shared
 * across components instead of opening a socket per hook.
 */
export function createClient(): Client | null {
  if (!isSupabaseConfigured) return null;
  if (!cached) {
    cached = createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return cached;
}
