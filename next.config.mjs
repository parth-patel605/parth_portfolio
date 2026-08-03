import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

/**
 * Derived from NEXT_PUBLIC_SUPABASE_URL rather than hardcoded, so this keeps
 * working if the project is ever pointed at a different Supabase project —
 * no source edit required, just the env var.
 */
function supabaseStorageRemotePattern() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  try {
    const { protocol, hostname } = new URL(url);
    return {
      protocol: protocol.replace(':', ''),
      hostname,
      pathname: '/storage/v1/object/public/**',
    };
  } catch {
    return null;
  }
}

const supabasePattern = supabaseStorageRemotePattern();

/**
 * Baseline hardening headers.
 *
 * No CSP here on purpose: the theme script in app/layout.tsx runs inline
 * before paint, so a script-src policy would need either 'unsafe-inline'
 * (which defeats the point) or a per-request nonce, which cannot be set from
 * a static config. The headers below are the ones that are unambiguously
 * correct for this app.
 */
const securityHeaders = [
  // Supabase and Vercel are HTTPS-only; this stops a downgrade on later visits.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // The admin dashboard must never be framed — clickjacking on its
  // destructive actions would otherwise be possible.
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Hides the framework/version from responses; no functional effect.
  poweredByHeader: false,
  /*
   * `next dev` gets its own build directory.
   *
   * Both commands write to `.next` by default, so running the dev server after
   * a production build overwrites `.next` with dev artifacts — on-demand
   * compiled routes and HMR files, and crucially no BUILD_ID. `next start`
   * then prints "✓ Starting..." and dies with "Could not find a production
   * build in the '.next' directory", which reads like a startup hang rather
   * than a missing build.
   *
   * Splitting the directories makes the two commands independent: a dev server
   * can run at any time without invalidating the built output.
   *
   * `next build` and `next start` both run with NODE_ENV=production, so the
   * production path stays `.next` — Vercel's builder is unaffected.
   */
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // A lockfile higher up the tree would otherwise be picked as the root.
  outputFileTracingRoot: projectRoot,
  experimental: {
    /*
     * Both are barrel packages: `import { motion } from 'framer-motion'` and
     * `import { Rocket } from 'lucide-react'` pull the package's index, which
     * re-exports everything. This rewrites those to deep imports at build
     * time so only the used members are bundled and evaluated.
     *
     * lucide-react matters most here — the app imports a few dozen icons out
     * of a set of well over a thousand.
     */
    optimizePackageImports: ['framer-motion', 'lucide-react'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    /*
     * 31 days, up from the 60s default.
     *
     * This matters more here than on a typical site because the originals in
     * Supabase Storage are large — the project thumbnails are 1.8–2.2 MB
     * PNGs. Every cache miss re-downloads the full original before it can
     * re-encode, and Next gives the whole fetch-decode-encode cycle a single
     * 7-second budget. A short TTL means paying that repeatedly.
     *
     * Images are published by uploading a new file under a new hashed name,
     * so a long TTL cannot serve a stale image.
     *
     * NOTE: those source sizes are the real problem and this only limits how
     * often they are paid for. A 1.9 MB PNG behind a 4/3 card wants to be
     * ~150 kB; re-exporting them is the single biggest image win available
     * and it has to happen in the CMS, not here.
     */
    minimumCacheTTL: 2678400,
    remotePatterns: [
      ...(supabasePattern ? [supabasePattern] : []),
    ],
    // The placeholder art in /public is SVG and authored in this repo.
    // Sandboxed + CSP-restricted so it stays inert once served.
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy:
      "default-src 'self'; script-src 'none'; sandbox; style-src 'unsafe-inline'",
  },
};

export default nextConfig;
