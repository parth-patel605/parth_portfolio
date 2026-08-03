import { Github, Linkedin, Mail, Twitter } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { site } from '@/data/site';
import { cn } from '@/lib/utils';

export type SocialTone = 'light' | 'dark';
export type SocialLinkItem = { platform: string; url: string; icon: string };

/**
 * Exactly the platforms the "Icon" select in /admin/social-links offers.
 * Keeping this list in lockstep with that select means every choice an admin
 * can actually make renders correctly — no option that silently falls back
 * to a generic envelope icon.
 */
const ICONS: Record<string, LucideIcon> = {
  github: Github,
  linkedin: Linkedin,
  twitter: Twitter,
  x: Twitter,
  mail: Mail,
  email: Mail,
};

const fallbackLinks: SocialLinkItem[] = [
  { platform: 'GitHub', url: site.socials.github, icon: 'github' },
  { platform: 'LinkedIn', url: site.socials.linkedin, icon: 'linkedin' },
  { platform: 'Twitter / X', url: site.socials.twitter, icon: 'twitter' },
  { platform: 'Email', url: `mailto:${site.email}`, icon: 'mail' },
];

/**
 * Renders the icon row used in the Hero, Footer and Contact section.
 *
 * `links` comes from the social_links table (via page.tsx); without it this
 * falls back to the bundled list, so the icons never disappear if Supabase is
 * briefly unreachable. All three call sites now share one data source instead
 * of Contact alone reading the database while Hero/Footer stayed hardcoded.
 */
export function SocialLinks({
  links,
  tone = 'light',
  size = 'md',
  className,
}: {
  links?: SocialLinkItem[];
  tone?: SocialTone;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const items = links?.length ? links : fallbackLinks;
  const box = size === 'sm' ? 'h-9 w-9' : 'h-10 w-10';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]';

  return (
    <ul className={cn('flex items-center gap-2.5', className)}>
      {items.map(({ platform, url, icon }) => {
        const Icon = ICONS[icon?.toLowerCase()] ?? Mail;
        const isMail = url.startsWith('mailto:');
        return (
          <li key={platform}>
            <a
              href={url}
              aria-label={platform}
              title={platform}
              {...(isMail ? {} : { target: '_blank', rel: 'noreferrer noopener' })}
              className={cn(
                'inline-flex items-center justify-center rounded-xl border transition-all duration-200 hover:-translate-y-0.5',
                box,
                tone === 'light'
                  ? 'border-line bg-surface text-muted shadow-card hover:border-brand-300 hover:text-brand-600 hover:shadow-card-hover'
                  : 'border-night-line bg-night-soft text-slate-400 hover:border-brand-600/60 hover:bg-brand-600 hover:text-white',
              )}
            >
              <Icon className={iconSize} strokeWidth={1.9} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
