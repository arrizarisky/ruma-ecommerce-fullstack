import { NextResponse, type NextRequest } from 'next/server';
import { getSmartRecommendations } from '@/lib/queries/recommendations';
import {
  cleanSearchParams,
  recommendationsQuerySchema,
} from '@/lib/validators/catalog';

export async function GET(request: NextRequest) {
  try {
    const rawParams = cleanSearchParams(request.nextUrl.searchParams);
    const parsed = recommendationsQuerySchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Parameter kueri rekomendasi tidak valid.' },
        { status: 400 }
      );
    }

    const recommendations = await getSmartRecommendations(parsed.data);
    return NextResponse.json({ data: recommendations }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/recommendations] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat rekomendasi produk.' },
      { status: 500 }
    );
  }
}
