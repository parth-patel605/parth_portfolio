type ClassValue = string | number | null | undefined | false | ClassValue[];

/** Tiny classnames helper — keeps the bundle free of an extra dependency. */
export function cn(...values: ClassValue[]): string {
  const out: string[] = [];
  for (const value of values) {
    if (!value) continue;
    if (Array.isArray(value)) {
      const nested = cn(...value);
      if (nested) out.push(nested);
    } else {
      out.push(String(value));
    }
  }
  return out.join(' ');
}

/**
 * Scrolls to a section id, honouring the sticky navbar height.
 *
 * The section ids (#about, #projects, …) only exist on the homepage. From
 * any other page — e.g. a project detail page — there is nothing to scroll
 * to, so this navigates home with the hash instead; the browser resolves
 * that to the same section on load.
 */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) {
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      window.location.href = `/#${id}`;
    }
    return;
  }
  const nav = 72;
  const top = el.getBoundingClientRect().top + window.scrollY - nav;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
}

/**
 * Locale-pinned date formatting for the admin dashboard.
 *
 * `toLocaleString()` with no locale argument resolves to the *host's* default
 * locale — the server process's OS locale, which is rarely the same as the
 * visitor's browser. In a Client Component that mismatch fails hydration
 * (React compares the server-rendered string against the client's re-render
 * and bails out); pinning 'en-US' everywhere makes the two agree unconditionally.
 */
export function formatDateTime(value: string | number | Date): string {
  return new Date(value).toLocaleString('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDate(value: string | number | Date): string {
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
}

/**
 * Resolves an admin-editable image URL, falling back when the value is
 * missing OR an empty string.
 *
 * `value ?? fallback` alone is not enough here: the admin's "clear image"
 * control sets the field to `''`, not `null`, and `''` is not nullish — so a
 * plain `??` would pass an empty string straight to `next/image`, which
 * throws ("Invalid src prop"). This is the same failure the Supabase-hostname
 * bug produced, from a different trigger.
 */
export function presentUrl(value: string | null | undefined, fallback: string): string {
  return value && value.trim() ? value : fallback;
}
