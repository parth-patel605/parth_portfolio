'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';
import { navItems, site } from '@/data/site';
import { cn, scrollToId } from '@/lib/utils';
import { ThemeToggle } from './ui/theme-toggle';

export function Navbar() {
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ids = navItems.map((n) => n.id);

    // Section nodes are resolved once. Previously this ran getElementById for
    // every nav item on every scroll event — eight lookups plus eight
    // getBoundingClientRect calls, each of which can force a synchronous
    // layout, at scroll frequency. The nodes never change while this
    // component is mounted, so looking them up repeatedly bought nothing.
    const sections = ids.map((id) => document.getElementById(id));

    let ticking = false;

    const measure = () => {
      ticking = false;
      setScrolled(window.scrollY > 12);

      const offset = 92;
      let current = ids[0];
      for (let i = 0; i < sections.length; i++) {
        const el = sections[i];
        if (el && el.getBoundingClientRect().top - offset <= 0) current = ids[i];
      }

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120;
      setActive(atBottom ? ids[ids.length - 1] : current);
    };

    // Scroll fires far more often than the screen refreshes. Coalescing into
    // one rAF caps the layout reads at once per frame no matter how fast the
    // wheel or touch input arrives, which is what keeps scrolling smooth.
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = useCallback((id: string) => { setOpen(false); scrollToId(id); }, []);

  return (
    <>
      {/* Mobile backdrop */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            aria-hidden
            className="fixed inset-x-0 bottom-0 top-[var(--nav-h)] z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          />
        ) : null}
      </AnimatePresence>

      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] transition-all duration-500',
          scrolled
            ? 'border-b border-white/5 bg-[rgb(var(--bg))/85] shadow-[0_1px_0_rgb(255_255_255/0.04),0_8px_32px_rgb(0_0_0/0.4)] backdrop-blur-2xl'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <nav
          aria-label="Primary"
          className="shell relative flex h-full items-center justify-between gap-4"
        >
          {/* Logo */}
          <a
            href="#home"
            onClick={(e) => { e.preventDefault(); go('home'); }}
            className="group flex items-center gap-2.5 rounded-xl p-1"
            aria-label={`${site.name} — back to top`}
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                boxShadow: '0 4px 16px rgb(124 58 237 / 0.45)',
              }}
            >
              <span className="text-[15px] font-black text-white">P</span>
              {/* Shimmer on hover */}
              <span className="absolute inset-0 rounded-xl bg-white/0 group-hover:bg-white/10 transition-colors duration-200" />
            </div>
            <span className="hidden text-[15px] font-bold text-white sm:block">
              {site.firstName}{' '}
              <span className="text-white">{site.lastName}</span>
            </span>
          </a>

          {/* Desktop nav */}
          <ul className="hidden items-center gap-0.5 lg:flex">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(e) => { e.preventDefault(); go(item.id); }}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'relative inline-flex h-9 items-center rounded-lg px-3.5 text-[13.5px] font-medium transition-all duration-200',
                      isActive
                        ? 'text-violet-400 font-semibold'
                        : 'text-slate-300 hover:text-white',
                    )}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="nav-indicator"
                        className="absolute bottom-1 left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-purple-500 shadow-[0_0_8px_rgba(139,92,246,0.8)]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Actions */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => go('contact')}
              className="group hidden h-9 items-center gap-2 overflow-hidden rounded-xl px-4 text-[13px] font-bold text-white sm:inline-flex"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                boxShadow: '0 4px 20px rgb(124 58 237 / 0.4)',
              }}
            >
              Let&apos;s Connect
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="icon-btn lg:hidden"
            >
              {open
                ? <X className="h-[18px] w-[18px]" strokeWidth={1.9} />
                : <Menu className="h-[18px] w-[18px]" strokeWidth={1.9} />
              }
            </button>
          </div>
        </nav>

        {/* Mobile sheet */}
        <AnimatePresence>
          {open ? (
            <motion.div
              key="sheet"
              id="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-[var(--nav-h)] z-10 border-b border-white/5 bg-[rgb(var(--bg))/95] shadow-[0_16px_48px_rgb(0_0_0/0.4)] backdrop-blur-2xl lg:hidden"
            >
              <ul className="shell flex flex-col py-3">
                {navItems.map((item) => {
                  const isActive = active === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        onClick={(e) => { e.preventDefault(); go(item.id); }}
                        className={cn(
                          'flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium transition-all duration-200',
                          isActive
                            ? 'text-violet-400'
                            : 'text-muted hover:bg-violet-500/5 hover:text-ink',
                        )}
                        style={isActive ? {
                          background: 'linear-gradient(135deg, rgb(124 58 237 / 0.12), rgb(99 102 241 / 0.08))',
                          border: '1px solid rgb(124 58 237 / 0.15)',
                        } : {}}
                      >
                        {item.label}
                        {isActive ? <span className="h-1.5 w-1.5 rounded-full bg-violet-400" /> : null}
                      </a>
                    </li>
                  );
                })}
                <li className="mt-2 px-1 pb-1 sm:hidden">
                  <button
                    onClick={() => go('contact')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
                  >
                    Let&apos;s Connect <ArrowRight className="h-4 w-4" />
                  </button>
                </li>
              </ul>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
    </>
  );
}
