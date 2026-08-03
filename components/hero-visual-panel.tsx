// Server Component.
//
// Every animation here used to be a framer-motion `animate` with
// `repeat: Infinity` — two orbital rings, the sphere, five floating cards and
// the code panel, nine in total, all above the fold. framer drives those from
// the main thread, so they kept ticking for the life of the page (including
// while scrolled past) and were the single largest contributor to the 570ms
// Total Blocking Time measured on this page.
//
// They are now CSS keyframes (see app/globals.css) which run on the
// compositor. Same durations, easings, delays and transform order, so the
// motion is visually identical — but the main thread does no per-frame work,
// and with framer gone this whole panel renders on the server instead of
// shipping to the browser and hydrating.
export function HeroVisualPanel() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* ── Orbital Rings ── */}
      <div className="hero-ring-cw absolute h-[300px] w-[300px] rounded-full border border-indigo-500/20 sm:h-[400px] sm:w-[400px] lg:h-[450px] lg:w-[450px]" />
      <div className="hero-ring-ccw absolute h-[400px] w-[400px] rounded-full border border-purple-500/20 sm:h-[500px] sm:w-[500px] lg:h-[550px] lg:w-[550px]" />

      {/* ── Glowing Sphere ── */}
      <div
        className="hero-sphere relative flex h-[160px] w-[160px] items-center justify-center rounded-full sm:h-[220px] sm:w-[220px]"
        style={{
          background: 'radial-gradient(circle at 30% 30%, rgba(139,92,246,0.4) 0%, rgba(79,70,229,0.2) 50%, transparent 100%)',
          boxShadow: '0 0 60px rgba(99,102,241,0.4), inset 0 0 30px rgba(139,92,246,0.5)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(139,92,246,0.3)',
        }}
      >
        <span className="bg-gradient-to-br from-white to-white/70 bg-clip-text text-5xl font-black text-transparent sm:text-7xl" style={{ filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.5))' }}>
          {'</>'}
        </span>
      </div>

      {/* ── Floating Tech Cards ── */}
      <FloatingCard text="NEXT.JS" className="absolute -top-10 right-[20%] lg:-top-4 lg:right-[30%]" delay={0} />
      <FloatingCard text="REACT" className="absolute left-[10%] top-[10%] lg:left-[5%] lg:top-[15%]" delay={1} />
      <FloatingCard text="NODE.JS" className="absolute right-[5%] top-[40%] lg:-right-[5%] lg:top-[45%]" delay={2} />
      <FloatingCard text="AI / ML" className="absolute bottom-[20%] left-[5%] lg:bottom-[30%] lg:-left-[10%]" delay={1.5} />
      <FloatingCard text="FULL STACK" className="absolute -bottom-4 right-[30%] lg:bottom-[10%] lg:right-[15%]" delay={0.5} />

      {/* ── Code Panel ── */}
      <div className="hero-code-panel absolute bottom-[-20px] right-[-10px] w-[260px] rounded-xl border border-white/10 bg-[#0a0f25]/80 p-4 shadow-2xl backdrop-blur-xl sm:w-[320px] lg:bottom-[0px] lg:right-[-40px]">
        <div className="mb-3 flex gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
          <div className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
        </div>
        <pre className="text-[11px] leading-[1.6] text-slate-300 sm:text-[12px]">
          <span className="text-pink-400">const</span> <span className="text-blue-400">developer</span> <span className="text-pink-400">=</span> {'{'}
          <br />
          {'  '}name: <span className="text-emerald-400">&quot;Parth Patel&quot;</span>,
          <br />
          {'  '}role: <span className="text-emerald-400">&quot;Full-Stack Developer&quot;</span>,
          <br />
          {'  '}passion: <span className="text-emerald-400">&quot;AI &amp; Web Technologies&quot;</span>,
          <br />
          {'  '}code: <span className="text-purple-400">()</span> <span className="text-pink-400">=&gt;</span> <span className="text-emerald-400">&quot;Building the future 🚀&quot;</span>,
          <br />
          {'};'}
        </pre>
      </div>
    </div>
  );
}

/**
 * Two nested elements on purpose. framer composed the one-shot entry
 * (opacity + scale) and the endless float (y) onto a single element; in CSS
 * they are separate animations touching the same `transform`, so they need
 * separate elements. Outer floats, inner scales — which is the order framer
 * emitted them in, so the composed result is the same.
 */
function FloatingCard({ text, className, delay }: { text: string; className?: string; delay: number }) {
  return (
    <div className={`hero-float ${className ?? ''}`} style={{ animationDelay: `${delay}s` }}>
      <div className="hero-enter rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 backdrop-blur-md">
        <span className="text-[11px] font-bold tracking-wider text-indigo-300 sm:text-[12px]">{text}</span>
      </div>
    </div>
  );
}
