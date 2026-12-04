import { NextResponse, type NextRequest } from 'next/server';
import { findShippingCityById } from '@/lib/constants/cities';
import { encryptPII } from '@/lib/crypto';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { getUserAddresses, mapAddressRow } from '@/lib/queries/account';
import { createClient } from '@/lib/supabase/server';
import {
  addressGetQuerySchema,
  createAddressBodySchema,
  MAX_ADDRESSES_PER_USER,
} from '@/lib/validators/address';
import { cleanSearchParams } from '@/lib/validators/catalog';

export async function GET(request: NextRequest) {
  try {
    const queryCheck = addressGetQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryCheck.success) {
      return NextResponse.json(
        { error: 'Parameter query alamat tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk mengakses buku alamat.' },
        { status: 401 }
      );
    }

    const addresses = await getUserAddresses(user.id);
    return NextResponse.json({ data: addresses }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/addresses] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat daftar alamat tersimpan.' },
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
        { error: 'Autentikasi diperlukan untuk menambahkan alamat.' },
        { status: 401 }
      );
    }

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 16_384 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = createAddressBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? 'Data alamat pengiriman tidak valid.',
        },
        { status: 400 }
      );
    }

    const authoritativeCity = findShippingCityById(parsed.data.city_id);
    if (!authoritativeCity) {
      return NextResponse.json(
        {
          error:
            'Kota tujuan pengiriman belum tersedia dalam jangkauan kargo kami.',
        },
        { status: 400 }
      );
    }

    const { data: existingRows, error: listError } = await supabase
      .from('user_addresses')
      .select('id, is_default')
      .eq('user_id', user.id);

    if (listError) {
      console.error('[POST /api/addresses] List error:', listError.message);
      return NextResponse.json(
        { error: 'Gagal memeriksa buku alamat.' },
        { status: 500 }
      );
    }

    const currentRows = existingRows ?? [];
    if (currentRows.length >= MAX_ADDRESSES_PER_USER) {
      return NextResponse.json(
        {
          error: `Maksimal ${MAX_ADDRESSES_PER_USER} alamat tersimpan per akun telah tercapai.`,
        },
        { status: 400 }
      );
    }

    const effectiveIsDefault =
      currentRows.length === 0 ? true : Boolean(parsed.data.is_default);

    if (effectiveIsDefault && currentRows.some((row) => row.is_default)) {
      const { error: resetError } = await supabase
        .from('user_addresses')
        .update({ is_default: false })
        .eq('user_id', user.id)
        .eq('is_default', true);

      if (resetError) {
        console.error(
          '[POST /api/addresses] Failed resetting previous default:',
          resetError.message
        );
        return NextResponse.json(
          { error: 'Gagal mengatur alamat utama sebelumnya.' },
          { status: 500 }
        );
      }
    }

    const phoneEncrypted = encryptPII(parsed.data.phone);
    const addressEncrypted = encryptPII(parsed.data.address);

    const { data: created, error: insertError } = await supabase
      .from('user_addresses')
      .insert({
        user_id: user.id,
        label: parsed.data.label,
        recipient_name: parsed.data.recipient_name,
        phone_encrypted: phoneEncrypted,
        address_encrypted: addressEncrypted,
        city_id: authoritativeCity.cityId,
        city_name: authoritativeCity.cityName,
        province_name: authoritativeCity.provinceName,
        postal_code: parsed.data.postal_code,
        is_default: effectiveIsDefault,
      })
      .select(
        'id, user_id, label, recipient_name, phone_encrypted, address_encrypted, city_id, city_name, province_name, postal_code, is_default, created_at'
      )
      .single();

    if (insertError || !created) {
      console.error('[POST /api/addresses] Insert error:', insertError?.message);
      return NextResponse.json(
        { error: 'Gagal menyimpan alamat pengiriman baru.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: mapAddressRow(created) }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/addresses] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menyimpan alamat.' },
      { status: 500 }
    );
  }
}
