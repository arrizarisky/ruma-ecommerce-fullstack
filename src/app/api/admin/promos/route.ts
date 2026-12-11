import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { fetchAdminPromoCodesWithClient } from '@/lib/queries/admin-promos';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdminSession } from '@/lib/supabase/verify-admin';
import {
  adminPromosQuerySchema,
  createAdminPromoBodySchema,
} from '@/lib/validators/admin-promos';
import { cleanSearchParams } from '@/lib/validators/catalog';

function revalidatePromoRoutes() {
  revalidatePath('/admin/promos');
  revalidatePath('/cart');
  revalidatePath('/checkout');
}

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/promos');
    if (!auth.ok) return auth.response;

    const queryParsed = adminPromosQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryParsed.success) {
      return NextResponse.json(
        { error: 'Parameter permintaan kode promo admin tidak valid.' },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const promos = await fetchAdminPromoCodesWithClient(admin);

    return NextResponse.json(
      { data: { promos } },
      {
        status: 200,
        headers: {
          'Cache-Control': 'private, no-store',
        },
      }
    );
  } catch (err) {
    console.error('[GET /api/admin/promos] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat daftar kode promo admin.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/promos');
    if (!auth.ok) return auth.response;

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 16_384 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = createAdminPromoBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembuatan kode promo tidak valid.',
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const admin = createAdminClient();
    const nowIso = new Date().toISOString();

    const { data: createdPromo, error: insertError } = await admin
      .from('promo_codes')
      .insert({
        code: payload.code,
        title: payload.title,
        description:
          payload.description && payload.description.length > 0
            ? payload.description
            : null,
        discount_type: payload.discount_type,
        discount_value: payload.discount_value,
        max_discount_amount:
          payload.discount_type === 'percentage'
            ? (payload.max_discount_amount ?? null)
            : null,
        min_purchase_amount: payload.min_purchase_amount,
        usage_limit: payload.usage_limit ?? null,
        per_user_limit: payload.per_user_limit,
        new_user_only: payload.new_user_only,
        starts_at: payload.starts_at ?? nowIso,
        expires_at: payload.expires_at ?? null,
        is_active: payload.is_active,
        updated_at: nowIso,
      })
      .select('*')
      .single();

    if (insertError || !createdPromo) {
      if (insertError?.code === '23505') {
        return NextResponse.json(
          { error: `Kode promo "${payload.code}" sudah terdaftar.` },
          { status: 409 }
        );
      }
      console.error(
        '[POST /api/admin/promos] Insert error:',
        insertError?.message
      );
      return NextResponse.json(
        { error: 'Gagal menyimpan kode promo baru.' },
        { status: 500 }
      );
    }

    revalidatePromoRoutes();
    return NextResponse.json({ data: { promo: createdPromo } }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/admin/promos] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat kode promo.' },
      { status: 500 }
    );
  }
}
