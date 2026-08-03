'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, LogIn } from 'lucide-react';
import type { LoginReason } from '@/lib/mutations/auth';
import { signIn } from '@/lib/mutations/auth';
import { Button, Field, inputClass } from '@/components/admin/ui';

export function LoginForm({
  nextPath,
  disabled,
}: {
  nextPath: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [reason, setReason] = useState<LoginReason | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setReason(null);
    setLoading(true);
    try {
      const result = await signIn(new FormData(e.currentTarget));
      if (!result.ok) {
        setError(result.message);
        setReason(result.reason);
        return;
      }
      // Full navigation so the refreshed auth cookie reaches the server.
      router.replace(nextPath.startsWith('/admin') ? nextPath : '/admin');
      router.refresh();
    } catch (err) {
      // The action already converts Supabase failures into results, so
      // reaching here means the request itself failed. Log the real cause
      // instead of hiding it behind a generic string.
      console.error('[admin/login] server action threw:', err);
      setReason('server-error');
      setError(
        err instanceof Error
          ? `Could not reach the server: ${err.message}`
          : 'Could not reach the server. Check your connection and try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl"
    >
      <Field label="Email" htmlFor="email">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={disabled}
          placeholder="you@example.com"
          className={inputClass}
        />
      </Field>

      <div className="mt-4">
        <Field label="Password" htmlFor="password">
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={disabled}
            placeholder="••••••••"
            className={inputClass}
          />
        </Field>
      </div>

      <Button type="submit" loading={loading} disabled={disabled} className="mt-5 w-full">
        {!loading ? <LogIn className="h-4 w-4" /> : null}
        Sign in
      </Button>

      <div aria-live="polite">
        {error ? (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-[12.5px] text-rose-300">
            <AlertCircle className="mt-px h-4 w-4 shrink-0" />
            <div>
              <p>{error}</p>
              {reason === 'no-admin-profile' ? (
                <Link
                  href="/admin/setup"
                  className="mt-1.5 inline-block font-semibold text-violet-300 underline underline-offset-2 hover:text-violet-200"
                >
                  Go to first-time setup →
                </Link>
              ) : null}
              {reason === 'not-configured' ? (
                <p className="mt-1.5 text-rose-300/80">
                  Run <code className="font-mono">npm run db:setup</code>, then restart the dev server.
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </form>
  );
}
