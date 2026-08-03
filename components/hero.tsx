// Server Component. The one piece of interactivity in this section — the
// "View My Work" button's smooth scroll — now lives in ScrollToButton, a
// client component small enough to be nearly free. That single inline
// onClick was previously enough to make this whole file a client component,
// which dragged HeroVisualPanel (and, before it was converted to CSS,
// framer-motion) into the browser bundle with it.
import { ArrowRight, Download } from 'lucide-react';
import { site } from '@/data/site';
import { ButtonLink } from './ui/button';
import { ScrollToButton } from './ui/scroll-to-button';
import { SocialLinks } from './ui/social-links';
import type { SocialLinkItem } from './ui/social-links';
import { HeroVisualPanel } from './hero-visual-panel';

export type HeroContentProps = {
  greeting?: string;
  headingLine1?: string;
  headingLine2?: string;
  subtitle?: string;
  description?: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  secondaryButtonUrl?: string;
  socialLinks?: SocialLinkItem[];
};

/** Defaults reproduce the current markup exactly, so an unwired render is
    byte-identical to before Supabase was introduced. */
export function Hero({
  greeting = "Hello, I'm Parth",
  headingLine1 = 'Parth',
  headingLine2 = 'Patel',
  subtitle = 'Full-Stack Developer & AI Enthusiast',
  description = 'I build exceptional digital experiences that are fast, scalable, intelligent, and powered by modern technologies.',
  primaryButtonText = 'View My Work',
  secondaryButtonText = 'Download CV',
  secondaryButtonUrl,
  socialLinks,
}: HeroContentProps = {}) {
  return (
    <div
      className="relative flex min-h-screen flex-col overflow-hidden bg-[#04081a]"
      style={{
        paddingTop: 'calc(var(--nav-h) + 20px)',
        paddingBottom: '40px',
      }}
    >
      {/* ── Background Effects ── */}
      {/* Grid */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(139,92,246,1) 1px, transparent 1px), linear-gradient(to bottom, rgba(139,92,246,1) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 0%, transparent 100%)',
        }}
      />
      {/* Glows */}
      <div className="pointer-events-none absolute left-0 top-0 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[100px]"
        style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.6) 0%, transparent 70%)' }} />
      
      <div className="pointer-events-none absolute bottom-0 right-0 h-[800px] w-[800px] translate-x-1/3 translate-y-1/3 rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, transparent 70%)' }} />

      {/* ─────── Main content ─────── */}
      <div className="shell relative z-10 grid flex-1 items-center gap-12 lg:grid-cols-[0.45fr_0.55fr] lg:gap-8">

        {/* ══════════ LEFT CONTENT ══════════ */}
        <div className="flex flex-col items-start pt-10 lg:pt-0">

          {/* Badge */}
          <div className="hero-rise inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 pr-5 shadow-lg backdrop-blur-md">
            <span className="text-[14px]">👋</span>
            <span className="text-[13px] font-semibold text-slate-300 tracking-wide">{greeting}</span>
          </div>

          {/* Name */}
          <h1 className="hero-rise hero-rise-1 mt-6 text-[56px] font-black leading-[1.05] tracking-[-0.03em] sm:text-[72px] lg:text-[84px]">
            <span className="text-white">{headingLine1}</span>
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-violet-400 bg-clip-text text-transparent">
              {headingLine2}
            </span>
          </h1>

          {/* Role */}
          <p className="hero-rise hero-rise-2 mt-4 text-[18px] font-bold tracking-wide text-indigo-300 sm:text-[20px]">
            {subtitle}
          </p>

          {/* Description */}
          <p className="hero-rise hero-rise-3 mt-6 max-w-[480px] text-[15px] leading-[1.7] text-slate-400 sm:text-[16px]">
            {description}
          </p>

          {/* CTAs */}
          <div className="hero-rise hero-rise-4 mt-8 flex flex-wrap items-center gap-4">
            {/* Primary */}
            <ScrollToButton
              targetId="projects"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)]"
            >
              <span className="relative">{primaryButtonText}</span>
              <ArrowRight className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.5} />
            </ScrollToButton>

            {/* Secondary */}
            <ButtonLink
              href={secondaryButtonUrl ?? site.resumeUrl}
              download
              variant="outline"
              size="lg"
              className="rounded-xl border border-white/10 bg-white/5 px-7 py-3.5 text-[15px] font-bold text-white backdrop-blur-sm hover:bg-white/10 hover:text-white transition-colors"
            >
              <Download className="h-4 w-4" strokeWidth={2.5} />
              {secondaryButtonText}
            </ButtonLink>
          </div>

          {/* Social icons */}
          <div className="hero-rise hero-rise-5 mt-10 flex items-center gap-4 border-t border-white/10 pt-8">
            <SocialLinks
              links={socialLinks}
              className="[&_a]:border-white/10 [&_a]:bg-white/5 [&_a]:text-slate-400 [&_a:hover]:border-indigo-500/50 [&_a:hover]:bg-indigo-500/20 [&_a:hover]:text-indigo-300"
            />
          </div>
        </div>

        {/* ══════════ RIGHT VISUAL ══════════ */}
        <div className="relative flex h-[500px] w-full items-center justify-center lg:h-[600px]">
          <HeroVisualPanel />
        </div>
      </div>
    </div>
  );
}
