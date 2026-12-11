import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { getUserWarrantyClaims } from '@/lib/queries/account';
import {
  MAX_WARRANTY_VIDEO_BYTES,
  removeStorageObjectsSafe,
  STORAGE_BUCKETS,
  uploadWarrantyEvidenceVideo,
} from '@/lib/storage';
import { createClient } from '@/lib/supabase/server';
import { cleanSearchParams } from '@/lib/validators/catalog';
import {
  createClaimFieldsSchema,
  customerClaimsQuerySchema,
} from '@/lib/validators/claim';

const ALLOWED_CLAIM_FORM_KEYS = new Set([
  'order_id',
  'claim_type',
  'reason',
  'video',
]);

const MAX_CLAIM_MULTIPART_BYTES = MAX_WARRANTY_VIDEO_BYTES + 1024 * 1024;

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk mengakses klaim garansi.' },
        { status: 401 }
      );
    }

    const queryParsed = customerClaimsQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryParsed.success) {
      return NextResponse.json(
        { error: 'Parameter permintaan klaim garansi tidak valid.' },
        { status: 400 }
      );
    }

    const claims = await getUserWarrantyClaims(user.id);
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
    console.error('[GET /api/claims] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat riwayat klaim garansi.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk mengajukan klaim garansi.' },
        { status: 401 }
      );
    }

    const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
    if (!contentType.includes('multipart/form-data')) {
      return NextResponse.json(
        {
          error:
            'Content-Type wajib multipart/form-data dengan lampiran video bukti.',
        },
        { status: 415 }
      );
    }

    const contentLengthHeader = request.headers.get('content-length');
    if (contentLengthHeader !== null) {
      const parsedLength = Number(contentLengthHeader);
      if (
        Number.isFinite(parsedLength) &&
        parsedLength > MAX_CLAIM_MULTIPART_BYTES
      ) {
        return NextResponse.json(
          {
            error:
              'Ukuran berkas unggahan melebihi batas maksimal video 30 MB.',
          },
          { status: 413 }
        );
      }
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: 'Gagal membaca formulir unggahan klaim garansi.' },
        { status: 400 }
      );
    }

    for (const key of formData.keys()) {
      if (!ALLOWED_CLAIM_FORM_KEYS.has(key)) {
        return NextResponse.json(
          { error: 'Terdapat field formulir klaim yang tidak diizinkan.' },
          { status: 400 }
        );
      }
    }

    const parsedFields = createClaimFieldsSchema.safeParse({
      order_id: formData.get('order_id'),
      claim_type: formData.get('claim_type'),
      reason: formData.get('reason'),
    });

    if (!parsedFields.success) {
      return NextResponse.json(
        {
          error:
            parsedFields.error.issues[0]?.message ??
            'Data pengajuan klaim garansi tidak valid.',
        },
        { status: 400 }
      );
    }

    const rawVideos = formData.getAll('video');
    if (rawVideos.length !== 1 || !(rawVideos[0] instanceof File)) {
      return NextResponse.json(
        {
          error:
            'Video bukti unboxing wajib dilampirkan (format MP4 atau WebM, maks. 30 MB).',
        },
        { status: 400 }
      );
    }

    const videoFile = rawVideos[0];
    const { order_id, claim_type, reason } = parsedFields.data;

    // 1. Verify order ownership & delivered/completed status via RLS (`server.ts`)
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, order_code, user_id, status')
      .eq('id', order_id)
      .maybeSingle();

    if (orderError) {
      console.error('[POST /api/claims] Order lookup error:', orderError.message);
      return NextResponse.json(
        { error: 'Gagal memeriksa data pesanan.' },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json(
        { error: 'Pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (order.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki izin mengajukan klaim pada pesanan ini.' },
        { status: 403 }
      );
    }

    if (order.status !== 'delivered' && order.status !== 'completed') {
      return NextResponse.json(
        {
          error:
            'Klaim garansi hanya dapat diajukan setelah pesanan berstatus delivered atau completed.',
        },
        { status: 403 }
      );
    }

    // 2. Validate MIME + magic bytes & upload video to private `warranty-evidence` bucket
    const uploadResult = await uploadWarrantyEvidenceVideo(
      supabase,
      user.id,
      order.id,
      videoFile
    );

    if (!uploadResult.ok) {
      return NextResponse.json(
        { error: uploadResult.error },
        { status: uploadResult.status }
      );
    }

    // 3. Persist claim with relative storage object path (never a public URL)
    const { data: createdClaim, error: insertError } = await supabase
      .from('warranty_claims')
      .insert({
        order_id: order.id,
        user_id: user.id,
        claim_type,
        reason,
        unboxing_video_url: uploadResult.relativePath,
        status: 'submitted',
      })
      .select(
        'id, order_id, claim_type, reason, status, admin_notes, created_at, updated_at'
      )
      .single();

    if (insertError || !createdClaim) {
      await removeStorageObjectsSafe(
        supabase,
        STORAGE_BUCKETS.warrantyEvidence,
        [uploadResult.relativePath]
      );
      console.error('[POST /api/claims] Insert error:', insertError?.message);
      return NextResponse.json(
        { error: 'Gagal menyimpan pengajuan klaim garansi.' },
        { status: 500 }
      );
    }

    revalidatePath('/account');
    revalidatePath('/admin/claims');

    return NextResponse.json(
      {
        data: {
          id: createdClaim.id,
          orderId: createdClaim.order_id,
          orderCode: order.order_code,
          claimType: createdClaim.claim_type,
          reason: createdClaim.reason,
          status: createdClaim.status,
          adminNotes: createdClaim.admin_notes,
          hasEvidenceVideo: true,
          createdAt: createdClaim.created_at,
          updatedAt: createdClaim.updated_at,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/claims] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengajukan klaim garansi.' },
      { status: 500 }
    );
  }
}
