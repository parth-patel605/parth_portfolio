'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

type Theme = 'light' | 'dark';

/**
 * Dark is the default; the toggle is opt-in and persisted to localStorage.
 * The pre-paint script in `app/layout.tsx` applies the stored value.
 *
 * The initial state must match what the server renders (`data-theme="dark"`
 * on <html>), or hydration would reconcile against different markup. The
 * effect below then re-syncs to whatever that pre-paint script actually
 * applied, which is the only moment the real value becomes knowable.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    const current =
      (document.documentElement.getAttribute('data-theme') as Theme | null) ??
      'dark';
    setTheme(current);
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage can be unavailable in private mode — ignore. */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      }
      title="Toggle theme"
      className={cn('icon-btn', className)}
    >
      {theme === 'dark' ? (
        <Sun aria-hidden className="h-[17px] w-[17px]" strokeWidth={1.9} />
      ) : (
        <Moon aria-hidden className="h-[17px] w-[17px]" strokeWidth={1.9} />
      )}
    </button>
  );
}
