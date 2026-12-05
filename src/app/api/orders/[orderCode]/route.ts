import { NextResponse, type NextRequest } from 'next/server';
import { getAuthenticatedOrderDetailByCode } from '@/lib/queries/orders';
import { createClient } from '@/lib/supabase/server';
import { orderCodeParamsSchema } from '@/lib/validators/tracking';

export async function GET(
  _request: NextRequest,
  context: RouteContext<'/api/orders/[orderCode]'>
) {
  try {
    const rawParams = await context.params;
    const paramParsed = orderCodeParamsSchema.safeParse(rawParams);
    if (!paramParsed.success) {
      return NextResponse.json(
        { error: 'Format kode pesanan tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk melihat detail pesanan.' },
        { status: 401 }
      );
    }

    const detail = await getAuthenticatedOrderDetailByCode(
      supabase,
      paramParsed.data.orderCode
    );

    if (!detail) {
      return NextResponse.json(
        { error: 'Pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { data: detail },
      {
        status: 200,
        headers: {
          'Cache-Control': 'private, no-store',
        },
      }
    );
  } catch (err) {
    console.error('[GET /api/orders/[orderCode]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat detail pesanan.' },
      { status: 500 }
    );
  }
}
