'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Award,
  BarChart3,
  Briefcase,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { signOut } from '@/lib/mutations/auth';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/hero', label: 'Hero', icon: Sparkles },
  { href: '/admin/about', label: 'About', icon: BarChart3 },
  { href: '/admin/stats', label: 'About Stats', icon: Activity },
  { href: '/admin/skills', label: 'Skills', icon: Wrench },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/experience', label: 'Experience', icon: Briefcase },
  { href: '/admin/education', label: 'Education', icon: GraduationCap },
  { href: '/admin/certificates', label: 'Certificates', icon: Award },
  { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { href: '/admin/social-links', label: 'Social Links', icon: Share2 },
  { href: '/admin/messages', label: 'Messages', icon: Inbox },
  { href: '/admin/media', label: 'Media', icon: ImageIcon },
  { href: '/admin/settings', label: 'Site Settings', icon: Settings },
  { href: '/admin/account', label: 'Admin Profile', icon: ShieldCheck },
];

export function AdminShell({
  email,
  name,
  children,
}: {
  email: string;
  name: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (item: (typeof NAV)[number]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const sidebar = (
    <nav className="flex h-full flex-col gap-1 overflow-y-auto p-3" aria-label="Admin">
      <Link
        href="/admin"
        className="mb-4 flex items-center gap-2.5 px-2 py-1"
        onClick={() => setOpen(false)}
      >
        <span
          className="grid h-9 w-9 place-items-center rounded-xl text-[15px] font-black text-white"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}
        >
          P
        </span>
        <span>
          <span className="block text-[13.5px] font-bold leading-tight text-white">Portfolio CMS</span>
          <span className="block text-[11px] leading-tight text-slate-500">Parth Patel</span>
        </span>
      </Link>

      {NAV.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition',
              active
                ? 'bg-violet-600/15 text-violet-200 ring-1 ring-inset ring-violet-500/25'
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-100',
            )}
          >
            <Icon className="h-[17px] w-[17px] shrink-0" strokeWidth={1.9} />
            {item.label}
          </Link>
        );
      })}

      <div className="mt-auto shrink-0 space-y-1 border-t border-white/10 pt-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-slate-400 transition hover:bg-white/5 hover:text-slate-100"
        >
          <ExternalLink className="h-[17px] w-[17px] shrink-0" strokeWidth={1.9} />
          View site
        </a>
        <form action={signOut}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-rose-300/80 transition hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOut className="h-[17px] w-[17px] shrink-0" strokeWidth={1.9} />
            Logout
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#070b18] text-slate-200">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-white/10 bg-[#0a0f1f] lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-white/10 bg-[#0a0f1f]">
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-white/10 bg-[#070b18]/85 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="rounded-lg border border-white/10 p-2 text-slate-300 transition hover:bg-white/5 lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-[12.5px] font-semibold leading-tight text-slate-200">{name}</p>
              <p className="text-[11px] leading-tight text-slate-500">{email}</p>
            </div>
            <span
              className="grid h-8 w-8 place-items-center rounded-full text-[12px] font-black text-white"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}
            >
              {(name || email || 'A').charAt(0).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-6xl p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
