'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { createFirstAdmin } from '@/lib/mutations/bootstrap';
import { Button, Field, inputClass } from '@/components/admin/ui';

export function SetupForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const result = await createFirstAdmin(new FormData(e.currentTarget));
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setSuccess(result.message);
      if (!result.needsEmailConfirm) {
        router.replace('/admin');
        router.refresh();
      }
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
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
      <Field label="Your name" htmlFor="full_name">
        <input
          id="full_name"
          name="full_name"
          type="text"
          autoComplete="name"
          placeholder="Parth Patel"
          className={inputClass}
        />
      </Field>

      <div className="mt-4">
        <Field label="Email" htmlFor="email">
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            className={inputClass}
          />
        </Field>
      </div>

      <div className="mt-4">
        <Field
          label="Password"
          htmlFor="password"
          hint="At least 6 characters. Stored and hashed by Supabase Auth."
        >
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            placeholder="••••••••"
            className={inputClass}
          />
        </Field>
      </div>

      <Button type="submit" loading={loading} className="mt-5 w-full">
        {!loading ? <ShieldCheck className="h-4 w-4" /> : null}
        Create admin account
      </Button>

      <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-slate-500">
        <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0" />
        This page works only while no admin exists. Postgres enforces that, so it
        closes permanently once this succeeds.
      </p>

      <div aria-live="polite">
        {error ? (
          <p className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-[12.5px] text-rose-300">
            <AlertCircle className="mt-px h-4 w-4 shrink-0" />
            <span>{error}</span>
          </p>
        ) : null}
        {success ? (
          <p className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2.5 text-[12.5px] text-emerald-300">
            <CheckCircle2 className="mt-px h-4 w-4 shrink-0" />
            <span>{success}</span>
          </p>
        ) : null}
      </div>
    </form>
  );
}
