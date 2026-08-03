import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminProfile } from '@/lib/supabase/server';
import { AdminShell } from '@/components/admin/shell';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Portfolio CMS' },
  // The dashboard should never be indexed.
  robots: { index: false, follow: false },
};

/** Admin data is per-session; never statically cached. */
export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminProfile();

  // The login route renders its own page and is excluded by middleware, so
  // reaching here without an admin means the session is gone or was revoked.
  if (!admin) redirect('/admin/login');

  return (
    <AdminShell
      email={admin.authEmail ?? admin.email ?? ''}
      name={admin.full_name ?? 'Admin'}
    >
      {children}
    </AdminShell>
  );
}
