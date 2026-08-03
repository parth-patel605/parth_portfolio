import 'server-only';
import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

/**
 * SMTP transport, built entirely from environment variables.
 *
 * None of these are NEXT_PUBLIC_, so they exist only in the Node process and
 * can never reach the browser bundle. Nothing here is hardcoded — an unset
 * or half-set configuration disables email cleanly rather than throwing, so
 * the contact form keeps saving to Supabase on a machine with no SMTP set up.
 */

export type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
};

/** First non-empty value among several env var names. */
function env(...names: string[]): string | undefined {
  for (const n of names) {
    const v = process.env[n];
    if (v && v.trim()) return v.trim();
  }
  return undefined;
}

function readConfig(): SmtpConfig | null {
  const host = env('SMTP_HOST');
  const portRaw = env('SMTP_PORT');
  const user = env('SMTP_USER');
  // SMTP_PASSWORD is accepted alongside SMTP_PASS: both spellings are common,
  // and a mismatch here fails silently (email simply never sends) rather than
  // loudly, which is the worst way for a credential name to be wrong.
  const pass = env('SMTP_PASS', 'SMTP_PASSWORD');

  // MAIL_FROM may be given whole ("Name <a@b.com>") or split into
  // SMTP_FROM_NAME + SMTP_FROM_EMAIL.
  const fromEmail = env('SMTP_FROM_EMAIL');
  const fromName = env('SMTP_FROM_NAME');
  const from =
    env('MAIL_FROM') ??
    (fromEmail ? (fromName ? `"${fromName.replace(/"/g, '')}" <${fromEmail}>` : fromEmail) : undefined);

  // Where notifications land. Defaults to the sending identity, which is the
  // right answer for a personal portfolio and avoids a required extra var.
  const to = env('MAIL_TO', 'SMTP_TO') ?? fromEmail ?? user;

  if (!host || !portRaw || !user || !pass || !from || !to) return null;

  const port = Number.parseInt(portRaw, 10);
  if (!Number.isFinite(port) || port <= 0 || port > 65535) return null;

  // Implicit TLS is port 465; 587/25 start plaintext and STARTTLS upgrade.
  // An explicit SMTP_SECURE always wins so unusual providers still work.
  const secureRaw = env('SMTP_SECURE')?.toLowerCase();
  const secure =
    secureRaw === 'true' || secureRaw === '1'
      ? true
      : secureRaw === 'false' || secureRaw === '0'
        ? false
        : port === 465;

  return { host, port, secure, user, pass, from, to };
}

let cached: Transporter | null = null;
let cachedKey = '';

/** Null when SMTP is not configured — callers treat that as "skip email". */
export function getTransport(): { transport: Transporter; config: SmtpConfig } | null {
  const config = readConfig();
  if (!config) return null;

  // Re-use one pooled connection across requests, but rebuild if env changed
  // (dev server restarts with edited .env.local). The key excludes the
  // password so it never sits in a module-level string longer than needed.
  const key = `${config.host}:${config.port}:${config.secure}:${config.user}`;
  if (!cached || cachedKey !== key) {
    cached = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.pass },
      pool: true,
      maxConnections: 2,
      // A hanging SMTP server must not hang the visitor's form submission.
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      // Never fall back to an unencrypted session on a STARTTLS port.
      requireTLS: !config.secure,
    });
    cachedKey = key;
  }

  return { transport: cached, config };
}

export function isEmailConfigured(): boolean {
  return readConfig() !== null;
}

/**
 * Strips anything credential-shaped out of text bound for a log or the
 * database. SMTP errors routinely echo the AUTH exchange back, so an
 * unfiltered error string is a realistic way to leak a password.
 */
export function redact(input: unknown): string {
  let text = input instanceof Error ? `${input.name}: ${input.message}` : String(input ?? '');

  const pass = process.env.SMTP_PASS ?? process.env.SMTP_PASSWORD;
  const user = process.env.SMTP_USER;
  if (pass && pass.length > 3) text = text.split(pass).join('[redacted]');
  if (user && user.length > 3) text = text.split(user).join('[redacted-user]');

  return text
    // base64 blobs from an AUTH PLAIN/LOGIN exchange
    .replace(/\b(AUTH\s+(?:PLAIN|LOGIN)\s+)\S+/gi, '$1[redacted]')
    .replace(/\b(pass(?:word)?|pwd|secret|token)\s*[:=]\s*\S+/gi, '$1=[redacted]')
    .slice(0, 500);
}
