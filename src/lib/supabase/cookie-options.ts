import type { CookieOptionsWithName } from '@supabase/ssr';

/**
 * Shared cookie options for all server-side `@supabase/ssr` clients
 * (`src/lib/supabase/server.ts` and `src/proxy.ts`).
 *
 * Enforces `HttpOnly`, `SameSite=Lax`, and `Secure` (in production) so session
 * tokens are never exposed to client-side JavaScript (`document.cookie` / XSS).
 */
export const SUPABASE_COOKIE_OPTIONS: CookieOptionsWithName = {
  path: '/',
  sameSite: 'lax',
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
};
