import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { enforceRateLimit, getClientIp } from '@/lib/ratelimit';
import { SUPABASE_COOKIE_OPTIONS } from '@/lib/supabase/cookie-options';
import {
  AUTHENTICATED_HOME_PATH,
  sanitizeNextPath,
} from '@/lib/validators/auth';
import type { Database } from '@/types/database';

const PROTECTED_PAGE_PREFIXES = ['/checkout', '/account', '/orders', '/admin'];
const GUEST_ONLY_PATHS = ['/login', '/register'];
const RATE_LIMITED_AUTH_PATHS = new Set([
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/reset-password',
  '/login',
  '/register',
]);

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function redirectWithCookies(
  target: URL,
  sourceResponse: NextResponse
): NextResponse {
  const redirectResponse = NextResponse.redirect(target);

  for (const cookie of sourceResponse.cookies.getAll()) {
    redirectResponse.cookies.set(cookie);
  }

  for (const headerName of ['cache-control', 'expires', 'pragma']) {
    const value = sourceResponse.headers.get(headerName);
    if (value) {
      redirectResponse.headers.set(headerName, value);
    }
  }

  return redirectResponse;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. External payment webhooks bypass session handling
  if (matchesPrefix(pathname, '/api/webhooks')) {
    return NextResponse.next();
  }

  // 2. Enforce Upstash sliding-window rate limit (5 req/min) on auth mutations
  if (request.method === 'POST' && RATE_LIMITED_AUTH_PATHS.has(pathname)) {
    const ip = getClientIp(request);
    const rateResult = await enforceRateLimit('auth', ip);

    if (!rateResult.success) {
      return NextResponse.json(
        {
          error:
            'Terlalu banyak percobaan autentikasi. Silakan tunggu sekitar 1 menit.',
        },
        {
          status: 429,
          headers: rateResult.headers,
        }
      );
    }
  }

  // 3. Refresh & validate `@supabase/ssr` HttpOnly cookie session
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookieOptions: SUPABASE_COOKIE_OPTIONS,
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        supabaseResponse = NextResponse.next({
          request,
        });

        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, {
            ...options,
            ...SUPABASE_COOKIE_OPTIONS,
          });
        });

        Object.entries(headers).forEach(([key, value]) => {
          supabaseResponse.headers.set(key, value);
        });
      },
    },
  });

  // IMPORTANT: Call getUser() immediately after createServerClient to refresh
  // expired tokens and verify the session with Supabase Auth.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAdminPage = matchesPrefix(pathname, '/admin');
  const isAdminApi = matchesPrefix(pathname, '/api/admin');
  const isProtectedPage = PROTECTED_PAGE_PREFIXES.some((prefix) =>
    matchesPrefix(pathname, prefix)
  );
  const isGuestOnlyPage = GUEST_ONLY_PATHS.some((path) => pathname === path);

  // 4. Protect /api/admin/* endpoints
  if (isAdminApi) {
    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan.' },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Akses ditolak. Khusus administrator.' },
        { status: 403 }
      );
    }

    return supabaseResponse;
  }

  // 5. Protect customer & admin pages (/checkout, /account, /orders, /admin)
  if (isProtectedPage && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.search = '';
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    return redirectWithCookies(loginUrl, supabaseResponse);
  }

  // 6. Enforce profiles.role === 'admin' on /admin/*
  if (isAdminPage && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.role !== 'admin') {
      const fallbackUrl = request.nextUrl.clone();
      fallbackUrl.pathname = AUTHENTICATED_HOME_PATH;
      fallbackUrl.search = '';
      return redirectWithCookies(fallbackUrl, supabaseResponse);
    }
  }

  // 7. Redirect authenticated users away from guest-only pages (/login, /register)
  if (isGuestOnlyPage && user) {
    const safeNext = sanitizeNextPath(
      request.nextUrl.searchParams.get('next'),
      AUTHENTICATED_HOME_PATH
    );
    const targetUrl = new URL(safeNext, request.url);
    return redirectWithCookies(targetUrl, supabaseResponse);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static files, image optimization,
     * metadata files, and static media assets.
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|glb|usdz)$).*)',
  ],
};
