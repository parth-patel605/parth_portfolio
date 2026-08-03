import type { Metadata } from 'next';
import Image from 'next/image';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { Github, Globe, Layers, Monitor, Tag, Clock, CalendarDays, GitBranch } from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { BackToTop } from '@/components/back-to-top';
import { TagList, ProjectListCard } from '@/components/project-card';
import { ProjectGallery } from '@/components/project-gallery';
import { ButtonLink } from '@/components/ui/button';
import { Reveal } from '@/components/ui/reveal';
import { getProjectBySlug, getProjects, getRelatedProjects, getSocialLinks } from '@/lib/queries/portfolio';
import { formatDate } from '@/lib/utils';
import type { Project, ProjectCategory } from '@/data/projects';

/**
 * Prerendered per slug and revalidated on demand, same policy as `/`.
 * `revalidatePath('/projects/[slug]', 'page')` in the projects mutation covers
 * every slug in one call, so an admin edit is live on the next request.
 */
export const revalidate = 3600;

type Params = { slug: string };

/**
 * Builds every visible project page at build time instead of on first request.
 *
 * `dynamicParams` stays at its default of true, so a project added from the
 * dashboard after a deploy is still rendered on demand (and then cached) —
 * this only front-loads the ones that already exist.
 */
export async function generateStaticParams(): Promise<Params[]> {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

/**
 * `notFound()` here — not just `return {}` — short-circuits before the page
 * component runs at all for a missing/hidden slug, so there is only one
 * fetch instead of two for the common "bad link" case.
 *
 * Deliberately NOT wrapped in a route-level loading.tsx: that would Suspense
 * the whole page body, which forces Next to commit a 200 status before this
 * async work resolves — a notFound() call afterwards can still render the
 * not-found UI, but the response is stuck at 200. Keeping the existence
 * check un-Suspended is what makes the 404 status real. (The one genuinely
 * slower piece, Related Projects, gets its own scoped Suspense boundary
 * further down instead.)
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const description = project.shortDescription || project.description || undefined;

  return {
    title: project.title,
    description,
    // Self-referencing canonical: the same project is reachable with tracking
    // query strings from shares, and without this each variant looks like a
    // separate page to a crawler.
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: 'article',
      url: `/projects/${project.slug}`,
      title: project.title,
      description,
      images: [{ url: project.image }],
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description,
      images: [project.image],
    },
  };
}

/** Same shape ProjectListCard already renders on the homepage grid. */
function toCardProject(p: { slug: string; title: string; description: string; tags: string[]; category: string; image: string; github: string | null; live: string | null; featured: boolean }): Project {
  return {
    slug: p.slug,
    title: p.title,
    description: p.description,
    tags: p.tags,
    categories: [p.category as ProjectCategory],
    image: p.image,
    accent: 'blue',
    icon: 'code',
    featured: p.featured,
    github: p.github ?? undefined,
    live: p.live ?? undefined,
  };
}

/**
 * Its own async component, streamed in via Suspense below, rather than
 * awaited alongside the main project fetch. That keeps this second query off
 * the critical path that decides the page's existence/404 status — see the
 * note on generateMetadata above for why that separation matters here.
 */
async function RelatedProjects({ category, slug }: { category: string; slug: string }) {
  const related = await getRelatedProjects(category, slug, 3);
  if (related.length === 0) return null;

  return (
    <section className="section">
      <div className="shell">
        <h2 className="text-[22px] font-black text-ink sm:text-[28px]">Related Projects</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <Reveal key={p.slug}>
              <ProjectListCard project={toCardProject(p)} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function RelatedProjectsSkeleton() {
  return (
    <section className="section">
      <div className="shell">
        <div className="h-7 w-56 animate-pulse rounded-lg bg-slate-200 dark:bg-white/5" />
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="aspect-[16/10] animate-pulse rounded-2xl bg-slate-200 dark:bg-white/5" />
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const [project, socials] = await Promise.all([getProjectBySlug(slug), getSocialLinks()]);
  if (!project) notFound();

  const hasGithub = Boolean(project.github && project.github.trim());
  const hasLive = Boolean(project.live && project.live.trim());

  const infoRows = [
    { label: 'Status', value: project.status, Icon: Clock },
    { label: 'Category', value: project.category, Icon: Tag },
    { label: 'Platform', value: project.platform, Icon: Monitor },
    { label: 'Created', value: project.createdAt ? formatDate(project.createdAt) : null, Icon: CalendarDays },
    { label: 'Last updated', value: project.updatedAt ? formatDate(project.updatedAt) : null, Icon: CalendarDays },
    { label: 'Version', value: project.version, Icon: GitBranch },
  ].filter((r) => r.value);

  return (
    <>
      <Navbar />
      <main id="main">
        {/* ══════════ Hero banner ══════════ */}
        <section className="relative overflow-hidden pt-[calc(var(--nav-h)+32px)]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
            style={{ background: 'radial-gradient(60% 60% at 50% 0%, rgba(124,58,237,0.12) 0%, transparent 100%)' }}
          />
          <div className="shell relative z-10">
            <Reveal>
              <div className="relative aspect-[21/9] w-full overflow-hidden rounded-2xl border border-black/5 bg-slate-100 shadow-lg dark:border-white/10 dark:bg-slate-800 sm:aspect-[3/1]">
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-md backdrop-blur-sm">
                    <Layers className="h-3 w-3" />
                    {project.category}
                  </span>
                  <h1 className="mt-3 max-w-3xl text-[28px] font-black leading-tight text-white sm:text-[40px]">
                    {project.title}
                  </h1>
                  {project.shortDescription ? (
                    <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-slate-200 sm:text-[16px]">
                      {project.shortDescription}
                    </p>
                  ) : null}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section">
          <div className="shell">
            <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
              {/* ══════════ Main column ══════════ */}
              <div className="min-w-0">
                {/* Technologies */}
                {project.tags.length > 0 ? (
                  <Reveal>
                    <h2 className="text-[13px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Technologies Used
                    </h2>
                    <TagList tags={project.tags} />
                  </Reveal>
                ) : null}

                {/* Full description */}
                {project.description ? (
                  <Reveal delay={0.05} className="mt-10">
                    <h2 className="text-[13px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      About This Project
                    </h2>
                    <p className="mt-4 max-w-3xl whitespace-pre-line text-[15px] leading-relaxed text-slate-600 dark:text-slate-400 sm:text-[16px]">
                      {project.description}
                    </p>
                  </Reveal>
                ) : null}

                {/* Gallery */}
                {project.gallery.length > 0 ? (
                  <Reveal delay={0.1} className="mt-10">
                    <h2 className="text-[13px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Project Gallery
                    </h2>
                    <div className="mt-4">
                      <ProjectGallery images={project.gallery} title={project.title} />
                    </div>
                  </Reveal>
                ) : null}

                {/* Buttons */}
                {hasGithub || hasLive ? (
                  <Reveal delay={0.15} className="mt-10 flex flex-wrap gap-4">
                    {hasGithub ? (
                      <ButtonLink
                        href={project.github as string}
                        target="_blank"
                        rel="noreferrer noopener"
                        variant="outline"
                        size="lg"
                      >
                        <Github className="h-4 w-4" />
                        GitHub Repository
                      </ButtonLink>
                    ) : null}
                    {hasLive ? (
                      <ButtonLink
                        href={project.live as string}
                        target="_blank"
                        rel="noreferrer noopener"
                        variant="primary"
                        size="lg"
                      >
                        <Globe className="h-4 w-4" />
                        Live Demo
                      </ButtonLink>
                    ) : null}
                  </Reveal>
                ) : null}
              </div>

              {/* ══════════ Info card ══════════ */}
              {infoRows.length > 0 ? (
                <Reveal delay={0.1} className="lg:sticky lg:top-[calc(var(--nav-h)+24px)] lg:self-start">
                  <div className="rounded-2xl border border-black/5 bg-white/40 p-6 shadow-sm backdrop-blur-sm dark:border-white/5 dark:bg-[#0a0f25]/40">
                    <h3 className="text-[15px] font-bold text-slate-800 dark:text-slate-100">
                      Project Information
                    </h3>
                    <dl className="mt-4 divide-y divide-black/5 dark:divide-white/5">
                      {infoRows.map(({ label, value, Icon }) => (
                        <div key={label} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                          <dt className="flex items-center gap-2 text-[12.5px] font-medium text-slate-500 dark:text-slate-400">
                            <Icon className="h-3.5 w-3.5" />
                            {label}
                          </dt>
                          <dd className="truncate text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </Reveal>
              ) : null}
            </div>
          </div>
        </section>

        {/* ══════════ Related projects ══════════ */}
        <Suspense fallback={<RelatedProjectsSkeleton />}>
          <RelatedProjects category={project.category} slug={project.slug} />
        </Suspense>
      </main>
      <Footer socialLinks={socials} />
      <BackToTop />
    </>
  );
}
