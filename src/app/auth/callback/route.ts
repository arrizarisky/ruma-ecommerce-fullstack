import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { getSiteUrl } from '@/lib/site-url';
import { createClient } from '@/lib/supabase/server';
import {
  AUTHENTICATED_HOME_PATH,
  sanitizeNextPath,
} from '@/lib/validators/auth';

const ALLOWED_OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]);

/**
 * Handles Supabase Auth email verification & recovery callbacks (PKCE `code`
 * or `token_hash`), setting HttpOnly session cookies before redirecting.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const typeParam = searchParams.get('type');
  const nextPath = sanitizeNextPath(
    searchParams.get('next'),
    AUTHENTICATED_HOME_PATH
  );
  const origin = getSiteUrl();

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${nextPath}`);
    }
    console.warn('[auth/callback] exchangeCodeForSession warning:', error.message);
    return NextResponse.redirect(`${origin}/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (tokenHash && typeParam && ALLOWED_OTP_TYPES.has(typeParam as EmailOtpType)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: typeParam as EmailOtpType,
    });
    if (!error) {
      return NextResponse.redirect(`${origin}${nextPath}`);
    }
    console.warn('[auth/callback] verifyOtp warning:', error.message);
  }

  return NextResponse.redirect(`${origin}/login`);
}

