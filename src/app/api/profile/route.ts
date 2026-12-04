import { NextResponse, type NextRequest } from 'next/server';
import { encryptPII } from '@/lib/crypto';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { getUserProfile } from '@/lib/queries/account';
import { createClient } from '@/lib/supabase/server';
import { cleanSearchParams } from '@/lib/validators/catalog';
import {
  profileGetQuerySchema,
  updateProfileBodySchema,
} from '@/lib/validators/profile';

export async function GET(request: NextRequest) {
  try {
    const queryCheck = profileGetQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryCheck.success) {
      return NextResponse.json(
        { error: 'Parameter query profil tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk mengakses profil.' },
        { status: 401 }
      );
    }

    const profile = await getUserProfile(user.id, user.email ?? '');
    if (!profile) {
      return NextResponse.json(
        { error: 'Profil akun tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: profile }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/profile] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat data profil.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk memperbarui profil.' },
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

    const parsed = updateProfileBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? 'Data pembaruan profil tidak valid.',
        },
        { status: 400 }
      );
    }

    // Only touch GRANT-permitted columns (`full_name`, `phone_encrypted`, `updated_at`);
    // `role` is strictly forbidden by Zod `z.strictObject()` and DB column grants.
    const updatePayload: {
      full_name?: string;
      phone_encrypted?: string;
      updated_at: string;
    } = {
      updated_at: new Date().toISOString(),
    };

    if (parsed.data.full_name !== undefined) {
      updatePayload.full_name = parsed.data.full_name;
    }

    if (parsed.data.phone !== undefined) {
      updatePayload.phone_encrypted = encryptPII(parsed.data.phone);
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', user.id);

    if (updateError) {
      console.error('[PATCH /api/profile] Update error:', updateError.message);
      return NextResponse.json(
        { error: 'Gagal menyimpan pembaruan profil.' },
        { status: 500 }
      );
    }

    const refreshed = await getUserProfile(user.id, user.email ?? '');
    if (!refreshed) {
      return NextResponse.json(
        { error: 'Profil akun tidak ditemukan setelah pembaruan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: refreshed }, { status: 200 });
  } catch (err) {
    console.error('[PATCH /api/profile] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui profil.' },
      { status: 500 }
    );
  }
}
