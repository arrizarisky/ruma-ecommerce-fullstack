import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/types/database';
import { SUPABASE_COOKIE_OPTIONS } from './cookie-options';

/**
 * Server Supabase client for Server Components, Server Actions, and
 * authenticated Route Handlers. Reads and writes sessions strictly via
 * `HttpOnly` cookies managed by `@supabase/ssr`.
 */
export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY'
    );
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(url, anonKey, {
    cookieOptions: SUPABASE_COOKIE_OPTIONS,
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, {
              ...options,
              ...SUPABASE_COOKIE_OPTIONS,
            });
          });
        } catch {
          // Called from a Server Component where mutating response cookies is
          // disallowed. Safe to ignore because `src/proxy.ts` refreshes tokens.
        }
      },
    },
  });
}
