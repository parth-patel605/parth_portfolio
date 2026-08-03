import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginForm } from './login-form';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const metadata: Metadata = {
  title: 'Admin sign in',
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string; next?: string }>;
}) {
  const params = await searchParams;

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
          <h1 className="mt-4 text-[19px] font-bold text-white">Admin sign in</h1>
          <p className="mt-1 text-[13px] text-slate-400">
            Manage your portfolio content
          </p>
        </div>

        {!isSupabaseConfigured ? (
          <div className="mb-4 rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-[12.5px] leading-relaxed text-amber-200">
            <p className="font-bold">Supabase is not configured yet</p>
            <p className="mt-1.5">
              Create <code className="font-mono">.env.local</code> with{' '}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, run the SQL in{' '}
              <code className="font-mono">supabase/migrations/</code>, then restart the dev server.
            </p>
            <p className="mt-1.5 text-amber-300/80">
              The public portfolio keeps working from its bundled content in the meantime.
            </p>
          </div>
        ) : null}

        {params.setup === '1' && isSupabaseConfigured ? (
          <div className="mb-4 rounded-xl border border-white/10 bg-white/5 p-3 text-[12.5px] text-slate-300">
            Sign in to continue.
          </div>
        ) : null}

        <LoginForm nextPath={params.next ?? '/admin'} disabled={!isSupabaseConfigured} />

        <p className="mt-6 text-center text-[12px] text-slate-500">
          <Link href="/" className="transition hover:text-slate-300">
            ← Back to portfolio
          </Link>
        </p>
      </div>
    </main>
  );
}
