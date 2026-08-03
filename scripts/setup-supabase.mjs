#!/usr/bin/env node
/**
 * Automated Supabase provisioning.
 *
 *   npm run db:setup
 *
 * Applies every migration, creates the storage buckets, and verifies the
 * result — no dashboard work, no copy/pasting SQL.
 *
 * Credentials are read from .env.local only. Nothing is ever printed: tokens
 * are masked in all output, and none of these values reach the client bundle
 * because this script runs in Node, not in Next.
 *
 * It needs ONE of the following in .env.local (in order of preference):
 *
 *   SUPABASE_ACCESS_TOKEN=sbp_...        personal access token
 *   SUPABASE_DB_PASSWORD=...             database password
 *   SUPABASE_DB_URL=postgresql://...     full connection string
 *
 * The publishable/anon key cannot create tables — PostgREST exposes no DDL —
 * so one of the above is required. Add it to .env.local, never to NEXT_PUBLIC_*.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/* ------------------------------------------------------------------- utils */

const c = {
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
};
const ok = (m) => console.log(`  ${c.green('✔')} ${m}`);
const bad = (m) => console.log(`  ${c.red('✘')} ${m}`);
const info = (m) => console.log(`  ${c.dim('·')} ${c.dim(m)}`);

/** Never let a credential reach stdout, even inside an error message. */
const secrets = [];
function scrub(text) {
  let out = String(text ?? '');
  for (const s of secrets) {
    if (s && s.length > 6) out = out.split(s).join('[redacted]');
  }
  return out.replace(/(sbp_|sb_secret_|eyJ)[A-Za-z0-9._-]{8,}/g, '[redacted]');
}

function loadEnv() {
  const env = {};
  for (const file of ['.env.local', '.env']) {
    const p = join(root, file);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
      if (!m) continue;
      let v = m[2].trim().replace(/^["']|["']$/g, '');
      if (!(m[1] in env)) env[m[1]] = v;
    }
  }
  return { ...env, ...process.env };
}

/* -------------------------------------------------------------------- main */

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const accessToken = env.SUPABASE_ACCESS_TOKEN;
const dbPassword = env.SUPABASE_DB_PASSWORD;
const dbUrl = env.SUPABASE_DB_URL;
for (const s of [accessToken, dbPassword, dbUrl, anon]) if (s) secrets.push(s);

if (!url || !anon) {
  bad('NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY missing from .env.local');
  process.exit(1);
}

const ref = new URL(url).hostname.split('.')[0];
console.log(c.bold('\nSupabase automated setup'));
info(`project ref: ${ref}`);

/** Migrations in numeric order — 001, 002, … */
function migrations() {
  const dir = join(root, 'supabase', 'migrations');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => ({ name: f, sql: readFileSync(join(dir, f), 'utf8') }));
}

/* ------------------------------------------- strategy A: Management API */

async function applyViaManagementApi() {
  const endpoint = `https://api.supabase.com/v1/projects/${ref}/database/query`;
  for (const { name, sql } of migrations()) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: sql }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`${name} failed (${res.status}): ${scrub(body).slice(0, 400)}`);
    }
    ok(`applied ${name}`);
  }
}

/* ------------------------------------------ strategy B: direct Postgres */

async function applyViaPostgres() {
  let pg;
  try {
    pg = (await import('pg')).default;
  } catch {
    throw new Error(
      "The 'pg' package is required for the database-password route. Run: npm i -D pg",
    );
  }
  // Session pooler works from IPv4-only networks; direct db.<ref> often does not.
  const conn =
    dbUrl ||
    `postgresql://postgres.${ref}:${encodeURIComponent(dbPassword)}@aws-0-us-east-1.pooler.supabase.com:5432/postgres`;
  const client = new pg.Client({ connectionString: conn, ssl: { rejectUnauthorized: false } });
  await client.connect();
  try {
    for (const { name, sql } of migrations()) {
      await client.query(sql);
      ok(`applied ${name}`);
    }
  } finally {
    await client.end();
  }
}

/* ------------------------------------------------------------- storage */

const BUCKETS = [
  'project-images',
  'project-gallery',
  'skill-icons',
  'testimonial-images',
  'resume',
  'site-assets',
  'certificates',
];

