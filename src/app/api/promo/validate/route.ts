import { NextResponse, type NextRequest } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { validatePromoCodeForUser } from '@/lib/promo';
import { enforceRateLimit, getClientIp } from '@/lib/ratelimit';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { validatePromoBodySchema } from '@/lib/validators/promo';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rateResult = await enforceRateLimit('promo', ip);
    if (!rateResult.success) {
      return NextResponse.json(
        {
          error:
            'Terlalu banyak percobaan validasi promo. Silakan tunggu sebentar.',
        },
        { status: 429, headers: rateResult.headers }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Silakan masuk akun untuk menggunakan kode promo.' },
        { status: 401, headers: rateResult.headers }
      );
    }

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 4_096 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status, headers: rateResult.headers }
      );
    }

    const parsed = validatePromoBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Permintaan validasi kode promo tidak valid.',
        },
        { status: 400, headers: rateResult.headers }
      );
    }

    const admin = createAdminClient();
    const result = await validatePromoCodeForUser({
      supabase: admin,
      userId: user.id,
      userCreatedAt: user.created_at,
      code: parsed.data.code,
      subtotal: parsed.data.subtotal,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: 400, headers: rateResult.headers }
      );
    }

    return NextResponse.json(
      {
        valid: result.valid,
        code: result.code,
        title: result.title,
        discountType: result.discountType,
        discountValue: result.discountValue,
        discountAmount: result.discountAmount,
      },
      {
        status: 200,
        headers: {
          ...rateResult.headers,
          'Cache-Control': 'private, no-store',
        },
      }
    );
  } catch (err) {
    console.error('[POST /api/promo/validate] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memvalidasi kode promo. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
