'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Quote, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { testimonials as staticTestimonials } from '@/data/testimonials';
import type { Testimonial } from '@/data/testimonials';
import { SectionHeading } from './ui/section-heading';
import { RevealGroup, RevealItem } from './ui/reveal';

const FALLBACK_AVATAR = '/avatars/avatar-1.svg';

function Rating({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`Rated ${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          className="h-3.5 w-3.5"
          strokeWidth={1.6}
          style={i < value
            ? { fill: '#fbbf24', color: '#fbbf24', filter: 'drop-shadow(0 0 4px rgba(251,191,36,0.7))' }
            : { fill: 'transparent', color: 'rgba(156,163,175,0.4)' } // slate-400
          }
        />
      ))}
    </div>
  );
}

function TestimonialCard({ testimonial, index }: { testimonial: Testimonial; index: number }) {
  // Catches an avatar URL that was valid when saved but 404s at render time
  // (deleted from Storage, moved buckets) — a src fallback alone can't.
  const [broken, setBroken] = useState(false);
  const avatarSrc = broken ? FALLBACK_AVATAR : testimonial.avatar;

  return (
    <motion.figure
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-black/5 bg-white/40 p-6 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:bg-white/60 hover:shadow-[0_20px_40px_rgba(99,102,241,0.1)] dark:border-white/5 dark:bg-[#0a0f25]/40 dark:hover:border-indigo-500/30 dark:hover:bg-[#0a0f25]/60 dark:hover:shadow-[0_20px_40px_rgba(99,102,241,0.15)]"
    >
      {testimonial.placeholder ? (
        <span className="absolute right-4 top-4 z-10 rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-600 dark:text-amber-400">
          Sample
        </span>
      ) : null}

      {/* Quote icon */}
      <Quote
        aria-hidden
        className="h-8 w-8 text-indigo-500/20 transition-colors group-hover:text-indigo-500/40 dark:text-indigo-400/20 dark:group-hover:text-indigo-400/40"
        strokeWidth={1.4}
        fill="currentColor"
      />

      <blockquote className="mt-4 flex-1 text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
        &ldquo;{testimonial.quote}&rdquo;
      </blockquote>

      <figcaption className="mt-6 flex flex-col gap-3">
        <Rating value={testimonial.rating} />
        
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-slate-200 dark:border-slate-700">
            <Image
              src={avatarSrc}
              alt=""
              fill
              sizes="40px"
              className="object-cover"
              onError={() => setBroken(true)}
            />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-[14px] font-bold text-slate-800 dark:text-slate-100">{testimonial.name}</span>
            <span className="block truncate text-[12px] font-semibold text-slate-500 dark:text-slate-400">{testimonial.role}</span>
          </div>
        </div>
      </figcaption>
    </motion.figure>
  );
}

/** `items` comes from Supabase; without it the bundled content renders. */
export function Testimonials({ items }: { items?: Testimonial[] } = {}) {
  const testimonials = items ?? staticTestimonials;
  return (
    <section id="testimonials" className="section relative overflow-hidden py-16 sm:py-24">
      <div className="shell relative z-10">
        <SectionHeading 
          eyebrow="Testimonials" 
          title="What Clients Say" 
        />
        <motion.p 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-4 text-[14px] text-slate-500 dark:text-slate-400"
        >
          Trusted by amazing people and companies.
        </motion.p>

        <RevealGroup as="ul" className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" stagger={0.1}>
          {testimonials.map((t, i) => (
            <RevealItem key={t.name} as="li" className="h-full">
              <TestimonialCard testimonial={t} index={i} />
            </RevealItem>
          ))}
        </RevealGroup>

      </div>
    </section>
  );
}
