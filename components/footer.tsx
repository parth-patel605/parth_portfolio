'use client';

import { ArrowRight } from 'lucide-react';
import { navItems, services, site } from '@/data/site';
import { scrollToId } from '@/lib/utils';
import { Button } from './ui/button';
import { SocialLinks } from './ui/social-links';
import type { SocialLinkItem } from './ui/social-links';
import { Reveal } from './ui/reveal';

export function Footer({ socialLinks }: { socialLinks?: SocialLinkItem[] } = {}) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-night text-slate-400">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-600/50 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-56 w-[520px] -translate-x-1/2 rounded-full bg-brand-600/15 blur-[90px]"
      />

      <div className="shell relative py-14 sm:py-16">
        {/* ------------------------------------------------------- brand */}
        <Reveal className="flex flex-col items-center text-center">
          <span
            aria-hidden
            className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-600 text-2xl font-bold text-white shadow-brand-lg"
          >
            P
          </span>
          <h2 className="mt-4 text-[19px] font-bold text-white">{site.name}</h2>
          <p className="mt-1 text-[12.5px] text-slate-400">{site.role}</p>
          <p className="mt-1 text-[12.5px] text-slate-500">{site.tagline}</p>
          <SocialLinks links={socialLinks} tone="dark" size="sm" className="mt-5 justify-center" />
        </Reveal>

        {/* ----------------------------------------------------- columns */}
        <div className="mt-12 grid gap-9 border-t border-night-line pt-10 sm:grid-cols-3">
          <Reveal>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId(item.id);
                    }}
                    className="inline-block text-[12.5px] text-slate-400 transition-all duration-200 hover:translate-x-0.5 hover:text-brand-400"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.06}>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5">
              {services.map((service) => (
                <li
                  key={service}
                  className="text-[12.5px] text-slate-400"
                >
                  {service}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.12}>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
              Let&apos;s Connect
            </h3>
            <p className="mt-4 max-w-[220px] text-[12.5px] leading-relaxed text-slate-400">
              Have a project in mind? Let&apos;s bring your ideas to life.
            </p>
            <Button onClick={() => scrollToId('contact')} className="mt-5">
              Let&apos;s Connect
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
            </Button>
          </Reveal>
        </div>

        <div className="mt-10 border-t border-night-line pt-6 text-center">
          {/* slate-400, not slate-500: on the near-black footer the latter is
              4.18:1, under the 4.5:1 WCAG AA minimum for text this size. */}
          <p className="text-[12px] text-slate-400">
            © {year} {site.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
