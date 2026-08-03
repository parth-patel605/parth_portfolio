import 'server-only';
import { htmlEscape, htmlEscapeMultiline } from './sanitize';

/**
 * Email HTML, not web HTML.
 *
 * Table layout and inline styles throughout — Gmail strips <style> blocks,
 * Outlook renders with Word's engine, and neither supports flex/grid. The
 * palette matches the portfolio's violet/indigo so the mail looks like it
 * came from the same product, but nothing here shares code with the site.
 *
 * Every interpolation is escaped at the call site below. Adding a field means
 * adding an escape.
 */

export type ContactPayload = {
  name: string;
  email: string;
  subject: string;
  message: string;
  time: string;
  ipHash: string;
  browser: string;
  platform: string;
  country: string;
};

const BRAND = '#6366f1';
const INK = '#0f172a';
const MUTED = '#64748b';
const LINE = '#e2e8f0';

function shell(inner: string, preheader: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${htmlEscape(preheader)}</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;">
<!-- Preheader: shown in the inbox list preview, hidden in the body. -->
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${htmlEscape(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f1f5f9;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(15,23,42,.08);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
${inner}
</table>
</td></tr>
</table>
</body>
</html>`;
}

function header(title: string, sub: string): string {
  return `<tr><td style="background:linear-gradient(135deg,#7c3aed,#4f46e5);padding:28px 32px;">
<h1 style="margin:0;font-size:20px;line-height:1.3;font-weight:800;color:#ffffff;">${htmlEscape(title)}</h1>
<p style="margin:6px 0 0;font-size:13px;color:rgba(255,255,255,.85);">${htmlEscape(sub)}</p>
</td></tr>`;
}

function row(label: string, value: string): string {
  const shown = value.trim() ? htmlEscape(value) : `<span style="color:${MUTED};">—</span>`;
  return `<tr>
<td style="padding:9px 0;width:120px;vertical-align:top;font-size:12px;font-weight:700;color:${MUTED};text-transform:uppercase;letter-spacing:.04em;">${htmlEscape(label)}</td>
<td style="padding:9px 0;vertical-align:top;font-size:14px;color:${INK};word-break:break-word;">${shown}</td>
</tr>`;
}

/** Notification to the site owner. */
export function ownerNotificationHtml(p: ContactPayload): string {
  return shell(
    `${header('New Portfolio Contact', 'Someone just reached out through your website.')}
<tr><td style="padding:26px 32px 8px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${row('Name', p.name)}
${row('Email', p.email)}
${row('Subject', p.subject)}
${row('Time', p.time)}
${row('IP Hash', p.ipHash)}
${row('Browser', p.browser)}
${row('Platform', p.platform)}
${row('Country', p.country)}
</table>
</td></tr>

<tr><td style="padding:8px 32px 4px;">
<p style="margin:0 0 8px;font-size:12px;font-weight:700;color:${MUTED};text-transform:uppercase;letter-spacing:.04em;">Message</p>
<div style="border-top:1px solid ${LINE};border-bottom:1px solid ${LINE};padding:16px 0;font-size:15px;line-height:1.65;color:${INK};white-space:normal;word-break:break-word;">
${htmlEscapeMultiline(p.message)}
</div>
</td></tr>

<tr><td style="padding:20px 32px 28px;">
<a href="mailto:${htmlEscape(p.email)}?subject=${encodeURIComponent(`Re: ${p.subject}`)}"
   style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-size:14px;font-weight:700;padding:11px 22px;border-radius:8px;">Reply to ${htmlEscape(p.name)}</a>
</td></tr>

<tr><td style="background:#f8fafc;border-top:1px solid ${LINE};padding:16px 32px;">
<p style="margin:0;font-size:12px;color:${MUTED};">This message was sent from your portfolio website.</p>
</td></tr>`,
    `${p.name}: ${p.subject}`,
  );
}

/** Plain-text alternative — improves deliverability and serves text-only clients. */
export function ownerNotificationText(p: ContactPayload): string {
  return `NEW PORTFOLIO CONTACT
=====================================
Name     : ${p.name}
Email    : ${p.email}
Subject  : ${p.subject}
Time     : ${p.time}
IP Hash  : ${p.ipHash}
Browser  : ${p.browser}
Platform : ${p.platform}
Country  : ${p.country}

MESSAGE
-------------------------------------
${p.message}
-------------------------------------

This message was sent from your portfolio website.`;
}

function button(href: string, label: string, filled: boolean): string {
  const style = filled
    ? `background:${BRAND};color:#ffffff;border:1px solid ${BRAND};`
    : `background:#ffffff;color:${INK};border:1px solid ${LINE};`;
  return `<a href="${htmlEscape(href)}" style="display:inline-block;${style}text-decoration:none;font-size:13.5px;font-weight:700;padding:10px 18px;border-radius:8px;margin:0 6px 8px 0;">${htmlEscape(label)}</a>`;
}

export type AutoReplyLinks = { portfolio: string; github: string; linkedin: string };

/** Confirmation sent back to the visitor. */
export function autoReplyHtml(
  name: string,
  subject: string,
  ownerName: string,
  links: AutoReplyLinks,
): string {
  return shell(
    `${header(`Thanks for reaching out, ${name}`, 'Your message has been received.')}
<tr><td style="padding:26px 32px 4px;">
<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:${INK};">Hi ${htmlEscape(name)},</p>
<p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:${INK};">
Thank you for getting in touch through my portfolio. I've received your message about
<strong>${htmlEscape(subject)}</strong> and I'll read it personally.
</p>
<p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:${INK};">
I usually reply within <strong>24–48 hours</strong>. If it's urgent, just reply directly to this email.
</p>
</td></tr>

<tr><td style="padding:4px 32px 8px;">
${button(links.portfolio, 'View Portfolio', true)}
${button(links.github, 'GitHub', false)}
${button(links.linkedin, 'LinkedIn', false)}
</td></tr>

<tr><td style="padding:16px 32px 26px;">
<p style="margin:0;font-size:15px;line-height:1.65;color:${INK};">Best regards,<br><strong>${htmlEscape(ownerName)}</strong></p>
</td></tr>

<tr><td style="background:#f8fafc;border-top:1px solid ${LINE};padding:16px 32px;">
<p style="margin:0;font-size:12px;color:${MUTED};">
This is an automated confirmation from ${htmlEscape(ownerName)}'s portfolio website. You're receiving it because this address was used to submit the contact form.
</p>
</td></tr>`,
    `Thanks ${name} — I've received your message.`,
  );
}

export function autoReplyText(
  name: string,
  subject: string,
  ownerName: string,
  links: AutoReplyLinks,
): string {
  return `Hi ${name},

Thank you for getting in touch through my portfolio. I've received your message
about "${subject}" and I'll read it personally.

I usually reply within 24-48 hours. If it's urgent, just reply directly to this email.

Portfolio : ${links.portfolio}
GitHub    : ${links.github}
LinkedIn  : ${links.linkedin}

Best regards,
${ownerName}

---
This is an automated confirmation from ${ownerName}'s portfolio website.
You're receiving it because this address was used to submit the contact form.`;
}
