// Server Component. This holds no state, no effects and no event handlers —
// it was only marked 'use client' by association with the animated children it
// renders. Reveal/RevealGroup/RevealItem and AboutImageCard stay client
// components and still work exactly as before; a server parent may render a
// client child. Dropping the directive keeps this markup, and the four lucide
// icons below, out of the browser bundle entirely.
import { Code, User, Calendar, Smile } from 'lucide-react';
import { SectionHeading } from './ui/section-heading';
import { Reveal, RevealGroup, RevealItem } from './ui/reveal';
import { AboutImageCard } from './about-image-card';

const DEFAULT_STATS = [
  { value: '75+', label: 'Projects Completed' },
  { value: '25+', label: 'Happy Clients' },
  { value: '1.5+', label: 'Years Experience' },
  { value: '100%', label: 'Client Satisfaction' },
];

export type AboutProps = {
  /** Heading line 1, line 2, and the gradient-highlighted phrase — all from the CMS. */
  headlineLine1?: string;
  headlineLine2?: string;
  headlineHighlight?: string;
  description?: string;
  stats?: { value: string; label: string }[];
  /** Uploaded from the dashboard; null renders the monogram fallback. */
  imageUrl?: string | null;
};

export function About({
  headlineLine1,
  headlineLine2,
  headlineHighlight,
  description,
  stats,
  imageUrl,
}: AboutProps = {}) {
  const STATS = stats ?? DEFAULT_STATS;

  return (
    <section id="about" className="section relative overflow-hidden py-16 sm:py-24 lg:py-32">
      {/* Background glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute left-[-10%] top-1/4 h-[500px] w-[500px] rounded-full opacity-40 blur-[100px] block dark:hidden"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)' }} />
        <div className="absolute left-[-10%] top-1/4 h-[500px] w-[500px] rounded-full opacity-30 blur-[120px] hidden dark:block"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.25) 0%, transparent 70%)' }} />
      </div>

      <div className="shell relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          
          {/* ── Left Column: Text & Stats ── */}
          <div className="flex flex-col items-start">
            {/* Every string here comes from the CMS. The line break is only
                emitted when there is a first line to break after, so a
                one-line heading does not start with an empty row. */}
            <SectionHeading
              eyebrow="About Me"
              title={
                <>
                  {headlineLine1}
                  {headlineLine1 && (headlineLine2 || headlineHighlight) ? <br /> : null}
                  {headlineLine2}
                  {headlineLine2 && headlineHighlight ? ' ' : null}
                  {headlineHighlight ? (
                    <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-400">
                      {headlineHighlight}
                    </span>
                  ) : null}
                </>
              }
            />

            <Reveal delay={0.1}>
              {/* No fallback copy here on purpose: the CMS is the only source
                  of this text, and lib/queries/portfolio.ts already supplies
                  a value when the database is unreachable. */}
              <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-slate-600 dark:text-slate-400 sm:text-[16px]">
                {description}
              </p>
            </Reveal>

            {/* Stats Row */}
            <RevealGroup className="mt-10 flex flex-col gap-8" stagger={0.1} delay={0.2}>
              <div className="flex flex-wrap gap-8 sm:gap-12">
                {STATS.slice(0, 3).map((stat, i) => {
                  const Icon = i === 0 ? Code : i === 1 ? User : Calendar;
                  return (
                    <RevealItem key={stat.label}>
                      <div className="flex flex-col">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-400/5 text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.1)]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="text-3xl font-black tracking-tight text-slate-800 dark:text-slate-100 sm:text-4xl">
                          {stat.value}
                        </span>
                        <span className="mt-1 text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                          {stat.label}
                        </span>
                      </div>
                    </RevealItem>
                  );
                })}
              </div>

              {STATS.length > 3 && (
                <RevealItem>
                  <div className="inline-flex max-w-sm items-center gap-5 rounded-2xl border border-violet-400/20 bg-violet-400/5 p-4 pr-10 shadow-[0_0_15px_rgba(139,92,246,0.1)]">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-400/10 bg-violet-500/10 text-violet-300">
                      <Smile className="h-6 w-6" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-3xl font-black tracking-tight text-slate-800 dark:text-slate-100 sm:text-4xl">
                        {STATS[3].value}
                      </span>
                      <span className="mt-1 text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                        {STATS[3].label}
                      </span>
                    </div>
                  </div>
                </RevealItem>
              )}
            </RevealGroup>
          </div>

          {/* ── Right Column: Floating Glowing Card ── */}
          <Reveal delay={0.3} className="relative flex justify-center lg:justify-end">
            <AboutImageCard src={imageUrl ?? null} alt="Parth Patel" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

