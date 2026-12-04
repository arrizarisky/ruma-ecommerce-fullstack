import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { resetPasswordSchema } from '@/lib/validators/auth';

function getTrustedSiteOrigin(): string {
  const configured =
    process.env.SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : '');

  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      console.warn('[api/auth/reset-password] Invalid SITE_URL env; using fallback.');
    }
  }

  return 'http://localhost:3000';
}

export async function POST(request: Request) {
  try {
    const rawBody: unknown = await request.json();
    const parsed = resetPasswordSchema.safeParse(rawBody);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ?? 'Alamat email tidak valid.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const origin = getTrustedSiteOrigin();
    const supabase = await createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      {
        redirectTo: `${origin}/account`,
      }
    );

    if (error) {
      // Log server-side only; return generic success to prevent email enumeration.
      console.warn('[api/auth/reset-password] Supabase reset warning:', error.message);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/auth/reset-password] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal mengirim tautan pemulihan. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
