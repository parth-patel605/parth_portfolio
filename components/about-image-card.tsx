'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

/** Hard cap on pointer-driven translation, in px. */
const PARALLAX_MAX = 6;
/** Hard cap on pointer-driven tilt, in degrees. */
const TILT_MAX = 4;
/** Per-frame easing toward the target. Lower = smoother and lazier. */
const LERP = 0.08;
/** Below this, movement is imperceptible — stop the loop rather than burn frames. */
const EPSILON = 0.01;

/** Ambient dust inside the frame. Positions are fixed so nothing reflows. */
const PARTICLES = [
  { left: '14%', top: '20%', size: 3, delay: '0s',   color: 'rgb(196 181 253 / 0.95)' },
  { left: '82%', top: '30%', size: 2, delay: '1.4s', color: 'rgb(147 197 253 / 0.95)' },
  { left: '24%', top: '70%', size: 2, delay: '2.6s', color: 'rgb(167 139 250 / 0.95)' },
  { left: '76%', top: '78%', size: 3, delay: '0.8s', color: 'rgb(129 140 248 / 0.95)' },
  { left: '50%', top: '12%', size: 2, delay: '2.0s', color: 'rgb(216 180 254 / 0.95)' },
  { left: '10%', top: '48%', size: 2, delay: '3.2s', color: 'rgb(165 180 252 / 0.95)' },
];

/**
 * Portrait profile frame.
 *
 * Layer order, back to front: interior gradient, planet, orbit rings,
 * particles, ambient light, the photo, then the floating tech icons and the
 * breathing border. The photo sits above the scene but below the icons so
 * they read as being *in front of* the subject, which is what gives the
 * composition depth.
 *
 * Transforms are split across three nested elements — parallax (JS), float
 * (CSS), frame (static) — because one element can hold only one `transform`,
 * and combining them on a single node means whichever writes last wins.
 */
