'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  Building2,
  CalendarDays,
  GraduationCap,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import type { CertificateContent, EducationContent } from '@/lib/queries/portfolio';
import { cn } from '@/lib/utils';
import { SectionHeading } from './ui/section-heading';
import { Reveal } from './ui/reveal';
import { CertificateViewer } from './certificate-viewer';

/** The filter rail. "All" is synthesised; the rest match the admin's category select. */
const CATEGORIES = [
  'All',
  'Programming',
  'AI',
  'Python',
  'Web Development',
  'Cloud',
  'Cyber Security',
  'Database',
  'College',
  'Other',
] as const;

function formatIssued(value: string | null) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
}

export function Education({
  education,
  certificates = [],
}: {
  education?: EducationContent | null;
  certificates?: CertificateContent[];
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [openAt, setOpenAt] = useState<number | null>(null);

  // Only offer filters that actually match something, so the rail never
  // contains a button that yields an empty grid.
  const activeCategories = useMemo(() => {
    const present = new Set(certificates.map((c) => c.category).filter(Boolean));
    return CATEGORIES.filter((c) => c === 'All' || present.has(c));
  }, [certificates]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return certificates.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (!q) return true;
      return [c.title, c.issuer, c.category, ...c.skills].join(' ').toLowerCase().includes(q);
    });
  }, [certificates, query, category]);

  const hasEducation = Boolean(education && (education.collegeName || education.degree));
  if (!hasEducation && certificates.length === 0) return null;

  return (
    <section id="certificates" className="section relative overflow-hidden py-16 sm:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-10%] top-1/4 h-[460px] w-[460px] rounded-full opacity-30 blur-[110px]"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.28) 0%, transparent 70%)' }}
      />

      <div className="shell relative z-10">
        <SectionHeading eyebrow="Education & Certifications" title="Learning & Credentials" />
        <Reveal delay={0.1}>
          <p className="mt-4 text-[14px] text-slate-500 dark:text-slate-400">
            Where I study, and the certifications I&apos;ve earned along the way.
          </p>
        </Reveal>

        {/* ══════════ Education card ══════════ */}
        {hasEducation && education ? (
          <Reveal delay={0.15}>
            <div className="mt-12 rounded-2xl border border-black/5 bg-white/40 p-6 shadow-sm backdrop-blur-sm dark:border-white/5 dark:bg-[#0a0f25]/40 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
                {/* Logo, or a monogram tile when none is uploaded */}
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-black/5 bg-white dark:border-white/10 dark:bg-white/5">
                  {education.logoUrl ? (
                    <Image
                      src={education.logoUrl}
                      alt={education.collegeName || 'College logo'}
                      fill
                      sizes="64px"
                      className="object-contain p-1.5"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center">
                      <GraduationCap className="h-7 w-7 text-indigo-500 dark:text-indigo-400" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[19px] font-bold text-slate-800 dark:text-slate-100 sm:text-[21px]">
                        {education.degree || education.collegeName}
                      </h3>
                      {education.branch ? (
                        <p className="mt-0.5 text-[14px] font-semibold text-indigo-600 dark:text-indigo-400">
                          {education.branch}
                        </p>
                      ) : null}
                    </div>
                    {education.startYear || education.endYear ? (
                      <span className="shrink-0 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[12px] font-bold text-indigo-600 dark:text-indigo-300">
                        {[education.startYear, education.endYear].filter(Boolean).join(' – ')}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-slate-600 dark:text-slate-400">
                    {education.collegeName ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {education.collegeName}
                      </span>
                    ) : null}
                    {education.university && education.university !== education.collegeName ? (
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                        {education.university}
                      </span>
                    ) : null}
                    {education.location ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {education.location}
                      </span>
                    ) : null}
                  </div>

                  {education.cgpa || education.semester ? (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {education.cgpa ? <Stat label="CGPA" value={education.cgpa} /> : null}
                      {education.semester ? <Stat label="Semester" value={education.semester} /> : null}
                    </div>
                  ) : null}

                  {education.description ? (
                    <p className="mt-4 text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {education.description}
                    </p>
                  ) : null}

                  {education.achievements.length > 0 ? (
                    <List icon={<Award className="h-3.5 w-3.5" />} title="Achievements" items={education.achievements} />
                  ) : null}
                  {education.activities.length > 0 ? (
                    <List icon={<Sparkles className="h-3.5 w-3.5" />} title="Activities" items={education.activities} />
                  ) : null}
                </div>
              </div>
            </div>
          </Reveal>
        ) : null}

        {/* ══════════ Certificates ══════════ */}
        {certificates.length > 0 ? (
          <div className="mt-16">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <Reveal>
                <h3 className="text-[22px] font-black text-ink sm:text-[26px]">
                  Professional Certifications
                </h3>
                <p className="mt-2 text-[13.5px] text-slate-500 dark:text-slate-400">
                  {certificates.length} credential{certificates.length === 1 ? '' : 's'} earned.
                </p>
              </Reveal>

              <Reveal delay={0.1} className="shrink-0 md:w-[260px]">
                <div className="relative">
                  <Search
                    aria-hidden
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search certificates…"
                    aria-label="Search certificates by name, issuer or category"
                    className="field w-full pl-9"
                  />
                </div>
              </Reveal>
            </div>

            {activeCategories.length > 2 ? (
              <Reveal delay={0.15}>
                <div
                  role="tablist"
                  aria-label="Filter certificates by category"
                  className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2"
                >
                  {activeCategories.map((c) => {
                    const isActive = category === c;
                    return (
                      <button
                        key={c}
                        role="tab"
                        type="button"
                        aria-selected={isActive}
                        onClick={() => setCategory(c)}
                        className={cn(
                          'relative shrink-0 rounded-full px-4 py-2 text-[12px] font-bold tracking-wide transition-all duration-300',
                          isActive
                            ? 'text-white'
                            : 'bg-black/5 text-slate-600 hover:bg-black/10 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-200',
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="certificate-filter-pill"
                            className="absolute inset-0 rounded-full bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.5)] dark:bg-indigo-500"
                            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                          />
                        )}
                        <span className="relative z-10">{c}</span>
                      </button>
                    );
                  })}
                </div>
              </Reveal>
            ) : null}

            {/*
              4 / 2 / 1 columns.

              Deliberately a plain <ul>, not motion.ul with `layout`: shared
              layout tracking measures the container and every child on each
              render, and that cost is paid on mount as well as on filtering.
              The grid only reflows when the filter changes, and AnimatePresence
              still animates cards in and out, so the visible behaviour is the
              same without the per-render measurement.
            */}
            <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((c, i) => (
                  <motion.li
                    key={c.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.32, delay: Math.min(i, 7) * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <CertificateCard
                      certificate={c}
                      onOpen={() => setOpenAt(certificates.findIndex((x) => x.id === c.id))}
                    />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>

            {visible.length === 0 ? (
              <p className="mt-10 text-center text-sm text-slate-500 dark:text-slate-400">
                No certificates match that search.
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <AnimatePresence>
        {openAt !== null ? (
          <CertificateViewer
            items={certificates}
            index={openAt}
            onIndexChange={setOpenAt}
            onClose={() => setOpenAt(null)}
          />
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-black/5 bg-black/[0.03] px-3.5 py-2 dark:border-white/5 dark:bg-white/5">
      <p className="text-[10.5px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 text-[15px] font-black text-slate-800 dark:text-slate-100">{value}</p>
    </div>
  );
}

function List({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <div className="mt-5">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <span className="text-indigo-500 dark:text-indigo-400">{icon}</span>
        {title}
      </p>
      <ul className="mt-2 space-y-1.5">
        {items.map((item) => (
          <li
            key={item}
            className="flex gap-2 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-400"
          >
            <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-indigo-500/60" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CertificateCard({
  certificate,
  onOpen,
}: {
  certificate: CertificateContent;
  onOpen: () => void;
}) {
  const [broken, setBroken] = useState(false);
  const issued = formatIssued(certificate.issueDate);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/5 bg-white/50 shadow-sm backdrop-blur-md transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_rgba(99,102,241,0.13)] dark:border-white/10 dark:bg-[#0a0f25]/50">
      <button
        type="button"
        onClick={onOpen}
        // The overlay below reads "View Certificate", so the accessible name
        // has to start with that exact phrase — WCAG 2.5.3 requires the
        // visible label to be contained in the accessible name, otherwise
        // voice-control users saying "View Certificate" cannot target it.
        aria-label={`View Certificate: ${certificate.title}`}
        className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800"
      >
        <Image
          src={broken ? '/projects/portfolio-website.svg' : certificate.thumbnail}
          alt={certificate.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          loading="lazy"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          onError={() => setBroken(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        {/* No trailing arrow glyph: this is the button's visible label, and
            WCAG 2.5.3 requires it to appear verbatim inside the accessible
            name. An arrow in the text but not in the aria-label is exactly
            the mismatch that breaks voice control. */}
        <span className="absolute inset-x-0 bottom-0 translate-y-2 p-3 text-[12px] font-bold text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          View Certificate
        </span>
      </button>

      {/* Outside the button on purpose. Nested inside, its text became part
          of the button's visible label, so the label no longer matched the
          accessible name (WCAG 2.5.3) — which is why only the featured cards
          failed that check. It is a status marker, not part of the action.
          Position is unchanged: the button starts at the card's top-left. */}
      {certificate.featured ? (
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
          Featured
        </span>
      ) : null}

      <div className="flex flex-1 flex-col p-4">
        {certificate.category ? (
          <span className="self-start rounded-md bg-indigo-500/10 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            {certificate.category}
          </span>
        ) : null}

        <h4 className="mt-2 line-clamp-2 text-[14.5px] font-bold leading-snug text-slate-800 transition-colors group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
          {certificate.title}
        </h4>

        <div className="mt-1.5 space-y-1 text-[12px] text-slate-500 dark:text-slate-400">
          {certificate.issuer ? (
            <p className="flex items-center gap-1.5 truncate">
              <Building2 className="h-3 w-3 shrink-0 text-slate-400" />
              {certificate.issuer}
            </p>
          ) : null}
          {issued ? (
            <p className="flex items-center gap-1.5">
              <CalendarDays className="h-3 w-3 shrink-0 text-slate-400" />
              {issued}
            </p>
          ) : null}
        </div>

        {certificate.description ? (
          <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-400">
            {certificate.description}
          </p>
        ) : null}

        {certificate.skills.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {certificate.skills.slice(0, 3).map((s) => (
              <li
                key={s}
                className="rounded-md border border-black/5 bg-black/5 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              >
                {s}
              </li>
            ))}
            {certificate.skills.length > 3 ? (
              <li className="px-1 py-0.5 text-[10px] font-semibold text-slate-400">
                +{certificate.skills.length - 3}
              </li>
            ) : null}
          </ul>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <button
            type="button"
            onClick={onOpen}
            className="text-[12.5px] font-bold text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            View Certificate
          </button>
          {certificate.verificationUrl ? (
            <a
              href={certificate.verificationUrl}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`Verify ${certificate.title}`}
              className="text-slate-400 transition-colors hover:text-emerald-500 dark:text-slate-500"
            >
              <BadgeCheck className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
