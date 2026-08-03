import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import type { Database } from '@/types/database.types';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
const configured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Refreshes the auth cookie and gates /admin.
 *
 * This is a convenience guard: it keeps signed-out visitors out of the UI and
 * avoids a flash of the dashboard. It is NOT the security boundary — RLS is.
 * Even if this were bypassed entirely, the anon key still cannot read or write
 * anything an admin policy protects.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const isAdminRoute = request.nextUrl.pathname.startsWith('/admin');
  const isLoginRoute = request.nextUrl.pathname === '/admin/login';
  // The one-time bootstrap page guards itself in Postgres, so it must stay
  // reachable while signed out — otherwise the first admin can never be made.
  const isSetupRoute = request.nextUrl.pathname === '/admin/setup';

  // Without Supabase there is no admin at all — send /admin to a setup notice.
  if (!configured) {
    if (isAdminRoute && !isLoginRoute && !isSetupRoute) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.searchParams.set('setup', '1');
      return NextResponse.redirect(url);
    }
    return response;
  }

  const supabase = createServerClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // getUser() revalidates against the auth server; getSession() would trust a
  // cookie the client could have forged.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isAdminRoute && !isLoginRoute && !isSetupRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    url.searchParams.set('next', request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  if (isLoginRoute && user) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return response;
}
