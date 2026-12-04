import { NextResponse, type NextRequest } from 'next/server';
import { findShippingCityById } from '@/lib/constants/cities';
import { encryptPII } from '@/lib/crypto';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { mapAddressRow } from '@/lib/queries/account';
import { createClient } from '@/lib/supabase/server';
import {
  addressIdParamsSchema,
  updateAddressBodySchema,
} from '@/lib/validators/address';

export async function PATCH(
  request: NextRequest,
  context: RouteContext<'/api/addresses/[id]'>
) {
  try {
    const rawParams = await context.params;
    const paramParsed = addressIdParamsSchema.safeParse(rawParams);
    if (!paramParsed.success) {
      return NextResponse.json(
        { error: 'ID alamat tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk memperbarui alamat.' },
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

    const parsed = updateAddressBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? 'Data pembaruan alamat tidak valid.',
        },
        { status: 400 }
      );
    }

    const targetId = paramParsed.data.id;

    const { data: existing, error: fetchError } = await supabase
      .from('user_addresses')
      .select('id, is_default')
      .eq('id', targetId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (fetchError) {
      console.error('[PATCH /api/addresses/[id]] Lookup error:', fetchError.message);
      return NextResponse.json(
        { error: 'Gagal memeriksa alamat.' },
        { status: 500 }
      );
    }

    if (!existing) {
      return NextResponse.json(
        { error: 'Alamat tidak ditemukan.' },
        { status: 404 }
      );
    }

    const updatePayload: {
      label?: string;
      recipient_name?: string;
      phone_encrypted?: string;
      address_encrypted?: string;
      city_id?: string;
      city_name?: string;
      province_name?: string;
      postal_code?: string;
      is_default?: boolean;
    } = {};

    if (parsed.data.label !== undefined) {
      updatePayload.label = parsed.data.label;
    }
    if (parsed.data.recipient_name !== undefined) {
      updatePayload.recipient_name = parsed.data.recipient_name;
    }
    if (parsed.data.phone !== undefined) {
      updatePayload.phone_encrypted = encryptPII(parsed.data.phone);
    }
    if (parsed.data.address !== undefined) {
      updatePayload.address_encrypted = encryptPII(parsed.data.address);
    }
    if (parsed.data.city_id !== undefined) {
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
      updatePayload.city_id = authoritativeCity.cityId;
      updatePayload.city_name = authoritativeCity.cityName;
      updatePayload.province_name = authoritativeCity.provinceName;
    }
    if (parsed.data.postal_code !== undefined) {
      updatePayload.postal_code = parsed.data.postal_code;
    }

    // Manage single-default invariant cleanly across user's addresses
    if (parsed.data.is_default === true) {
      const { error: resetError } = await supabase
        .from('user_addresses')
        .update({ is_default: false })
        .eq('user_id', user.id)
        .neq('id', targetId)
        .eq('is_default', true);

      if (resetError) {
        console.error(
          '[PATCH /api/addresses/[id]] Default reset error:',
          resetError.message
        );
        return NextResponse.json(
          { error: 'Gagal memperbarui status alamat utama.' },
          { status: 500 }
        );
      }

      updatePayload.is_default = true;
    } else if (parsed.data.is_default === false && existing.is_default) {
      const { data: replacement } = await supabase
        .from('user_addresses')
        .select('id')
        .eq('user_id', user.id)
        .neq('id', targetId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (replacement) {
        await supabase
          .from('user_addresses')
          .update({ is_default: true })
          .eq('id', replacement.id)
          .eq('user_id', user.id);
        updatePayload.is_default = false;
      } else {
        // Keep true when it is the user's sole saved address
        updatePayload.is_default = true;
      }
    } else if (parsed.data.is_default === false) {
      updatePayload.is_default = false;
    }

    const { data: updated, error: updateError } = await supabase
      .from('user_addresses')
      .update(updatePayload)
      .eq('id', targetId)
      .eq('user_id', user.id)
      .select(
        'id, user_id, label, recipient_name, phone_encrypted, address_encrypted, city_id, city_name, province_name, postal_code, is_default, created_at'
      )
      .maybeSingle();

    if (updateError || !updated) {
      console.error(
        '[PATCH /api/addresses/[id]] Update error:',
        updateError?.message
      );
      return NextResponse.json(
        { error: 'Gagal memperbarui alamat pengiriman.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: mapAddressRow(updated) }, { status: 200 });
  } catch (err) {
    console.error('[PATCH /api/addresses/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui alamat.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<'/api/addresses/[id]'>
) {
  try {
    const rawParams = await context.params;
    const paramParsed = addressIdParamsSchema.safeParse(rawParams);
    if (!paramParsed.success) {
      return NextResponse.json(
        { error: 'ID alamat tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk menghapus alamat.' },
        { status: 401 }
      );
    }

    const targetId = paramParsed.data.id;

    const { data: deleted, error: deleteError } = await supabase
      .from('user_addresses')
      .delete()
      .eq('id', targetId)
      .eq('user_id', user.id)
      .select('id, is_default')
      .maybeSingle();

    if (deleteError) {
      console.error('[DELETE /api/addresses/[id]] Delete error:', deleteError.message);
      return NextResponse.json(
        { error: 'Gagal menghapus alamat.' },
        { status: 500 }
      );
    }

    if (!deleted) {
      return NextResponse.json(
        { error: 'Alamat tidak ditemukan.' },
        { status: 404 }
      );
    }

    let promotedDefaultId: string | null = null;
    if (deleted.is_default) {
      const { data: nextAddress } = await supabase
        .from('user_addresses')
        .select('id')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (nextAddress) {
        const { error: promoteError } = await supabase
          .from('user_addresses')
          .update({ is_default: true })
          .eq('id', nextAddress.id)
          .eq('user_id', user.id);

        if (!promoteError) {
          promotedDefaultId = nextAddress.id;
        }
      }
    }

    return NextResponse.json(
      { data: { id: deleted.id, deleted: true, promotedDefaultId } },
      { status: 200 }
    );
  } catch (err) {
    console.error('[DELETE /api/addresses/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus alamat.' },
      { status: 500 }
    );
  }
}
