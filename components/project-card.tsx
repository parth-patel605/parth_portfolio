'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Github } from 'lucide-react';
import type { Project } from '@/data/projects';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const FALLBACK_IMAGE = '/projects/portfolio-website.svg';

const accents: Record<Project['accent'], { bg: string; text: string; glow: string; gradient: string }> = {
  blue: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-500',
    glow: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]',
    gradient: 'from-blue-500 to-indigo-600',
  },
  green: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-500',
    glow: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]',
    gradient: 'from-emerald-500 to-teal-600',
  },
  violet: {
    bg: 'bg-violet-500/10',
    text: 'text-violet-500',
    glow: 'hover:shadow-[0_0_30px_rgba(139,92,246,0.15)]',
    gradient: 'from-violet-500 to-purple-600',
  },
  amber: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-500',
    glow: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.15)]',
    gradient: 'from-amber-500 to-orange-600',
  },
};

export function TagList({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2 mt-4">
      {tags.map((tag) => (
        <li key={tag} className="rounded-md border border-black/5 bg-black/5 px-2 py-1 text-[10px] font-semibold tracking-wide text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          {tag}
        </li>
      ))}
    </ul>
  );
}

export function ProjectListCard({ project }: { project: Project }) {
  const accent = accents[project.accent];
  // Covers the case where the URL is well-formed and passed validation at
  // save time, but the object is no longer in Storage (deleted from Media,
  // moved buckets, etc.) — the request 404s at render time, which a src
  // fallback alone can't catch.
  const [broken, setBroken] = useState(false);
  const src = broken ? FALLBACK_IMAGE : project.image;

  return (
    <motion.article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-black/5 bg-white/50 p-4 shadow-lg backdrop-blur-md transition-all duration-500 hover:-translate-y-2 dark:border-white/10 dark:bg-[#0a0f25]/50',
        accent.glow
      )}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Project image */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
        <Image
          src={src}
          alt={`${project.title} preview`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          onError={() => setBroken(true)}
        />
        {/* Overlay gradient */}
        <div className={cn(
          'absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-gradient-to-t from-black/60 to-transparent'
        )} />
        {/* Category badges */}
        <div className="absolute left-3 top-3 flex gap-2">
          {project.categories.map((cat) => (
            <span key={cat} className="rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white shadow-md backdrop-blur-sm">
              {cat}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-5">
        <h3 className={cn("text-lg font-bold text-slate-800 transition-colors duration-300 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400")}>
          {project.title}
        </h3>
        
        <TagList tags={project.tags} />
        
        <p className="mt-4 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400 flex-1">
          {project.description}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-black/5 pt-4 dark:border-white/10">
          <Link
            href={`/projects/${project.slug}`}
            className="flex items-center gap-1.5 text-[12.5px] font-bold text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            View Project <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
          </Link>
          
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${project.title} on GitHub`}
              className="text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300 transition-colors"
            >
              <Github aria-hidden className="h-5 w-5" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
