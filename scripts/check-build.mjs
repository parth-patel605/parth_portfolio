#!/usr/bin/env node
/**
 * Preflight for `npm run start`.
 *
 * `next start` serves whatever is already in `.next`. When that directory is
 * missing, incomplete, or holds dev-server output instead of a real build, the
 * only feedback is "✓ Starting..." followed by an immediate exit — which reads
 * like the server hung rather than like there is nothing to serve.
 *
 * This runs first and says exactly what is wrong and what to run. It never
 * builds anything on its own: an implicit build would hide the mistake and
 * make `npm run start` unpredictably slow.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, '.next');

const c = {
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
};

function fail(problem, detail) {
  console.error('');
  console.error(`  ${c.red('✘')} ${c.bold('Cannot start: no production build to serve.')}`);
  console.error('');
  console.error(`    ${problem}`);
  if (detail) console.error(`    ${c.dim(detail)}`);
  console.error('');
  console.error(`    Run ${c.bold('npm run build')} first, then ${c.bold('npm run start')}.`);
  console.error('');
  process.exit(1);
}

if (!existsSync(dist)) {
  fail('The .next directory does not exist.');
}

// BUILD_ID is written only by `next build`. Its absence is the single most
// reliable signal that this directory did not come from a production build.
const buildId = join(dist, 'BUILD_ID');
if (!existsSync(buildId) || !readFileSync(buildId, 'utf8').trim()) {
  // Distinguish the two ways this happens, because the fix differs in spirit:
  // an interrupted build vs. a dev server having overwritten the output.
  const devArtifacts = [
    join(dist, 'server', 'static', 'webpack'),
    join(dist, 'static', 'webpack'),
  ].some((p) => {
    try {
      return existsSync(p) && readdirSync(p).some((f) => f.includes('hot-update'));
    } catch {
      return false;
    }
  });

  if (devArtifacts) {
    fail(
      '.next holds `next dev` output (HMR files, no BUILD_ID) — not a production build.',
      'A dev server wrote over the build. next.config.mjs now points `next dev` at .next-dev, so this should not recur.',
    );
  }
  fail('.next has no BUILD_ID, so the last build did not finish.');
}

// A build with no compiled route entry is not servable either.
if (!existsSync(join(dist, 'server'))) {
  fail('.next has no server/ directory, so the build output is incomplete.');
}

if (!existsSync(join(root, '.env.local')) && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
  console.warn(
    `  ${c.yellow('!')} No .env.local and no Supabase env vars — the site will serve bundled fallback content.`,
  );
}
