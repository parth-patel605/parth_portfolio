/**
 * Boot-time environment report.
 *
 * Next calls `register()` once, before the server accepts traffic. Everything
 * here is therefore deliberately constrained:
 *
 *   - synchronous, with no network or filesystem work, so it cannot delay the
 *     "Ready" line or hang startup;
 *   - wrapped in try/catch, so a fault in diagnostics can never be the reason
 *     the server fails to boot;
 *   - reporting only. Nothing is validated into a throw. Every consumer in
 *     this app already degrades on its own — queries fall back to the bundled
 *     content in `data/`, email reports "skipped" — so a missing variable is a
 *     reduced feature set, not an error, and startup must reflect that.
 */
export async function register() {
  // The edge runtime imports this too; the middleware has no env surface of
  // its own worth reporting, and duplicating the output would be noise.
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  try {
    const has = (...names: string[]) =>
      names.some((n) => {
        const v = process.env[n];
        return typeof v === 'string' && v.trim() !== '';
      });

    const lines: string[] = [];

    /* ---------------------------------------------------------- Supabase */
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

    if (!supabaseUrl || !supabaseKey) {
      const missing = [
        !supabaseUrl && 'NEXT_PUBLIC_SUPABASE_URL',
        !supabaseKey && 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      ].filter(Boolean);
      lines.push(
        `Supabase disabled — missing ${missing.join(', ')}.`,
        '  The public site serves bundled content from data/; /admin is unavailable.',
      );
    } else {
      // A malformed URL is worth flagging separately: the app treats it as
      // "not configured" and silently serves fallbacks, which looks identical
      // to a stale database and is easy to misread as a data problem.
      let wellFormed = false;
      try {
        const u = new URL(supabaseUrl);
        wellFormed = u.protocol === 'https:' || u.hostname === 'localhost';
      } catch {
        wellFormed = false;
      }
      if (!wellFormed) {
        lines.push(
          `NEXT_PUBLIC_SUPABASE_URL is not a valid https URL — Supabase is treated as unconfigured.`,
          '  The site will serve bundled fallback content.',
        );
      }
    }

    /* -------------------------------------------------------------- SMTP */
    const smtpParts: Array<[string, boolean]> = [
      ['SMTP_HOST', has('SMTP_HOST')],
      ['SMTP_PORT', has('SMTP_PORT')],
      ['SMTP_USER', has('SMTP_USER')],
      ['SMTP_PASS or SMTP_PASSWORD', has('SMTP_PASS', 'SMTP_PASSWORD')],
      ['MAIL_FROM or SMTP_FROM_EMAIL', has('MAIL_FROM', 'SMTP_FROM_EMAIL')],
    ];
    const smtpMissing = smtpParts.filter(([, present]) => !present).map(([name]) => name);

    if (smtpMissing.length === smtpParts.length) {
      lines.push(
        'SMTP not configured — contact-form email is disabled.',
        '  Submissions are still saved to Supabase and visible in /admin/messages.',
      );
    } else if (smtpMissing.length > 0) {
      // Partial config is the genuinely dangerous case: it looks set up, but
      // readConfig() returns null on any one gap and every send silently
      // reports "skipped".
      lines.push(
        `SMTP is partially configured — missing ${smtpMissing.join(', ')}.`,
        '  Email is disabled until every value is present; submissions still save to Supabase.',
      );
    }

    /* -------------------------------------------------------- Canonical URL */
    if (!has('NEXT_PUBLIC_SITE_URL', 'VERCEL_PROJECT_PRODUCTION_URL', 'VERCEL_URL')) {
      lines.push(
        'NEXT_PUBLIC_SITE_URL is unset — canonical URLs, sitemap and JSON-LD fall back to https://parthpatel.dev.',
      );
    }

    if (lines.length === 0) return;

    // console.warn, not throw: this is startup advice, and stderr is where a
    // Vercel build log or a local terminal will surface it without failing.
    console.warn(
      ['', '  ⚠ Environment check', ...lines.map((l) => `    ${l}`), ''].join('\n'),
    );
  } catch {
    // Diagnostics must never be the reason a deploy fails to boot.
  }
}
