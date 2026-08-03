import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  /*
   * /admin only.
   *
   * This previously matched every route except static assets, so the whole
   * Supabase SSR client — a 93 kB edge bundle — was instantiated on every
   * homepage and project-page request, parsed the cookie jar, and produced
   * nothing: `updateSession` has no effect outside /admin, and the public
   * pages read no session at all.
   *
   * Worse, it forced an edge invocation in front of pages that are now served
   * straight from the route cache, which is exactly the request path that
   * should touch no compute whatsoever.
   *
   * Restricting the matcher does not weaken anything. This was never the
   * security boundary — RLS is — and the session still refreshes on entry to
   * /admin, which is the only place a session is used. /admin/login and
   * /admin/setup are inside this prefix and keep their existing handling.
   */
  matcher: ['/admin/:path*'],
};
