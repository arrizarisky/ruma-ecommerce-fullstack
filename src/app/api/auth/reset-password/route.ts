import { NextResponse } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { getSiteUrl } from '@/lib/site-url';
import { createClient } from '@/lib/supabase/server';
import { resetPasswordSchema } from '@/lib/validators/auth';

export async function POST(request: Request) {
  try {
    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 4_096 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = resetPasswordSchema.safeParse(bodyResult.data);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ?? 'Alamat email tidak valid.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const origin = getSiteUrl();
    const supabase = await createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      {
        redirectTo: `${origin}/auth/callback?next=/account`,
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
