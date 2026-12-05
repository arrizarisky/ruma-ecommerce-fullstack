import { NextResponse, type NextRequest } from 'next/server';
import { createWarrantyEvidenceSignedUrl } from '@/lib/storage';
import { createClient } from '@/lib/supabase/server';
import { claimIdParamsSchema } from '@/lib/validators/claim';

export async function GET(
  _request: NextRequest,
  context: RouteContext<'/api/claims/[id]/evidence'>
) {
  try {
    const rawParams = await context.params;
    const paramParsed = claimIdParamsSchema.safeParse(rawParams);
    if (!paramParsed.success) {
      return NextResponse.json(
        { error: 'Format ID klaim garansi tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk mengakses video bukti garansi.' },
        { status: 401 }
      );
    }

    const [{ data: profile }, { data: claim, error: claimError }] =
      await Promise.all([
        supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .maybeSingle(),
        supabase
          .from('warranty_claims')
          .select('id, user_id, unboxing_video_url')
          .eq('id', paramParsed.data.id)
          .maybeSingle(),
      ]);

    if (claimError) {
      console.error(
        '[GET /api/claims/[id]/evidence] Claim lookup error:',
        claimError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa data klaim garansi.' },
        { status: 500 }
      );
    }

    if (!claim) {
      return NextResponse.json(
        { error: 'Klaim garansi tidak ditemukan.' },
        { status: 404 }
      );
    }

    const isOwner = claim.user_id === user.id;
    const isAdmin = profile?.role === 'admin';
    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: 'Anda tidak berhak mengakses video bukti klaim ini.' },
        { status: 403 }
      );
    }

    const signedResult = await createWarrantyEvidenceSignedUrl(
      supabase,
      claim.unboxing_video_url
    );

    if (!signedResult.ok) {
      return NextResponse.json(
        { error: signedResult.error },
        { status: signedResult.status }
      );
    }

    return NextResponse.json(
      {
        signedUrl: signedResult.signedUrl,
        expiresIn: signedResult.expiresIn,
        data: {
          signedUrl: signedResult.signedUrl,
          expiresIn: signedResult.expiresIn,
        },
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'private, no-store',
        },
      }
    );
  } catch (err) {
    console.error('[GET /api/claims/[id]/evidence] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal membuat tautan aman video bukti garansi.' },
      { status: 500 }
    );
  }
}