/**
 * Buckets are also created by 002_rls.sql. This is a belt-and-braces pass that
 * additionally works when only the Management API route ran, and is safe to
 * repeat — an existing bucket is reported, never recreated.
 */
async function ensureBuckets(serviceKey) {
  if (!serviceKey) {
    info('storage: buckets are created by 002_rls.sql (no service key needed)');
    return;
  }
  for (const id of BUCKETS) {
    const res = await fetch(`${url}/storage/v1/bucket`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id, name: id, public: true }),
    });
    if (res.ok) ok(`bucket ${id}`);
    else if (res.status === 409) info(`bucket ${id} already exists`);
    else bad(`bucket ${id}: ${scrub(await res.text()).slice(0, 120)}`);
  }
}

/* -------------------------------------------------------------- verify */

const TABLES = [
  'hero', 'about', 'about_stats', 'skills', 'projects',
  'experience', 'testimonials', 'social_links', 'site_settings',
  'contact_messages', 'admin_profiles', 'education', 'certificates',
];

async function verify() {
  console.log(c.bold('\nVerification'));
  let pass = 0;
  for (const t of TABLES) {
    const res = await fetch(`${url}/rest/v1/${t}?select=*&limit=1`, {
      headers: { apikey: anon, Authorization: `Bearer ${anon}` },
    });
    // 200 = readable by anon (public content). 401/403 = exists but RLS-guarded
    // (correct for admin_profiles and contact_messages). 404 = missing.
    if (res.status === 404) bad(`table ${t} — missing`);
    else {
      pass += 1;
      ok(`table ${t} — ${res.status === 200 ? 'readable' : `protected (${res.status})`}`);
    }
  }

  const rls = await fetch(`${url}/rest/v1/admin_profiles?select=*`, {
    headers: { apikey: anon, Authorization: `Bearer ${anon}` },
  });
  const rlsRows = rls.ok ? await rls.json() : null;
  if (Array.isArray(rlsRows) && rlsRows.length > 0) {
    bad('RLS — admin_profiles is readable anonymously, which it must not be');
  } else {
    ok('RLS — admin_profiles is not anonymously readable');
  }

  const fn = await fetch(`${url}/rest/v1/rpc/admin_exists`, {
    method: 'POST',
    headers: { apikey: anon, Authorization: `Bearer ${anon}`, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (fn.ok) ok(`bootstrap function present (admin exists: ${await fn.text()})`);
  else bad('bootstrap function missing — 005_bootstrap_admin.sql did not apply');

  console.log(`\n  ${pass}/${TABLES.length} tables present`);
  return pass === TABLES.length;
}

/* ---------------------------------------------------------------- run */

(async () => {
  const verifyOnly = process.argv.includes('--verify-only');

  if (!verifyOnly) {
    console.log(c.bold('\nApplying migrations'));
    try {
      if (accessToken) {
        info('using SUPABASE_ACCESS_TOKEN (Management API)');
        await applyViaManagementApi();
      } else if (dbUrl || dbPassword) {
        info('using database password (direct Postgres)');
        await applyViaPostgres();
      } else {
        bad('No credential with schema privileges found in .env.local.');
        console.log(`
  The publishable key cannot create tables — PostgREST exposes no DDL.
  Add ONE of these lines to ${c.bold('.env.local')} (never to NEXT_PUBLIC_*):

    ${c.yellow('SUPABASE_ACCESS_TOKEN=sbp_...')}
        Generate at: https://supabase.com/dashboard/account/tokens

    ${c.yellow('SUPABASE_DB_PASSWORD=...')}
        Project Settings -> Database -> Database password

  Then re-run:  ${c.bold('npm run db:setup')}
`);
        process.exit(2);
      }
    } catch (e) {
      bad(scrub(e.message));
      process.exit(1);
    }

    console.log(c.bold('\nStorage'));
    await ensureBuckets(env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY);
  }

  const good = await verify();
  console.log(
    good
      ? c.green(c.bold('\n✔ Database ready. Next: open /admin/setup to create your admin account.\n'))
      : c.yellow(c.bold('\n⚠ Some objects are missing — see above.\n')),
  );
  process.exit(good ? 0 : 1);
})();
