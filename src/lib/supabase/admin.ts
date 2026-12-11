import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

/**
 * Privileged Supabase Admin client (`SUPABASE_SERVICE_ROLE_KEY`, bypasses RLS).
 *
 * STRICT ALLOWLIST (AGENTS.md Section 2) — ONLY import this module in:
 * 1. `src/app/api/webhooks/midtrans/route.ts` (after SHA-512 signature check)
 * 2. `src/app/api/track/route.ts` (non-PII status/event projection only)
 * 3. `src/app/api/admin/**\/route.ts` (after `profiles.role === 'admin'` check)
 * 4. `src/app/api/checkout/route.ts` (after `getUser()` & Zod validation, for `create_order_atomic`)
 * 5. `src/app/api/promo/validate/route.ts` (after `getUser()`, rate limit & Zod validation; exact-code lookup only, never returns promo list)
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY'
    );
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
