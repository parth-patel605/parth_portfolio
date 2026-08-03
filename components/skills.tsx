'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { techStack as staticTechStack } from '@/data/skills';

import { SectionHeading } from './ui/section-heading';
import { Reveal, RevealGroup, RevealItem } from './ui/reveal';
import { TechIcon } from './ui/tech-icons';
import { BrainCircuit } from 'lucide-react';

export type SkillItem = { name: string; icon?: string | null };

export function Skills({ items }: { items?: SkillItem[] } = {}) {
  const techStack: SkillItem[] =
    items ?? staticTechStack.map((n) => ({ name: String(n) }));
  const reduced = useReducedMotion();

  return (
    <section id="skills" className="section relative overflow-hidden py-16 sm:py-24">
      <div className="shell relative z-10">
        
        <SectionHeading 
          eyebrow="My Skills" 
          title="Technologies I Work With" 
        />
        <Reveal delay={0.1}>
          <p className="mt-4 text-[14px] text-slate-500 dark:text-slate-400">
            Always learning and exploring new technologies.
          </p>
        </Reveal>

        <RevealGroup 
          className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" 
          stagger={0.05}
        >
          {techStack.map(({ name, icon }) => (
            <RevealItem key={name}>
              <motion.div
                className="group flex h-[72px] cursor-default items-center gap-4 rounded-2xl border border-black/5 bg-white/50 px-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-white/10 dark:bg-[#0a0f25]/50 dark:hover:border-indigo-500/30 dark:hover:bg-indigo-500/5 dark:hover:shadow-[0_0_20px_rgba(99,102,241,0.15)]"
                whileHover={reduced ? {} : { scale: 1.02 }}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 transition-colors group-hover:bg-white dark:bg-white/5 dark:group-hover:bg-white/10">
                  {name === 'AI / ML' ? (
                    <BrainCircuit className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
                  ) : (
                    <TechIcon name={icon || name} className="h-6 w-6" />
                  )}
                </div>
                <span className="text-[14px] font-bold tracking-wide text-slate-700 transition-colors group-hover:text-indigo-600 dark:text-slate-200 dark:group-hover:text-indigo-400">
                  {name}
                </span>
              </motion.div>
            </RevealItem>
          ))}
        </RevealGroup>

      </div>
    </section>
  );
}
