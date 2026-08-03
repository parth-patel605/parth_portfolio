'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validations/schemas';

/**
 * `reason` lets the UI react (e.g. link to /admin/setup) without parsing prose.
 * `message` is always safe to show: it never leaks server internals or reveals
 * whether an email address is registered.
 */
export type LoginReason =
  | 'validation'
  | 'invalid-credentials'
  | 'email-unconfirmed'
  | 'no-admin-profile'
  | 'not-configured'
  | 'server-error';

export type LoginResult =
  | { ok: true }
  | { ok: false; reason: LoginReason; message: string };

/**
 * Development-only diagnostics. Real Supabase errors go to the terminal so a
 * failure is debuggable, while the browser only ever sees the sanitised
 * message above.
 */
function devLog(scope: string, detail: unknown) {
  if (process.env.NODE_ENV === 'production') return;
  console.error(`[auth:${scope}]`, detail);
}

export async function signIn(formData: FormData): Promise<LoginResult> {
  try {
    const parsed = loginSchema.safeParse({
      email: formData.get('email'),
      password: formData.get('password'),
    });

    if (!parsed.success) {
      return {
        ok: false,
        reason: 'validation',
        message: parsed.error.issues[0]?.message ?? 'Please check your details.',
      };
    }

    const supabase = await createClient();
    if (!supabase) {
      devLog('config', 'Supabase client is null — env vars missing at runtime.');
      return {
        ok: false,
        reason: 'not-configured',
        message:
          'Supabase is not configured. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local, then restart the dev server.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      devLog('signInWithPassword', { status: error.status, code: error.code, message: error.message });

      // Supabase reports this distinctly, and it is genuinely actionable —
      // unlike a wrong password, telling the user is not an enumeration risk
      // because they already proved the password.
      if (/email not confirmed/i.test(error.message) || error.code === 'email_not_confirmed') {
        return {
          ok: false,
          reason: 'email-unconfirmed',
          message:
            'Your email address is not confirmed yet. Open the confirmation link Supabase emailed you, then sign in again.',
        };
      }

      if (error.status && error.status >= 500) {
        return {
          ok: false,
          reason: 'server-error',
          message: 'Supabase is unreachable right now. Please try again in a moment.',
        };
      }

      // Deliberately vague: never reveal whether the address exists.
      return {
        ok: false,
        reason: 'invalid-credentials',
        message: 'Invalid email or password.',
      };
    }

    // Authenticating is not the same as being an admin. Without an active
    // admin_profiles row every write would be rejected by RLS anyway, so end
    // the session here rather than hand over a dashboard that silently fails.
    const { data: admin, error: adminError } = await supabase
      .from('admin_profiles')
      .select('id')
      .eq('user_id', data.user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (adminError) {
      devLog('admin_profiles lookup', {
        code: adminError.code,
        message: adminError.message,
        hint: adminError.hint,
      });
      await supabase.auth.signOut();

      const missingTable = adminError.code === '42P01' || adminError.code === 'PGRST205';
      return {
        ok: false,
        reason: missingTable ? 'not-configured' : 'server-error',
        message: missingTable
          ? 'The database is not set up yet. Run "npm run db:setup" in your terminal.'
          : 'Could not verify your admin access. Please try again.',
      };
    }

    if (!admin) {
      await supabase.auth.signOut();
      return {
        ok: false,
        reason: 'no-admin-profile',
        message:
          'Your account signed in, but it is not an admin yet. Finish setup at /admin/setup to claim admin access.',
      };
    }

    revalidatePath('/admin', 'layout');
    return { ok: true };
  } catch (e) {
    // A thrown error here means something structural (network, cookies,
    // misconfiguration). Surface it in dev; keep it generic in the browser.
    devLog('unexpected', e);
    return {
      ok: false,
      reason: 'server-error',
      message:
        process.env.NODE_ENV === 'production'
          ? 'Something went wrong signing you in. Please try again.'
          : `Server error: ${e instanceof Error ? e.message : String(e)} (full trace in the terminal)`,
    };
  }
}

export async function signOut() {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  revalidatePath('/admin', 'layout');
  redirect('/admin/login');
}
