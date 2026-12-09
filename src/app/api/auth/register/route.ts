import { NextResponse } from 'next/server';
import { encryptPII } from '@/lib/crypto';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { getSiteUrl } from '@/lib/site-url';
import { createClient } from '@/lib/supabase/server';
import { registerSchema } from '@/lib/validators/auth';

export async function POST(request: Request) {
  try {
    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 8_192 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = registerSchema.safeParse(bodyResult.data);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ?? 'Data pendaftaran tidak valid.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { firstName, lastName, email, phone, password } = parsed.data;
    const fullName = `${firstName} ${lastName}`.trim();
    const supabase = await createClient();

    const origin = getSiteUrl();

    // Never pass plaintext phone into raw_user_meta_data / JWT claims.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      const isDuplicate =
        error.message.toLowerCase().includes('already registered') ||
        error.status === 422;

      return NextResponse.json(
        {
          error: isDuplicate
            ? 'Alamat email tersebut sudah terdaftar. Silakan masuk ke akun Anda.'
            : 'Gagal membuat akun. Periksa kembali data Anda dan coba lagi.',
        },
        { status: isDuplicate ? 409 : 400 }
      );
    }

    if (!data.user) {
      return NextResponse.json(
        { error: 'Gagal membuat akun. Silakan coba lagi.' },
        { status: 400 }
      );
    }

    // If session is immediately active (auto-confirm), encrypt phone with
    // AES-256-GCM and store on public.profiles under RLS.
    if (data.session) {
      const phoneEncrypted = encryptPII(phone);
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          phone_encrypted: phoneEncrypted,
          updated_at: new Date().toISOString(),
        })
        .eq('id', data.user.id);

      if (profileError) {
        console.error(
          '[api/auth/register] Failed to persist encrypted phone:',
          profileError
        );
      }

      return NextResponse.json(
        {
          requiresEmailConfirmation: false,
          user: {
            id: data.user.id,
            email: data.user.email ?? email,
            fullName,
            role: 'customer',
          },
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        requiresEmailConfirmation: true,
        message:
          'Pendaftaran berhasil. Silakan periksa email Anda untuk mengonfirmasi akun sebelum masuk.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[api/auth/register] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mendaftar. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
