import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { getAdminWarrantyClaims } from '@/lib/queries/admin-claims';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdminSession } from '@/lib/supabase/verify-admin';
import { cleanSearchParams } from '@/lib/validators/catalog';
import {
  adminClaimsQuerySchema,
  updateAdminClaimBodySchema,
} from '@/lib/validators/claim';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/claims');
    if (!auth.ok) return auth.response;

    const queryParsed = adminClaimsQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryParsed.success) {
      return NextResponse.json(
        { error: 'Parameter filter status klaim tidak valid.' },
        { status: 400 }
      );
    }

    const claims = await getAdminWarrantyClaims(queryParsed.data.status);
    return NextResponse.json(
      { data: claims },
      {
        status: 200,
        headers: {
          'Cache-Control': 'private, no-store',
        },
      }
    );
  } catch (err) {
    console.error('[GET /api/admin/claims] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat daftar klaim garansi admin.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/claims');
    if (!auth.ok) return auth.response;

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 8_192 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = updateAdminClaimBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembaruan status klaim tidak valid.',
        },
        { status: 400 }
      );
    }

    const { claim_id, status, admin_notes } = parsed.data;
    const normalizedNotes =
      typeof admin_notes === 'string' && admin_notes.trim().length > 0
        ? admin_notes.trim()
        : null;

    const admin = createAdminClient();
    const { data: existing, error: lookupError } = await admin
      .from('warranty_claims')
      .select('id')
      .eq('id', claim_id)
      .maybeSingle();

    if (lookupError) {
      console.error(
        '[PATCH /api/admin/claims] Claim lookup error:',
        lookupError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa data klaim garansi.' },
        { status: 500 }
      );
    }

    if (!existing) {
      return NextResponse.json(
        { error: 'Klaim garansi tidak ditemukan.' },
        { status: 404 }
      );
    }

    const { data: updatedClaim, error: updateError } = await admin
      .from('warranty_claims')
      .update({
        status,
        admin_notes: normalizedNotes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', claim_id)
      .select(
        'id, order_id, user_id, claim_type, reason, status, admin_notes, created_at, updated_at'
      )
      .single();

    if (updateError || !updatedClaim) {
      console.error(
        '[PATCH /api/admin/claims] Update error:',
        updateError?.message
      );
      return NextResponse.json(
        { error: 'Gagal menyimpan keputusan klaim garansi.' },
        { status: 500 }
      );
    }

    revalidatePath('/admin/claims');
    revalidatePath('/account');

    return NextResponse.json({ data: updatedClaim }, { status: 200 });
  } catch (err) {
    console.error('[PATCH /api/admin/claims] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses klaim garansi.' },
      { status: 500 }
    );
  }
}
