import 'server-only';
import { getTransport, redact } from './transport';
import { headerSafe, safeAddress, textSafe } from './sanitize';
import {
  autoReplyHtml,
  autoReplyText,
  ownerNotificationHtml,
  ownerNotificationText,
  type AutoReplyLinks,
  type ContactPayload,
} from './templates';

export type SendOutcome =
  | { status: 'delivered'; detail: string }
  | { status: 'failed'; detail: string }
  | { status: 'skipped'; detail: string };

/** Dev-only. Production logs the status but never the SMTP conversation. */
function logError(scope: string, error: unknown) {
  if (process.env.NODE_ENV === 'production') return;
  console.error(`[email:${scope}]`, redact(error));
}

/**
 * Caps how long a submission can wait on SMTP. Nodemailer's own timeouts
 * cover a dead socket, but not a server that accepts the connection and then
 * stalls mid-DATA — without this the visitor's form would hang on it.
 */
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms),
    ),
  ]);
}

/**
 * Notifies the site owner. Never throws: the message is already saved by the
 * time this runs, so a mail failure must degrade to a status, not an error.
 */
export async function sendOwnerNotification(payload: ContactPayload): Promise<SendOutcome> {
  const wired = getTransport();
  if (!wired) return { status: 'skipped', detail: 'SMTP is not configured.' };

  const { transport, config } = wired;
  const subject = headerSafe(payload.subject, 150) || '(no subject)';
  const replyTo = safeAddress(payload.email);

  try {
    const info = await withTimeout(
      transport.sendMail({
        from: config.from,
        to: config.to,
        // Header-sanitised; a CRLF here would otherwise forge headers.
        subject: headerSafe(`📩 New Portfolio Contact - ${subject}`, 200),
        // Only set when the address survives strict validation, so a crafted
        // value can never widen the recipient set.
        ...(replyTo ? { replyTo } : {}),
        text: textSafe(ownerNotificationText(payload)),
        html: ownerNotificationHtml(payload),
      }),
      25_000,
      'owner notification',
    );
    return { status: 'delivered', detail: redact(info.response || 'accepted') };
  } catch (error) {
    logError('owner-notification', error);
    return { status: 'failed', detail: redact(error) };
  }
}

/**
 * Confirmation to the visitor. Best-effort and intentionally not reflected in
 * the UI or the stored status: the owner's copy is what the feature is for,
 * and a bounced auto-reply must not make a saved message look failed.
 */
export async function sendAutoReply(
  toEmail: string,
  name: string,
  subject: string,
  ownerName: string,
  links: AutoReplyLinks,
): Promise<SendOutcome> {
  const wired = getTransport();
  if (!wired) return { status: 'skipped', detail: 'SMTP is not configured.' };

  const recipient = safeAddress(toEmail);
  if (!recipient) return { status: 'failed', detail: 'Recipient address rejected.' };

  const { transport, config } = wired;
  const safeName = headerSafe(name, 80) || 'there';
  const safeSubject = headerSafe(subject, 150) || 'your message';

  try {
    const info = await withTimeout(
      transport.sendMail({
        from: config.from,
        to: recipient,
        subject: headerSafe(`Thank you for contacting ${ownerName}`, 200),
        // Replies belong in the owner's real inbox.
        replyTo: config.to,
        text: textSafe(autoReplyText(safeName, safeSubject, ownerName, links)),
        html: autoReplyHtml(safeName, safeSubject, ownerName, links),
        headers: {
          // Marks this as automated so vacation responders and other bots do
          // not bounce a reply back and start a loop.
          'Auto-Submitted': 'auto-replied',
          'X-Auto-Response-Suppress': 'All',
        },
      }),
      25_000,
      'auto reply',
    );
    return { status: 'delivered', detail: redact(info.response || 'accepted') };
  } catch (error) {
    logError('auto-reply', error);
    return { status: 'failed', detail: redact(error) };
  }
}

export type { ContactPayload, AutoReplyLinks };
