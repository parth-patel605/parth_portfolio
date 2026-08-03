import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSetupState } from '@/lib/mutations/bootstrap';
import { SetupForm } from './setup-form';

export const metadata: Metadata = {
  title: 'First-time setup',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function SetupPage() {
  const state = await getSetupState();

  // Self-locking: once an admin exists this page no longer serves a form.
  if (state.state === 'closed') redirect('/admin/login');

  return (
    <main className="grid min-h-screen place-items-center bg-[#070b18] px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none fixed left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full opacity-50 blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.35), transparent 70%)' }}
      />
      <div className="relative w-full max-w-sm">
        <div className="mb-7 text-center">
          <span
            className="mx-auto grid h-12 w-12 place-items-center rounded-2xl text-xl font-black text-white"
            style={{
              background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              boxShadow: '0 8px 28px -8px rgba(124,58,237,0.8)',
            }}
          >
            P
          </span>
          <h1 className="mt-4 text-[19px] font-bold text-white">First-time setup</h1>
          <p className="mt-1 text-[13px] text-slate-400">
            Create the owner account for this portfolio
          </p>
        </div>

        {state.state === 'unconfigured' ? (
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-[12.5px] leading-relaxed text-amber-200">
            <p className="font-bold">Supabase is not configured</p>
            <p className="mt-1.5">
              Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{' '}
              <code className="font-mono">.env.local</code>, then restart.
            </p>
          </div>
        ) : state.state === 'no-tables' ? (
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-[12.5px] leading-relaxed text-amber-200">
            <p className="font-bold">Database not provisioned yet</p>
            <p className="mt-1.5">
              Run <code className="font-mono">npm run db:setup</code> in your terminal, then
              reload this page.
            </p>
            <p className="mt-1.5 text-amber-300/80">
              That script creates every table, policy, trigger and bucket
              automatically.
            </p>
          </div>
        ) : (
          <SetupForm />
        )}

        <p className="mt-6 text-center text-[12px] text-slate-500">
          <Link href="/" className="transition hover:text-slate-300">
            ← Back to portfolio
          </Link>
        </p>
      </div>
    </main>
  );
}
