import { NextResponse } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { createClient } from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validators/auth';

export async function POST(request: Request) {
  try {
    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 4_096 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = loginSchema.safeParse(bodyResult.data);

    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ?? 'Data login tidak valid.';
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: 'Email atau kata sandi yang Anda masukkan salah.' },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', data.user.id)
      .maybeSingle();

    return NextResponse.json({
      user: {
        id: data.user.id,
        email: data.user.email ?? email,
        fullName: profile?.full_name ?? '',
        role: profile?.role ?? 'customer',
      },
    });
  } catch (err) {
    console.error('[api/auth/login] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses login. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
