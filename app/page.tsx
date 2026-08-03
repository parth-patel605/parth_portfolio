import { Navbar } from '@/components/navbar';
import { Hero } from '@/components/hero';
import { About } from '@/components/about';
import { Projects } from '@/components/projects';
import { Skills } from '@/components/skills';
import { Experience } from '@/components/experience';
import { Education } from '@/components/education';
import { Testimonials } from '@/components/testimonials';
import { Contact } from '@/components/contact';
import { Footer } from '@/components/footer';
import { BackToTop } from '@/components/back-to-top';
import {
  getAbout,
  getAboutStats,
  getCertificates,
  getEducation,
  getExperience,
  getHero,
  getProjects,
  getSkills,
  getSocialLinks,
  getTestimonials,
} from '@/lib/queries/portfolio';
import type { Project, ProjectCategory } from '@/data/projects';
import type { ExperienceEntry } from '@/data/experience';
import type { Testimonial } from '@/data/testimonials';

/**
 * Server Component. Content is read on the server and handed to the existing
 * client components as props — no visual change, only a new data source.
 *
 * This page is prerendered and served from the route cache. It used to be
 * `force-dynamic`, which meant all 11 Supabase queries below re-ran on every
 * single request — measured at ~250ms of the TTFB, paid by every visitor, to
 * return bytes that had not changed since the last admin edit.
 *
 * Freshness is preserved by invalidation rather than by disabling the cache:
 * every write in lib/mutations/actions.ts already calls `revalidatePath('/')`,
 * so an admin edit is still live on the very next request. The time-based
 * window below is only a backstop in case a future mutation forgets to.
 *
 * This works only because the queries no longer read cookies — see
 * lib/supabase/public.ts.
 */
export const revalidate = 3600;

export default async function HomePage() {
  // One round trip each, in parallel.
  const [hero, about, aboutStats, projects, skills, experience, testimonials, socials, education, certificates] =
    await Promise.all([
    getHero(),
    getAbout(),
    getAboutStats(),
    getProjects(),
    getSkills(),
    getExperience(),
    getTestimonials(),
    getSocialLinks(),
    getEducation(),
    getCertificates(),
  ]);

  // Map database shapes onto the props the existing components already expect.
  const projectItems: Project[] = projects.map((p) => ({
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
  }));

  const experienceItems: ExperienceEntry[] = experience.map((e) => ({
    period: e.period,
    title: e.company ? `${e.title} · ${e.company}` : e.title,
    description: e.description,
  }));

  const testimonialItems: Testimonial[] = testimonials.map((t) => ({
    quote: t.quote,
    name: t.name,
    role: t.role,
    avatar: t.avatar,
    rating: t.rating,
    placeholder: t.placeholder,
  }));

  // TechIcon falls back to a generated monogram, so a skill added from the
  // dashboard renders correctly even with no bundled SVG for it.
  const skillItems = skills.map((s) => ({ name: s.name, icon: s.icon }));

  return (
    <>
      <Navbar />
      <main id="main">
        <section id="home" className="scroll-mt-[var(--nav-h)]">
          <Hero
            greeting={`${hero.greeting} ${hero.headingLine1}`.trim()}
            headingLine1={hero.headingLine1}
            headingLine2={hero.headingLine2}
            subtitle={hero.subtitle}
            description={hero.description}
            primaryButtonText={hero.primaryButtonText}
            secondaryButtonText={hero.secondaryButtonText}
            secondaryButtonUrl={hero.secondaryButtonUrl}
            socialLinks={socials}
          />
        </section>
        <About
          headlineLine1={about.headlineLine1}
          headlineLine2={about.headlineLine2}
          headlineHighlight={about.headlineHighlight}
          description={about.description}
          imageUrl={about.imageUrl}
          stats={aboutStats.map((s) => ({ value: s.value, label: s.label }))}
        />
        <Projects items={projectItems} />
        <Skills items={skillItems} />
        <Experience items={experienceItems} />
        <Education education={education} certificates={certificates} />
        <Testimonials items={testimonialItems} />
        <Contact links={socials} />
      </main>
      <Footer socialLinks={socials} />
      <BackToTop />
    </>
  );
}