export function AboutImageCard({ src, alt }: { src: string | null; alt: string }) {
  const parallaxRef = useRef<HTMLDivElement>(null);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    const node = parallaxRef.current;
    if (!node) return;

    // Skip entirely for touch/coarse pointers, reduced-motion users, and
    // low-core devices — on those the effect is unreachable, unwanted, or an
    // unaffordable frame budget.
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowEnd = (navigator.hardwareConcurrency ?? 8) <= 4;
    if (!finePointer || reduced || lowEnd) return;

    const target = { x: 0, y: 0, rx: 0, ry: 0 };
    const current = { x: 0, y: 0, rx: 0, ry: 0 };
    let frame = 0;
    let running = false;

    const tick = () => {
      let settled = true;
      for (const k of ['x', 'y', 'rx', 'ry'] as const) {
        current[k] += (target[k] - current[k]) * LERP;
        if (Math.abs(target[k] - current[k]) >= EPSILON) settled = false;
      }

      // perspective() must lead, and rotation precede translation, or the
      // frame would orbit rather than tilt in place. One write per frame,
      // compositor-only: no layout, no paint.
      node.style.transform =
        `perspective(1200px) ` +
        `rotateX(${current.rx.toFixed(3)}deg) rotateY(${current.ry.toFixed(3)}deg) ` +
        `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;

      if (settled) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };

    // The frame's centre is cached rather than measured per event.
    // getBoundingClientRect() forces a synchronous layout, and pointermove
    // fires at pointer-rate — reading it there would mean a forced reflow on
    // every mouse movement, which is precisely the cost this effect must not
    // have. It is refreshed on resize and scroll instead, both passive.
    let cx = 0;
    let cy = 0;
    let measuring = false;
    const measure = () => {
      measuring = false;
      const rect = node.getBoundingClientRect();
      cx = rect.left + rect.width / 2;
      cy = rect.top + rect.height / 2;
    };
    // Coalesced into a frame: scroll and resize both fire faster than the
    // screen repaints, and this reads layout. Without the guard the card
    // would force a reflow on every scroll tick.
    const scheduleMeasure = () => {
      if (measuring) return;
      measuring = true;
      requestAnimationFrame(measure);
    };
    measure();

    // Listening on the window rather than the frame keeps motion continuous
    // as the pointer approaches, instead of snapping on enter.
    const onMove = (e: PointerEvent) => {
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth / 2)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight / 2)));

      target.x = nx * PARALLAX_MAX;
      target.y = ny * PARALLAX_MAX;
      // Inverted on X so the frame leans *toward* the cursor — matching the
      // sign makes it look like it is recoiling.
      target.ry = nx * TILT_MAX;
      target.rx = -ny * TILT_MAX;
      start();
    };

    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      target.rx = 0;
      target.ry = 0;
      start();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('scroll', scheduleMeasure);
      cancelAnimationFrame(frame);
    };
  }, []);

  const showImage = Boolean(src) && !broken;

  return (
    <div className="relative flex w-full items-center justify-center py-6">
      {/* ── Large radial glow, behind everything ── */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 grid place-items-center">
        <div
          className="about-aurora h-[420px] w-[420px] rounded-full blur-[90px] lg:h-[560px] lg:w-[560px]"
          style={{
            background:
              'radial-gradient(circle, rgba(139,92,246,0.5) 0%, rgba(79,70,229,0.28) 42%, transparent 72%)',
          }}
        />
      </div>

      {/* ── Parallax wrapper (JS transform) ── */}
      <div ref={parallaxRef} className="relative z-10 will-change-transform">
        {/* ── Float wrapper (CSS transform) ── */}
        <div className="about-float">
          {/* ── Portrait frame ──
               7/9 keeps 280×360 and 448×576 exactly proportional, so the
               composition inside never re-balances between breakpoints.
               min() on the base width stops a 320px viewport overflowing. */}
          <div
            className="relative aspect-[7/9] w-[min(280px,78vw)] overflow-hidden rounded-[32px] border border-violet-400/25 backdrop-blur-xl sm:w-[336px] lg:w-[448px]"
            style={{
              background:
                'linear-gradient(165deg, rgba(26,22,54,0.94) 0%, rgba(14,13,34,0.96) 48%, rgba(8,10,28,0.98) 100%)',
              boxShadow:
                '0 30px 80px -20px rgba(0,0,0,0.6), 0 0 60px -12px rgba(139,92,246,0.45), inset 0 1px 0 rgba(255,255,255,0.07)',
            }}
          >
            {/* ── Interior scene, behind the subject ── */}
            <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
              {/* Glowing planet */}
              <div
                className="about-planet absolute left-1/2 top-[62%] h-[190px] w-[190px] -translate-x-1/2 rounded-full blur-[2px] lg:h-[260px] lg:w-[260px]"
                style={{
                  background:
                    'radial-gradient(circle at 34% 30%, rgba(167,139,250,0.95) 0%, rgba(91,79,214,0.68) 38%, rgba(30,27,75,0.5) 66%, transparent 78%)',
                  boxShadow: '0 0 70px rgba(124,58,237,0.5)',
                }}
              />

              {/* Orbit rings — rotation only */}
              <div className="absolute left-1/2 top-[62%] -translate-x-1/2 -translate-y-1/2">
                <div className="about-orbit h-[260px] w-[260px] rounded-full border border-violet-300/16 lg:h-[360px] lg:w-[360px]" />
              </div>
              <div className="absolute left-1/2 top-[62%] -translate-x-1/2 -translate-y-1/2">
                <div
                  className="about-orbit-slow h-[330px] w-[330px] rounded-full border border-indigo-300/12 lg:h-[450px] lg:w-[450px]"
                  style={{ transform: 'rotate(24deg)' }}
                />
              </div>

              {/* Ambient light from the top-left */}
              <div
                className="absolute -left-1/4 -top-1/4 h-[70%] w-[80%] rounded-full blur-[60px]"
                style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.34) 0%, transparent 70%)' }}
              />

              {/* Dust */}
              {PARTICLES.map((p, i) => (
                <span
                  key={i}
                  className="about-particle absolute rounded-full"
                  style={{
                    left: p.left,
                    top: p.top,
                    width: p.size,
                    height: p.size,
                    background: p.color,
                    boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
                    animationDelay: p.delay,
                  }}
                />
              ))}
            </div>

            {/* ── Subject ── */}
            {showImage ? (
              <Image
                src={src as string}
                alt={alt}
                fill
                // object-cover fills the container completely, matching the rectangular box.
                className="z-10 object-cover"
                sizes="(max-width: 640px) 280px, (max-width: 1024px) 336px, 448px"
                onError={() => setBroken(true)}
                priority={false}
              />
            ) : (
              // Empty state, not a hardcoded photo — nothing ships a default.
              <span
                className="absolute inset-0 z-10 grid place-items-center text-[76px] font-black tracking-tighter lg:text-[104px]"
                style={{ filter: 'drop-shadow(0 0 22px rgba(99,102,241,0.45))' }}
              >
                <span className="bg-gradient-to-br from-indigo-300 to-purple-300 bg-clip-text text-transparent">
                  {'</>'}
                </span>
              </span>
            )}

            {/* ── Floating tech icons removed ── */}

            {/* ── Breathing border ──
                 A separate overlay so the frame's real box-shadow stays
                 static; animating opacity here costs nothing per frame,
                 animating a shadow would repaint the whole card. */}
            <span
              aria-hidden
              className="about-breathe pointer-events-none absolute inset-0 z-30 rounded-[32px]"
              style={{ boxShadow: 'inset 0 0 0 1px rgba(167,139,250,0.55), inset 0 0 28px rgba(139,92,246,0.28)' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
