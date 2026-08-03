'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Hash,
  Minus,
  Plus,
  Share2,
  X,
} from 'lucide-react';
import type { CertificateContent } from '@/lib/queries/portfolio';
import { cn } from '@/lib/utils';

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;
const SWIPE_THRESHOLD = 70;

function formatDate(value: string | null) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
}

/**
 * Fullscreen certificate reader.
 *
 * Zoom is applied as a transform on the image wrapper rather than by swapping
 * a larger source: the file is already full-resolution, so scaling is free and
 * instant. Panning is only enabled once zoomed in — while at 1x the same drag
 * gesture belongs to swipe navigation, and letting both listen at once makes
 * each feel unreliable on touch.
 */
export function CertificateViewer({
  items,
  index,
  onClose,
  onIndexChange,
}: {
  items: CertificateContent[];
  index: number;
  onClose: () => void;
  onIndexChange: (next: number) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const [copied, setCopied] = useState(false);
  const [broken, setBroken] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const item = items[index];
  const count = items.length;
  const zoomed = zoom > 1;

  const go = useCallback(
    (next: number) => {
      if (count < 2) return;
      setZoom(1);
      setBroken(false);
      onIndexChange(((next % count) + count) % count);
    },
    [count, onIndexChange],
  );

  // Escape closes, arrows navigate, +/- zoom, 0 resets.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      switch (e.key) {
        case 'Escape': onClose(); break;
        case 'ArrowLeft': go(index - 1); break;
        case 'ArrowRight': go(index + 1); break;
        case '+': case '=': setZoom((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP)); break;
        case '-': case '_': setZoom((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP)); break;
        case '0': setZoom(1); break;
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, index, onClose]);

  // The page behind must not scroll while this is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  function onDragEnd(_: unknown, info: PanInfo) {
    if (zoomed) return; // panning, not navigating
    if (info.offset.x < -SWIPE_THRESHOLD) go(index + 1);
    else if (info.offset.x > SWIPE_THRESHOLD) go(index - 1);
  }

  async function share() {
    const url = item.verificationUrl || (typeof window !== 'undefined' ? window.location.href : '');
    const payload = { title: item.title, text: `${item.title}${item.issuer ? ` — ${item.issuer}` : ''}`, url };
    try {
      // Native sheet on mobile; clipboard everywhere else.
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share(payload);
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* user dismissed the sheet, or clipboard is blocked — nothing to recover */
    }
  }

  if (!item) return null;
  const issued = formatDate(item.issueDate);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[100] flex flex-col bg-black/92 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} certificate`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* ── Toolbar ── */}
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="truncate text-[14px] font-bold text-white sm:text-[15px]">{item.title}</p>
          {item.issuer ? (
            <p className="truncate text-[12px] text-white/60">{item.issuer}</p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP))}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-11 text-center text-[12px] font-semibold tabular-nums text-white/70">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP))}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"
          >
            <Plus className="h-4 w-4" />
          </button>

          <span className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />

          <a
            href={item.pdfUrl ?? item.image}
            download
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Download certificate"
            className="hidden h-9 w-9 place-items-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 sm:grid"
          >
            <Download className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={share}
            aria-label="Share certificate"
            className="hidden h-9 w-9 place-items-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 sm:grid"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
          </button>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white transition hover:bg-rose-500/30"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ── Stage ── */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 sm:px-14">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={item.id}
            drag={zoomed ? true : count > 1 ? 'x' : false}
            dragConstraints={zoomed ? undefined : { left: 0, right: 0 }}
            dragElastic={zoomed ? 0.05 : 0.18}
            onDragEnd={onDragEnd}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={cn('relative h-full w-full', zoomed ? 'cursor-grab active:cursor-grabbing' : '')}
          >
            <motion.div
              animate={{ scale: zoom }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              className="relative h-full w-full"
            >
              <Image
                src={broken ? '/projects/portfolio-website.svg' : item.image}
                alt={item.title}
                fill
                sizes="100vw"
                priority
                className="select-none object-contain"
                onError={() => setBroken(true)}
                draggable={false}
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous certificate"
              className="absolute left-1 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70 sm:left-3 sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next certificate"
              className="absolute right-1 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70 sm:right-3 sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
      </div>

      {/* ── Details ── */}
      <div className="shrink-0 border-t border-white/10 bg-black/40 px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-white/70">
          {item.issuer ? (
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-white/40" />
              {item.issuer}
            </span>
          ) : null}
          {issued ? (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-white/40" />
              {issued}
            </span>
          ) : null}
          {item.credentialId ? (
            <span className="inline-flex items-center gap-1.5">
              <Hash className="h-3.5 w-3.5 text-white/40" />
              <span className="font-mono">{item.credentialId}</span>
            </span>
          ) : null}
          {item.verificationUrl ? (
            <a
              href={item.verificationUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 font-semibold text-indigo-300 transition hover:text-indigo-200"
            >
              <BadgeCheck className="h-3.5 w-3.5" />
              Verify
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : null}

          {count > 1 ? (
            <span className="ml-auto tabular-nums text-white/50">{index + 1} / {count}</span>
          ) : null}
        </div>

        {/* Download/share live here on small screens, where the toolbar is tight. */}
        <div className="mt-3 flex gap-2 sm:hidden">
          <a
            href={item.pdfUrl ?? item.image}
            download
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-white/10 py-2.5 text-[13px] font-bold text-white transition hover:bg-white/20"
          >
            <Download className="h-4 w-4" />
            Download
          </a>
          <button
            type="button"
            onClick={share}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-white/10 py-2.5 text-[13px] font-bold text-white transition hover:bg-white/20"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
            {copied ? 'Copied' : 'Share'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
