import { ShieldCheck } from 'lucide-react';
import { getAdminProfile } from '@/lib/supabase/server';
import { formatDateTime } from '@/lib/utils';
import { Badge, Panel } from '@/components/admin/ui';

export const metadata = { title: 'Admin profile' };

export default async function AccountPage() {
  const admin = await getAdminProfile();

  const rows: { label: string; value: string }[] = [
    { label: 'Name', value: admin?.full_name ?? '—' },
    { label: 'Sign-in email', value: admin?.authEmail ?? '—' },
    { label: 'Contact email', value: admin?.email ?? '—' },
    { label: 'Role', value: admin?.role ?? '—' },
    { label: 'Auth user id', value: admin?.user_id ?? '—' },
    {
      label: 'Admin since',
      value: admin?.created_at ? formatDateTime(admin.created_at) : '—',
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-white">Admin profile</h1>
        <p className="mt-1 text-[13px] text-slate-400">
          The account this dashboard is running as.
        </p>
      </div>

      <Panel
        title="Account"
        actions={<Badge tone={admin?.is_active ? 'green' : 'slate'}>{admin?.is_active ? 'Active' : 'Inactive'}</Badge>}
      >
        <dl className="divide-y divide-white/5">
          {rows.map((r) => (
            <div key={r.label} className="flex flex-wrap gap-2 py-3">
              <dt className="w-40 shrink-0 text-[12.5px] font-semibold text-slate-400">
                {r.label}
              </dt>
              <dd className="min-w-0 flex-1 break-all text-[13px] text-slate-100">
                {r.value}
              </dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel title="How access works">
        <div className="flex items-start gap-3 rounded-lg border border-violet-500/20 bg-violet-500/[0.06] p-4">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
          <div className="space-y-2 text-[12.5px] leading-relaxed text-slate-300">
            <p>
              A Supabase account alone grants nothing. Write access requires a row
              in <code className="font-mono text-violet-300">admin_profiles</code> with{' '}
              <code className="font-mono text-violet-300">is_active = true</code>.
            </p>
            <p>
              This is enforced by Row Level Security in Postgres, not by this UI —
              so even a leaked anon key cannot change your content.
            </p>
            <p className="text-slate-400">
              To add another admin, insert a row for their auth user id. To revoke
              access instantly, set <code className="font-mono">is_active = false</code>.
            </p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
