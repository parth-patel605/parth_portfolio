'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import { cn } from '@/lib/utils';

const FALLBACK_IMAGE = '/projects/portfolio-website.svg';
const SWIPE_THRESHOLD = 60;

/**
 * Large image + prev/next + thumbnail strip, with keyboard arrows and touch
 * swipe. Self-contained so the detail page can render it only when a project
 * actually has gallery images.
 */
export function ProjectGallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [broken, setBroken] = useState<Set<number>>(new Set());
  const reduced = useReducedMotion();
  const count = images.length;

  const go = useCallback(
    (next: number) => {
      if (count <= 1) return;
      setDirection(next > index || (index === count - 1 && next === 0) ? 1 : -1);
      setIndex(((next % count) + count) % count);
    },
    [count, index],
  );

  const prev = useCallback(() => go(index - 1), [go, index]);
  const next = useCallback(() => go(index + 1), [go, index]);

  useEffect(() => {
    if (count <= 1) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [count, prev, next]);

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -SWIPE_THRESHOLD) next();
    else if (info.offset.x > SWIPE_THRESHOLD) prev();
  }

  if (count === 0) return null;

  const src = broken.has(index) ? FALLBACK_IMAGE : images[index];

  return (
    <div>
      {/* Large image */}
      <div
        className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-black/5 bg-slate-100 dark:border-white/10 dark:bg-slate-800"
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title} screenshots`}
      >
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={index}
            custom={direction}
            drag={count > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={onDragEnd}
            initial={reduced ? { opacity: 0 } : { x: direction >= 0 ? 60 : -60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { x: direction >= 0 ? -60 : 60, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={src}
              alt={`${title} — screenshot ${index + 1} of ${count}`}
              fill
              sizes="(max-width: 1024px) 100vw, 900px"
              className="object-cover"
              priority={index === 0}
              onError={() => setBroken((prevSet) => new Set(prevSet).add(index))}
            />
          </motion.div>
        </AnimatePresence>

        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous screenshot"
              className="icon-btn absolute left-3 top-1/2 z-10 -translate-y-1/2 bg-black/50 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 hover:!bg-black/70 sm:opacity-70"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next screenshot"
              className="icon-btn absolute right-3 top-1/2 z-10 -translate-y-1/2 bg-black/50 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 hover:!bg-black/70 sm:opacity-70"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-3 right-3 z-10 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              {index + 1} / {count}
            </div>
          </>
        ) : null}
      </div>

      {/* Thumbnail strip */}
      {count > 1 ? (
        <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {images.map((url, i) => (
            <button
              key={`${i}-${url}`}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show screenshot ${i + 1}`}
              aria-current={i === index}
              className={cn(
                'relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200',
                i === index
                  ? 'border-violet-500 shadow-[0_0_0_2px_rgba(139,92,246,0.3)]'
                  : 'border-transparent opacity-60 hover:opacity-100',
              )}
            >
              {broken.has(i) ? (
                <div className="grid h-full w-full place-items-center bg-slate-200 dark:bg-slate-700">
                  <ImageOff className="h-4 w-4 text-slate-400" />
                </div>
              ) : (
                <Image
                  src={url}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                  onError={() => setBroken((prevSet) => new Set(prevSet).add(i))}
                />
              )}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
