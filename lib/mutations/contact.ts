'use server';

import { createHash, randomUUID } from 'node:crypto';
import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';
import { site } from '@/data/site';
import { sendAutoReply, sendOwnerNotification } from '@/lib/email/send';
import { isEmailConfigured } from '@/lib/email/transport';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  subject: z.string().trim().max(150).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Please write at least 10 characters.').max(5000),
  /** Honeypot — bots fill it, humans never see it. */
  company: z.string().optional(),
});

export type ContactResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

/**
 * Step trace for the submission pipeline.
 *
 * Development only, and deliberately so: a contact submission carries a real
 * name, address and message, and echoing those into a hosting provider's log
 * drain would turn every enquiry into a second copy of personal data outside
 * the database. In production the durable diagnostic is `email_error` on the
 * row itself, which is redacted and visible in the admin inbox.
 */
function step(message: string, detail?: unknown) {
  if (process.env.NODE_ENV === 'production') return;
  console.log(`[contact] ${message}${detail !== undefined ? ` ${JSON.stringify(detail)}` : ''}`);
}

/** Naive per-IP limiter. Enough for a single-instance portfolio. */
const hits = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
/** Sweep threshold — high enough that the scan is rare, low enough to bound memory. */
const MAX_TRACKED_IPS = 5_000;

/**
 * Drops entries whose window has closed.
 *
 * Without this the map only ever grew: an entry was created per unique IP and
 * never removed, so a long-lived server process leaked one entry per visitor
 * forever. Sweeping on insert — and only once the map is already large —
 * keeps the cost near zero for normal traffic while bounding worst case.
 */
function prune(now: number) {
  if (hits.size < MAX_TRACKED_IPS) return;
  for (const [key, entry] of hits) {
    if (now > entry.reset) hits.delete(key);
  }
}

function rateLimited(key: string) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.reset) {
    prune(now);
    hits.set(key, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

/** Coarse client description for the notification — never stored. */
function describeClient(userAgent: string) {
  const ua = userAgent || '';
  const browser =
    /edg\//i.test(ua) ? 'Edge'
    : /opr\/|opera/i.test(ua) ? 'Opera'
    : /chrome|crios/i.test(ua) ? 'Chrome'
    : /firefox|fxios/i.test(ua) ? 'Firefox'
    : /safari/i.test(ua) ? 'Safari'
    : ua ? 'Other' : 'Unknown';

  const platform =
    /windows/i.test(ua) ? 'Windows'
    : /android/i.test(ua) ? 'Android'
    : /iphone|ipad|ipod/i.test(ua) ? 'iOS'
    : /mac os x|macintosh/i.test(ua) ? 'macOS'
    : /linux/i.test(ua) ? 'Linux'
    : 'Unknown';

  return { browser, platform };
}

export async function submitContactMessage(payload: unknown): Promise<ContactResult> {
  step('received request');

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? '_');
      if (!fieldErrors[k]) fieldErrors[k] = issue.message;
    }
    step('validation FAILED', Object.keys(fieldErrors));
    return { ok: false, message: 'Please fix the highlighted fields.', fieldErrors };
  }
  step('validation OK');

  // Silently accept honeypot hits so bots learn nothing.
  if (parsed.data.company?.trim()) {
    step('honeypot triggered — discarding silently');
    return { ok: true, message: "Thanks! Your message has been sent." };
  }

  const hdrs = await headers();
  const ip = hdrs.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (rateLimited(ip)) {
    step('rate limited');
    return { ok: false, message: 'Too many messages — please try again in a minute.' };
  }

  const supabase = await createClient();
  if (!supabase) {
    step('supabase NOT configured');
    return {
      ok: false,
      message: 'The contact form is not connected yet. Please email me directly.',
    };
  }

  // Store a hash, never the raw IP — enough to spot abuse, not personal data.
  const ipHash = createHash('sha256').update(ip).digest('hex').slice(0, 32);

  // ---------------------------------------------------------------- 1. save
  // The database is the source of truth and runs first: a message that is not
  // persisted must never report success, no matter what SMTP does.
  //
  // The id is generated here rather than read back from the insert. Anon may
  // INSERT a message but has no SELECT policy — the inbox is private — so
  // asking PostgREST to return the new row (`.select()`) is refused by RLS
  // and would fail every submission. Supplying the uuid sidesteps that
  // without weakening any policy.
  const messageId = randomUUID();

  const { error } = await supabase.from('contact_messages').insert({
    id: messageId,
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject || null,
    message: parsed.data.message,
    ip_hash: ipHash,
  } as never);

  if (error) {
    // The full Supabase error object, so a policy or schema problem is
    // identifiable rather than guessed at.
    step('supabase insert FAILED', { code: error.code, message: error.message, details: error.details, hint: error.hint });
    if (error.code === '42P01' || error.code === 'PGRST205') {
      return {
        ok: false,
        message: 'The message store is not set up yet. Please email me directly.',
      };
    }
    return { ok: false, message: 'Could not send your message. Please try again or email me directly.' };
  }
  step('supabase insert OK', { id: messageId });

  // Saved. Everything below is best-effort and can only soften the wording.
  if (!isEmailConfigured()) {
    step('SMTP not configured — skipping email, status stays pending');
    return { ok: true, message: "Thanks! Your message has been sent — I'll reply soon." };
  }

  // ---------------------------------------------------------------- 2. email
  const { browser, platform } = describeClient(hdrs.get('user-agent') ?? '');
  const country =
    hdrs.get('x-vercel-ip-country') ??
    hdrs.get('cf-ipcountry') ??
    hdrs.get('x-country-code') ??
    '';

  step('SMTP sending owner notification…');
  const notification = await sendOwnerNotification({
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject || '(no subject)',
    message: parsed.data.message,
    time: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    ipHash,
    browser,
    platform,
    country,
  });

  step(
    notification.status === 'delivered' ? 'SMTP owner notification SENT' : 'SMTP owner notification FAILED',
    notification.detail,
  );

  // The visitor's confirmation must not gate the owner's notification status.
  void sendAutoReply(parsed.data.email, parsed.data.name, parsed.data.subject || 'your message', site.name, {
    portfolio: process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://parthpatel.dev',
    github: site.socials.github,
    linkedin: site.socials.linkedin,
  })
    .then((r) => step(`auto-reply ${r.status}`, r.detail))
    .catch(() => {
      /* already logged and non-fatal by contract */
    });

  // ------------------------------------------------------- 3. record status
  if (notification.status !== 'skipped') {
    // SECURITY DEFINER RPC: anon has no UPDATE policy on the inbox, and this
    // is the only column it may touch. A failure here is cosmetic — the row
    // stays 'pending' — so it must not change what the visitor is told.
    await supabase
      .rpc('record_email_status', {
        message_id: messageId,
        status: notification.status,
        error_text: notification.status === 'failed' ? notification.detail : null,
      })
      .then(undefined, () => undefined);
  }

  if (notification.status === 'failed') {
    step('returning: saved, email failed');
    return {
      ok: true,
      message: 'Your message has been saved. Email notification could not be sent.',
    };
  }

  step('returning success');
  return { ok: true, message: 'Message sent successfully.' };
}
