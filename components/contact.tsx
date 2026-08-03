// Server Component — no state, no effects, no handlers. `ContactForm` (which
// does have all three) stays a client component and is rendered as a child,
// so the form behaves identically while this section's markup, the four
// lucide icons and the displayValue() URL parsing all stay on the server.
import { Mail, Github, Twitter, Linkedin } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { site } from '@/data/site';
import { SectionHeading } from './ui/section-heading';
import { Reveal, RevealGroup, RevealItem } from './ui/reveal';
import { ContactForm } from './contact-form';

type Detail = { Icon: LucideIcon; label: string; value: string; href?: string };

const ICONS: Record<string, LucideIcon> = {
  github: Github,
  linkedin: Linkedin,
  twitter: Twitter,
  mail: Mail,
  email: Mail,
};

/**
 * Turns a URL into a readable handle. Placeholder URLs with no path (e.g.
 * "https://x.com/") would otherwise render as a bare "@", so anything that
 * reduces to nothing meaningful falls back to the platform name.
 */
function displayValue(platform: string, url: string): string {
  const handle = url
    .replace(/^mailto:/, '')
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/^github\.com\//, '')
    .replace(/^linkedin\.com\/in\//, '')
    .replace(/^(twitter|x)\.com\//, '@')
    .replace(/\/$/, '')
    .trim();

  // "@", "" or a bare domain carries no information — show the platform.
  if (!handle || handle === '@' || /^[a-z0-9-]+\.[a-z.]+$/i.test(handle)) {
    return platform;
  }
  return handle;
}

const fallbackDetails: Detail[] = [
  { Icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
  { Icon: Linkedin, label: 'LinkedIn', value: displayValue('LinkedIn', site.socials.linkedin), href: site.socials.linkedin },
  { Icon: Github, label: 'GitHub', value: displayValue('GitHub', site.socials.github), href: site.socials.github },
  { Icon: Twitter, label: 'Twitter', value: displayValue('Twitter', site.socials.twitter), href: site.socials.twitter },
];

export type ContactLink = { platform: string; url: string; icon: string };

export function Contact({ links }: { links?: ContactLink[] } = {}) {
  const details: Detail[] =
    links?.length
      ? links.map((l) => ({
          Icon: ICONS[l.icon?.toLowerCase() ?? ''] ?? Mail,
          label: l.platform,
          value: displayValue(l.platform, l.url),
          href: l.url,
        }))
      : fallbackDetails;

  return (
    <section id="contact" className="section relative overflow-hidden py-16 sm:py-24">
      <div className="shell relative z-10">
        
        <SectionHeading
          eyebrow="Get In Touch"
          title="Let's Build Something Great Together"
        />
        <Reveal delay={0.1}>
          <p className="mt-4 text-[14px] text-slate-500 dark:text-slate-400">
            Have a project in mind? Let&apos;s discuss how I can help.
          </p>
        </Reveal>

        <div className="mt-16 grid items-start gap-12 lg:grid-cols-[1fr_1.2fr]">
          {/* Left: Contact Info */}
          <Reveal>
            <div className="rounded-2xl border border-black/5 bg-white/40 p-8 shadow-sm backdrop-blur-sm dark:border-white/5 dark:bg-[#0a0f25]/40">
              <h3 className="text-[18px] font-bold text-slate-800 dark:text-slate-100">
                Contact Information
              </h3>
              <p className="mt-3 text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">
                I&apos;m currently available for freelance work and full-time opportunities.
                Whether you have a question or just want to say hi, I&apos;ll try my best
                to get back to you!
              </p>

              <RevealGroup as="ul" className="mt-8 space-y-6" stagger={0.1}>
                {details.map(({ Icon, label, value, href }) => (
                  <RevealItem key={label} as="li">
                    <div className="group flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-black/5 bg-white transition-colors group-hover:border-indigo-500/30 group-hover:bg-indigo-50 dark:border-white/5 dark:bg-white/5 dark:group-hover:border-indigo-500/30 dark:group-hover:bg-indigo-500/10">
                        <Icon className="h-5 w-5 text-slate-500 transition-colors group-hover:text-indigo-600 dark:text-slate-400 dark:group-hover:text-indigo-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5">{label}</p>
                        {href ? (
                          <a href={href} className="block truncate text-[14px] font-semibold text-slate-800 transition-colors hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400">
                            {value}
                          </a>
                        ) : (
                          <p className="truncate text-[14px] font-semibold text-slate-800 dark:text-slate-200">{value}</p>
                        )}
                      </div>
                    </div>
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </Reveal>

          {/* Right: Form */}
          <Reveal delay={0.2}>
            <ContactForm />
          </Reveal>
        </div>

      </div>
    </section>
  );
}
