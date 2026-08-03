'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validations/schemas';

export type SetupState =
  | { state: 'unconfigured' }
  | { state: 'no-tables' }
  | { state: 'open' }
  | { state: 'closed' };

/**
 * Whether the one-time admin bootstrap is still available.
 * Backed by admin_exists() in Postgres — not by anything the client asserts.
 */
export async function getSetupState(): Promise<SetupState> {
  const supabase = await createClient();
  if (!supabase) return { state: 'unconfigured' };

  const { data, error } = await supabase.rpc('admin_exists');
  if (error) {
    // Function or tables absent -> migrations have not run yet.
    return { state: 'no-tables' };
  }
  return data ? { state: 'closed' } : { state: 'open' };
}

export type SetupResult =
  | { ok: true; needsEmailConfirm: boolean; message: string }
  | { ok: false; message: string };

/**
 * Creates the very first admin.
 *
 * Safety: the privileged step is bootstrap_first_admin(), a SECURITY DEFINER
 * function that promotes only auth.uid() and only while no active admin
 * exists. So this endpoint cannot be replayed to mint a second admin, and it
 * cannot promote anyone other than the caller. No service-role key is used.
 */
export async function createFirstAdmin(formData: FormData): Promise<SetupResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid input.' };
  }
  const fullName = String(formData.get('full_name') ?? '').trim();

  const supabase = await createClient();
  if (!supabase) {
    return { ok: false, message: 'Supabase is not configured. Check .env.local.' };
  }

  // Re-check server-side; never trust the page that rendered the form.
  const state = await getSetupState();
  if (state.state === 'closed') {
    return { ok: false, message: 'An admin already exists. This page is closed.' };
  }
  if (state.state === 'no-tables') {
    return {
      ok: false,
      message: 'The database is not set up yet. Run "npm run db:setup" first.',
    };
  }

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (signUpError) {
    // Existing account is fine — sign in and promote that one instead.
    if (!/already registered/i.test(signUpError.message)) {
      return { ok: false, message: signUpError.message };
    }
  }

  // signUp only returns a session when email confirmation is disabled.
  let session = signUpData?.session ?? null;
  if (!session) {
    const { data: signInData } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    session = signInData?.session ?? null;
  }

  if (!session) {
    return {
      ok: true,
      needsEmailConfirm: true,
      message:
        'Account created. Confirm the address from the email Supabase just sent, then return to this page to finish setup.',
    };
  }

  const { error: rpcError } = await supabase.rpc('bootstrap_first_admin', {
    full_name: fullName || null,
  });

  if (rpcError) {
    return {
      ok: false,
      message:
        /already exists/i.test(rpcError.message)
          ? 'An admin already exists. This page is closed.'
          : rpcError.message,
    };
  }

  revalidatePath('/admin', 'layout');
  return {
    ok: true,
    needsEmailConfirm: false,
    message: 'Admin created. Redirecting to the dashboard…',
  };
}
