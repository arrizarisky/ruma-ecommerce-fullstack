import { NextResponse, type NextRequest } from 'next/server';
import { findShippingCityById } from '@/lib/constants/cities';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import {
  computeWeightSummary,
  getShippingQuotes,
  loadVariantDimensions,
} from '@/lib/shipping';
import { createClient } from '@/lib/supabase/server';
import { shippingCalculateBodySchema } from '@/lib/validators/checkout';
import type { ShippingCalculationResult } from '@/types/shipping';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk menghitung ongkos kirim kargo.' },
        { status: 401 }
      );
    }

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 8192 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = shippingCalculateBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Parameter kalkulasi ongkir tidak valid.',
        },
        { status: 400 }
      );
    }

    const city = findShippingCityById(parsed.data.destination_city_id);
    if (!city) {
      return NextResponse.json(
        {
          error:
            'Kota tujuan pengiriman belum tersedia dalam jangkauan kargo kami.',
        },
        { status: 400 }
      );
    }

    const variantIds = parsed.data.items.map((item) => item.variant_id);
    const variantsMap = await loadVariantDimensions(supabase, variantIds);

    for (const item of parsed.data.items) {
      if (!variantsMap.has(item.variant_id)) {
        return NextResponse.json(
          {
            error:
              'Salah satu varian produk tidak ditemukan atau sudah tidak aktif.',
          },
          { status: 404 }
        );
      }
    }

    const weight = computeWeightSummary(variantsMap, parsed.data.items);
    const options = await getShippingQuotes(city, weight);

    const payload: ShippingCalculationResult = {
      destination: {
        cityId: city.cityId,
        cityName: city.cityName,
        provinceName: city.provinceName,
        tier: city.tier,
      },
      weight,
      options,
    };

    return NextResponse.json({ data: payload }, { status: 200 });
  } catch (err) {
    console.error('[POST /api/shipping/calculate] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal menghitung estimasi ongkos kirim kargo.' },
      { status: 500 }
    );
  }
}
