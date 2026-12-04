import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('[api/auth/logout] Sign out error:', error);
      return NextResponse.json(
        { error: 'Gagal keluar dari sesi saat ini.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[api/auth/logout] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat keluar akun.' },
      { status: 500 }
    );
  }
}
