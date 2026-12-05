import 'server-only';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export type AdminVerificationResult =
  | { ok: true; adminUserId: string }
  | { ok: false; response: NextResponse };

/**
 * Verifies the caller's session via `@supabase/ssr` (`server.ts`, HttpOnly cookies)
 * and confirms `profiles.role === 'admin'`. Returns 401 or 403 JSON responses cleanly.
 */
export async function verifyAdminSession(
  logPrefix = 'admin'
): Promise<AdminVerificationResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Autentikasi diperlukan.' },
        { status: 401 }
      ),
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    console.error(
      `[${logPrefix}] Role verification error:`,
      profileError.message
    );
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Gagal memverifikasi izin administrator.' },
        { status: 500 }
      ),
    };
  }

  if (profile?.role !== 'admin') {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Akses ditolak. Khusus administrator.' },
        { status: 403 }
      ),
    };
  }

  return { ok: true, adminUserId: user.id };
}
