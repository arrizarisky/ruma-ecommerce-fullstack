import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database';

/**
 * Browser Supabase client (`NEXT_PUBLIC_SUPABASE_ANON_KEY`).
 *
 * Subject to full PostgreSQL RLS. Because RUMA enforces `HttpOnly` auth
 * cookies on the server, this client is intended for public/anon catalog reads
 * and Realtime subscriptions; authenticated reads/mutations go through
 * Server Components, Server Actions, or `/api/*` Route Handlers using
 * `src/lib/supabase/server.ts`.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY'
    );
  }

  return createBrowserClient<Database>(url, anonKey);
}
