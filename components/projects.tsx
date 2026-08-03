'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { projectFilters, projects as staticProjects } from '@/data/projects';
import type { Project } from '@/data/projects';
import type { ProjectCategory } from '@/data/projects';
import { cn } from '@/lib/utils';
import { SectionHeading } from './ui/section-heading';
import { Reveal } from './ui/reveal';
import { ProjectListCard } from './project-card';

type Filter = 'All' | ProjectCategory;

export function Projects({ items }: { items?: Project[] } = {}) {
  const projects = items ?? staticProjects;
  const [filter, setFilter] = useState<Filter>('All');
  const reduced = useReducedMotion();

  const visible = useMemo(() => {
    if (filter === 'All') {
      // Featured projects lead; display_order (the array's existing order)
      // breaks ties, so a project's position among equally-featured entries
      // never jumps around as the admin edits something unrelated.
      const featuredFirst = [...projects].sort(
        (a, b) => Number(b.featured) - Number(a.featured),
      );
      return featuredFirst.slice(0, 3);
    }
    return projects.filter((p) => p.categories.includes(filter)).slice(0, 3);
  }, [filter, projects]);

  return (
    <section id="projects" className="section relative overflow-hidden py-16 sm:py-24">
      <div className="shell relative z-10">
        
        {/* Header and Filters row */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex-1">
            <SectionHeading 
              eyebrow="My Projects" 
              title="Featured Projects" 
            />
            <Reveal delay={0.1}>
              <p className="mt-4 text-[14px] text-slate-500 dark:text-slate-400">
                Some of my recent work. Built with modern technologies.
              </p>
            </Reveal>
          </div>

          {/* Premium filter pills */}
          <Reveal delay={0.2} className="shrink-0">
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="no-scrollbar flex gap-2 overflow-x-auto pb-2 md:pb-0"
            >
              {projectFilters.map((item) => {
                const isActive = filter === item;
                return (
                  <button
                    key={item}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setFilter(item)}
                    className={cn(
                      'relative shrink-0 rounded-full px-5 py-2 text-[12px] font-bold tracking-wide transition-all duration-300',
                      isActive
                        ? 'text-white'
                        : 'bg-black/5 text-slate-600 hover:bg-black/10 dark:bg-white/5 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-200'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="project-filter-pill"
                        className="absolute inset-0 rounded-full bg-indigo-600 shadow-[0_0_15px_rgba(79,70,229,0.5)] dark:bg-indigo-500"
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                      />
                    )}
                    <span className="relative z-10">{item}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        {/* Projects grid (3 columns) */}
        <motion.ul layout className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((project, index) => (
              <motion.li
                key={project.slug}
                layout
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="h-full"
              >
                <ProjectListCard project={project} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {visible.length === 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-12 text-center text-sm text-slate-500 dark:text-slate-400"
          >
            No projects in this category yet.
          </motion.p>
        )}
      </div>
    </section>
  );
}
