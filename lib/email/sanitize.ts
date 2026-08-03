import 'server-only';

/**
 * Every piece of visitor-supplied text passes through here before it reaches
 * an email. Two separate threats, two separate functions — using the wrong
 * one is the bug this file exists to prevent.
 */

/**
 * For anything placed in a MAIL HEADER (Subject, From, Reply-To).
 *
 * A newline in a header value ends that header and starts a new one, so
 * `subject = "hi\r\nBcc: victim@x.com"` would otherwise turn one message into
 * a relay. Nodemailer encodes headers itself, but this is the layer that
 * makes the guarantee explicit rather than inherited — and it also collapses
 * the lone \r and \n that some clients mangle differently.
 */
export function headerSafe(value: string, maxLength = 200): string {
  return value
    .replace(/[\r\n\u2028\u2029\0]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

/**
 * For anything interpolated into the HTML EMAIL BODY.
 *
 * Mail clients render HTML, so an unescaped `<img src=x onerror=...>` or a
 * closing tag that breaks out of the template is a live XSS/spoofing vector
 * in the reader's inbox. Escaping at interpolation time — not at storage
 * time — keeps the database holding exactly what the visitor typed.
 */
export function htmlEscape(value: string): string {
  return value.replace(/[&<>"'`]/g, (c) => HTML_ESCAPES[c] ?? c);
}

/** Escaped for HTML, with newlines turned into <br> for readable paragraphs. */
export function htmlEscapeMultiline(value: string): string {
  return htmlEscape(value).replace(/\r?\n/g, '<br>');
}

/**
 * A single, strict address for Reply-To.
 *
 * Rejects anything containing a comma, semicolon or angle bracket, so a
 * submitted "a@b.com, victim@x.com" cannot widen the recipient set, and a
 * display-name form cannot smuggle in a second address.
 */
export function safeAddress(email: string): string | null {
  const value = headerSafe(email, 254);
  if (/[,;<>()[\]\\"]/.test(value)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return null;
  return value;
}

/** Plain-text alternative body — no escaping, but never any header breaks. */
export function textSafe(value: string, maxLength = 10_000): string {
  return value.replace(/\r\n/g, '\n').replace(/[\0\u2028\u2029]/g, '').slice(0, maxLength);
}
