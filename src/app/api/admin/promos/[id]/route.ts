import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdminSession } from '@/lib/supabase/verify-admin';
import {
  promoCodeIdParamsSchema,
  updateAdminPromoBodySchema,
} from '@/lib/validators/admin-promos';
import type { TablesUpdate } from '@/types/database';

function revalidatePromoRoutes() {
  revalidatePath('/admin/promos');
  revalidatePath('/cart');
  revalidatePath('/checkout');
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext<'/api/admin/promos/[id]'>
) {
  try {
    const auth = await verifyAdminSession('api/admin/promos/[id]');
    if (!auth.ok) return auth.response;

    const rawParams = await context.params;
    const paramsParsed = promoCodeIdParamsSchema.safeParse(rawParams);
    if (!paramsParsed.success) {
      return NextResponse.json(
        { error: 'ID kode promo tidak valid.' },
        { status: 400 }
      );
    }
    const promoId = paramsParsed.data.id;

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 16_384 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = updateAdminPromoBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembaruan kode promo tidak valid.',
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const admin = createAdminClient();

    const { data: existingPromo, error: lookupError } = await admin
      .from('promo_codes')
      .select(
        'id, discount_type, discount_value, starts_at, expires_at'
      )
      .eq('id', promoId)
      .maybeSingle();

    if (lookupError) {
      console.error(
        '[PATCH /api/admin/promos/[id]] Lookup error:',
        lookupError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa data kode promo.' },
        { status: 500 }
      );
    }

    if (!existingPromo) {
      return NextResponse.json(
        { error: 'Kode promo tidak ditemukan.' },
        { status: 404 }
      );
    }

    const finalDiscountType =
      payload.discount_type ?? existingPromo.discount_type;
    const finalDiscountValue =
      payload.discount_value ?? existingPromo.discount_value;

    if (finalDiscountType === 'percentage' && finalDiscountValue > 100) {
      return NextResponse.json(
        {
          error: 'Nilai diskon persentase harus antara 1% hingga 100%.',
        },
        { status: 400 }
      );
    }

    const finalStartsAt = payload.starts_at ?? existingPromo.starts_at;
    const finalExpiresAt =
      payload.expires_at !== undefined
        ? payload.expires_at
        : existingPromo.expires_at;

    if (
      finalExpiresAt &&
      new Date(finalExpiresAt) <= new Date(finalStartsAt)
    ) {
      return NextResponse.json(
        {
          error: 'Tanggal berakhir harus lebih lambat dari tanggal mulai.',
        },
        { status: 400 }
      );
    }

    const updateFields: TablesUpdate<'promo_codes'> = {
      updated_at: new Date().toISOString(),
    };

    if (payload.code !== undefined) updateFields.code = payload.code;
    if (payload.title !== undefined) updateFields.title = payload.title;
    if (payload.description !== undefined) {
      updateFields.description =
        payload.description && payload.description.length > 0
          ? payload.description
          : null;
    }
    if (payload.discount_type !== undefined) {
      updateFields.discount_type = payload.discount_type;
      if (payload.discount_type === 'fixed') {
        updateFields.max_discount_amount = null;
      }
    }
    if (payload.discount_value !== undefined) {
      updateFields.discount_value = payload.discount_value;
    }
    if (
      payload.max_discount_amount !== undefined &&
      finalDiscountType === 'percentage'
    ) {
      updateFields.max_discount_amount = payload.max_discount_amount;
    }
    if (payload.min_purchase_amount !== undefined) {
      updateFields.min_purchase_amount = payload.min_purchase_amount;
    }
    if (payload.usage_limit !== undefined) {
      updateFields.usage_limit = payload.usage_limit;
    }
    if (payload.per_user_limit !== undefined) {
      updateFields.per_user_limit = payload.per_user_limit;
    }
    if (payload.new_user_only !== undefined) {
      updateFields.new_user_only = payload.new_user_only;
    }
    if (payload.starts_at !== undefined) {
      updateFields.starts_at = payload.starts_at;
    }
    if (payload.expires_at !== undefined) {
      updateFields.expires_at = payload.expires_at;
    }
    if (payload.is_active !== undefined) {
      updateFields.is_active = payload.is_active;
    }

    const { data: updatedPromo, error: updateError } = await admin
      .from('promo_codes')
      .update(updateFields)
      .eq('id', promoId)
      .select('*')
      .single();

    if (updateError || !updatedPromo) {
      if (updateError?.code === '23505') {
        return NextResponse.json(
          { error: 'Kode promo tersebut sudah digunakan promo lain.' },
          { status: 409 }
        );
      }
      console.error(
        '[PATCH /api/admin/promos/[id]] Update error:',
        updateError?.message
      );
      return NextResponse.json(
        { error: 'Gagal memperbarui kode promo.' },
        { status: 500 }
      );
    }

    revalidatePromoRoutes();
    return NextResponse.json({ data: { promo: updatedPromo } }, { status: 200 });
  } catch (err) {
    console.error('[PATCH /api/admin/promos/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui kode promo.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<'/api/admin/promos/[id]'>
) {
  try {
    const auth = await verifyAdminSession('api/admin/promos/[id]');
    if (!auth.ok) return auth.response;

    const rawParams = await context.params;
    const paramsParsed = promoCodeIdParamsSchema.safeParse(rawParams);
    if (!paramsParsed.success) {
      return NextResponse.json(
        { error: 'ID kode promo tidak valid.' },
        { status: 400 }
      );
    }
    const promoId = paramsParsed.data.id;

    const admin = createAdminClient();
    const { data: deleted, error: deleteError } = await admin
      .from('promo_codes')
      .delete()
      .eq('id', promoId)
      .select('id')
      .maybeSingle();

    if (deleteError) {
      console.error(
        '[DELETE /api/admin/promos/[id]] Delete error:',
        deleteError.message
      );
      return NextResponse.json(
        { error: 'Gagal menghapus kode promo.' },
        { status: 500 }
      );
    }

    if (!deleted) {
      return NextResponse.json(
        { error: 'Kode promo tidak ditemukan.' },
        { status: 404 }
      );
    }

    revalidatePromoRoutes();
    return NextResponse.json(
      { data: { deletedId: deleted.id } },
      { status: 200 }
    );
  } catch (err) {
    console.error('[DELETE /api/admin/promos/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus kode promo.' },
      { status: 500 }
    );
  }
}
