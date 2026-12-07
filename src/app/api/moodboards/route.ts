import { NextResponse, type NextRequest } from 'next/server';
import {
  readBoundedJsonBody,
  syncMoodboardItemsTable,
  validateCanvasReferences,
} from '@/lib/queries/moodboard-mutations';
import { getUserMoodboards, mapMoodboardRow } from '@/lib/queries/moodboards';
import { createClient } from '@/lib/supabase/server';
import { cleanSearchParams } from '@/lib/validators/catalog';
import {
  createMoodboardBodySchema,
  MAX_MOODBOARDS_PER_USER,
  moodboardListQuerySchema,
} from '@/lib/validators/moodboard';
import type { Json } from '@/types/database';

export async function GET(request: NextRequest) {
  try {
    const queryCheck = moodboardListQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryCheck.success) {
      return NextResponse.json(
        { error: 'Parameter query moodboard tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk mengakses moodboard.' },
        { status: 401 }
      );
    }

    const moodboards = await getUserMoodboards();
    return NextResponse.json({ data: moodboards }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/moodboards] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat daftar moodboard.' },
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
        { error: 'Silakan masuk terlebih dahulu untuk menyimpan moodboard.' },
        { status: 401 }
      );
    }

    const bodyResult = await readBoundedJsonBody(request);
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = createMoodboardBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? 'Data moodboard tidak valid.',
        },
        { status: 400 }
      );
    }

    const { count, error: countError } = await supabase
      .from('moodboards')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id);

    if (countError) {
      console.error('[POST /api/moodboards] Count error:', countError.message);
      return NextResponse.json(
        { error: 'Gagal memeriksa kuota moodboard.' },
        { status: 500 }
      );
    }

    if ((count ?? 0) >= MAX_MOODBOARDS_PER_USER) {
      return NextResponse.json(
        {
          error: `Maksimal ${MAX_MOODBOARDS_PER_USER} moodboard per akun telah tercapai. Hapus salah satu untuk membuat baru.`,
        },
        { status: 400 }
      );
    }

    const refCheck = await validateCanvasReferences(
      supabase,
      parsed.data.canvas_state.nodes
    );
    if (!refCheck.valid) {
      return NextResponse.json({ error: refCheck.error }, { status: 400 });
    }

    const { data: created, error: insertError } = await supabase
      .from('moodboards')
      .insert({
        user_id: user.id,
        title: parsed.data.title,
        room_width_cm: parsed.data.room_width_cm ?? null,
        room_length_cm: parsed.data.room_length_cm ?? null,
        canvas_state: parsed.data.canvas_state as unknown as Json,
      })
      .select(
        'id, user_id, title, room_width_cm, room_length_cm, canvas_state, created_at, updated_at'
      )
      .single();

    if (insertError || !created) {
      console.error('[POST /api/moodboards] Insert error:', insertError?.message);
      return NextResponse.json(
        { error: 'Gagal menyimpan moodboard baru.' },
        { status: 500 }
      );
    }

    await syncMoodboardItemsTable(
      supabase,
      created.id,
      parsed.data.canvas_state.nodes
    );

    return NextResponse.json(
      { data: mapMoodboardRow(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/moodboards] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menyimpan moodboard.' },
      { status: 500 }
    );
  }
}
