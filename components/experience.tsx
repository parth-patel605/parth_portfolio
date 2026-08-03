// Server Component. The only client-side code here was a framer-motion
// `whileHover={{ x: 5 }}` on the card, which is a plain 5px translate on
// hover — CSS does that natively. Swapping it for `hover:translate-x-[5px]`
// with a matching 200ms ease-out keeps the motion identical while removing
// framer-motion, this markup and the static experience data from the client
// bundle. The transition is on `transform` and `colors` only, so it still
// composites on the GPU and triggers no layout.
import { experience as staticExperience } from '@/data/experience';
import type { ExperienceEntry } from '@/data/experience';
import { SectionHeading } from './ui/section-heading';
import { Reveal, RevealGroup, RevealItem } from './ui/reveal';

export function Experience({ items }: { items?: ExperienceEntry[] } = {}) {
  const experience = items ?? staticExperience;
  return (
    <section id="experience" className="section relative overflow-hidden py-16 sm:py-24">
      <div className="shell relative z-10">
        
        <SectionHeading 
          eyebrow="My Journey" 
          title="Work Experience" 
        />
        <Reveal delay={0.1}>
          <p className="mt-4 text-[14px] text-slate-500 dark:text-slate-400">
            Building products and solving real-world problems.
          </p>
        </Reveal>

        <div className="mt-16 max-w-3xl">
          <div className="relative">
            {/* Vertical Line */}
            <div 
              className="absolute bottom-0 left-[11px] top-4 w-[2px] bg-indigo-500/20 dark:bg-indigo-500/30"
              aria-hidden
            />
            
            <RevealGroup as="ol" stagger={0.15}>
              {experience.map((item, i) => (
                <RevealItem key={item.title} as="li" className="relative pl-12 pb-12 last:pb-0">
                  {/* Glowing Dot */}
                  <div className="absolute left-0 top-1.5 flex h-6 w-6 items-center justify-center">
                    <span className="absolute h-3 w-3 rounded-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.6)]" />
                    {i === 0 && (
                      <span className="absolute h-3 w-3 animate-ping rounded-full bg-indigo-400 opacity-75" />
                    )}
                  </div>

                  {/* Content Card */}
                  <div
                    className="group rounded-2xl border border-black/5 bg-white/40 p-6 shadow-sm backdrop-blur-sm transition-[transform,background-color,border-color] duration-200 ease-out hover:translate-x-[5px] hover:bg-white/60 motion-reduce:transition-none motion-reduce:hover:translate-x-0 dark:border-white/5 dark:bg-[#0a0f25]/40 dark:hover:bg-[#0a0f25]/60"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <h3 className="text-[18px] font-bold text-slate-800 transition-colors group-hover:text-indigo-600 dark:text-slate-100 dark:group-hover:text-indigo-400">
                        {item.title}
                      </h3>
                      <span className="text-[13px] font-semibold text-indigo-500 dark:text-indigo-400">
                        {item.period}
                      </span>
                    </div>
                    
                    <p className="mt-4 text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </div>

      </div>
    </section>
  );
}
