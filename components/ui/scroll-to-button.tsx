'use client';

import type { ReactNode } from 'react';
import { scrollToId } from '@/lib/utils';

/**
 * The smallest possible client boundary around a smooth-scroll button.
 *
 * It exists so its parent does not have to be a client component. The hero's
 * only interactive element was this one `onClick`, and that single handler was
 * enough to pull the entire hero — including the visual panel, its five
 * floating cards and the code panel — into the browser bundle. Isolating the
 * handler here lets all of that markup render on the server instead.
 *
 * Styling stays entirely in the caller's `className`, so this stays generic
 * and the button renders byte-identically to the inline version it replaced.
 */
export function ScrollToButton({
  targetId,
  className,
  children,
}: {
  targetId: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" onClick={() => scrollToId(targetId)} className={className}>
      {children}
    </button>
  );
}
