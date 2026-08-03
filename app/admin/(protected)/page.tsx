import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  FolderKanban,
  MessageSquareQuote,
  Plus,
  Inbox,
  Share2,
  Wrench,
} from 'lucide-react';
import { getAdminMessages, getDashboardStats, getRecentProjects } from '@/lib/queries/admin';
import { Badge, Panel } from '@/components/admin/ui';
import { formatDate, formatDateTime } from '@/lib/utils';

export const metadata = { title: 'Dashboard' };

const CARDS = [
  { key: 'projects', label: 'Projects', href: '/admin/projects', icon: FolderKanban, tone: 'from-violet-600 to-indigo-600' },
  { key: 'skills', label: 'Skills', href: '/admin/skills', icon: Wrench, tone: 'from-indigo-600 to-blue-600' },
  { key: 'experience', label: 'Experience', href: '/admin/experience', icon: Briefcase, tone: 'from-emerald-600 to-teal-600' },
  { key: 'testimonials', label: 'Testimonials', href: '/admin/testimonials', icon: MessageSquareQuote, tone: 'from-amber-600 to-orange-600' },
  { key: 'socialLinks', label: 'Social Links', href: '/admin/social-links', icon: Share2, tone: 'from-fuchsia-600 to-pink-600' },
  { key: 'unreadMessages', label: 'Unread Messages', href: '/admin/messages', icon: Inbox, tone: 'from-rose-600 to-red-600' },
] as const;

const QUICK = [
  { label: 'New project', href: '/admin/projects' },
  { label: 'Edit hero', href: '/admin/hero' },
  { label: 'Add skill', href: '/admin/skills' },
  { label: 'Upload media', href: '/admin/media' },
];

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  const [recent, messages] = stats.error
    ? [[], { rows: [], error: null as string | null }]
    : await Promise.all([getRecentProjects(5), getAdminMessages()]);
  const recentMessages = messages.rows.slice(0, 5);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-white">Dashboard</h1>
        <p className="mt-1 text-[13px] text-slate-400">
          Everything you change here appears on the public site immediately.
        </p>
      </div>

      {stats.error ? (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-[13px] text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-bold">Database not ready</p>
            <p className="mt-1 leading-relaxed">{stats.error}</p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {CARDS.map((c) => {
          const Icon = c.icon;
          const value = stats[c.key] as number;
          return (
            <Link
              key={c.key}
              href={c.href}
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl transition hover:border-violet-500/30 hover:bg-white/[0.06]"
            >
              <span
                className={`grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br ${c.tone} text-white`}
              >
                <Icon className="h-[17px] w-[17px]" strokeWidth={2} />
              </span>
              <p className="mt-3 text-[26px] font-black leading-none text-white">{value}</p>
              <p className="mt-1.5 text-[12px] font-medium text-slate-400">{c.label}</p>
              {c.key === 'projects' ? (
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {stats.publishedProjects} published
                </p>
              ) : null}
            </Link>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel
          title="Recent projects"
          description="Ordered by last update."
          actions={
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-violet-300 transition hover:text-violet-200"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {recent.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-slate-500">
              No projects yet. Run the seed migration or add one.
            </p>
          ) : (
            <ul className="divide-y divide-white/5">
              {recent.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-slate-100">{p.title}</p>
                    <p className="truncate text-[11.5px] text-slate-500">
                      {formatDateTime(p.updated_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    {p.featured ? <Badge tone="violet">Featured</Badge> : null}
                    <Badge tone={p.is_visible ? 'green' : 'slate'}>
                      {p.is_visible ? 'Live' : 'Hidden'}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-5">
        <Panel
          title="Recent messages"
          description="From the contact form."
          actions={
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-violet-300 transition hover:text-violet-200"
            >
              Inbox <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {recentMessages.length === 0 ? (
            <p className="py-5 text-center text-[13px] text-slate-500">
              No messages yet.
            </p>
          ) : (
            <ul className="divide-y divide-white/5">
              {recentMessages.map((m) => (
                <li key={m.id} className="flex items-center gap-2 py-2.5">
                  {!m.is_read ? (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-slate-100">
                      {m.subject || '(no subject)'}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {m.name} · {formatDate(m.created_at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Quick actions">
          <ul className="space-y-2">
            {QUICK.map((q) => (
              <li key={q.href}>
                <Link
                  href={q.href}
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3.5 py-3 text-[13px] font-medium text-slate-300 transition hover:border-violet-500/30 hover:bg-white/[0.06] hover:text-white"
                >
                  <span className="flex items-center gap-2.5">
                    <Plus className="h-3.5 w-3.5 text-violet-400" />
                    {q.label}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-600" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        </div>
      </div>
    </div>
  );
}
