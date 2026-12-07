import { NextResponse, type NextRequest } from 'next/server';
import { MIN_ARM_CM } from '@/lib/moodboard/floorplan';
import {
  readBoundedJsonBody,
  syncMoodboardItemsTable,
  validateCanvasReferences,
} from '@/lib/queries/moodboard-mutations';
import {
  mapMoodboardRow,
  parseSafeCanvasState,
} from '@/lib/queries/moodboards';
import { createClient } from '@/lib/supabase/server';
import {
  moodboardIdParamsSchema,
  updateMoodboardBodySchema,
} from '@/lib/validators/moodboard';
import type { Json } from '@/types/database';

export async function GET(
  _request: NextRequest,
  context: RouteContext<'/api/moodboards/[id]'>
) {
  try {
    const rawParams = await context.params;
    const paramParsed = moodboardIdParamsSchema.safeParse(rawParams);
    if (!paramParsed.success) {
      return NextResponse.json(
        { error: 'ID moodboard tidak valid.' },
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

    const { data, error } = await supabase
      .from('moodboards')
      .select(
        'id, user_id, title, room_width_cm, room_length_cm, canvas_state, created_at, updated_at'
      )
      .eq('id', paramParsed.data.id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('[GET /api/moodboards/[id]] Query error:', error.message);
      return NextResponse.json(
        { error: 'Gagal memuat detail moodboard.' },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Moodboard tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: mapMoodboardRow(data) }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/moodboards/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memuat moodboard.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext<'/api/moodboards/[id]'>
) {
  try {
    const rawParams = await context.params;
    const paramParsed = moodboardIdParamsSchema.safeParse(rawParams);
    if (!paramParsed.success) {
      return NextResponse.json(
        { error: 'ID moodboard tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk memperbarui moodboard.' },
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

    const parsed = updateMoodboardBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? 'Data pembaruan moodboard tidak valid.',
        },
        { status: 400 }
      );
    }

    const { data: existing, error: fetchError } = await supabase
      .from('moodboards')
      .select('id, room_width_cm, room_length_cm, canvas_state')
      .eq('id', paramParsed.data.id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (fetchError) {
      console.error('[PATCH /api/moodboards/[id]] Lookup error:', fetchError.message);
      return NextResponse.json(
        { error: 'Gagal memeriksa moodboard.' },
        { status: 500 }
      );
    }

    if (!existing) {
      return NextResponse.json(
        { error: 'Moodboard tidak ditemukan.' },
        { status: 404 }
      );
    }

    const effectiveWidthCm =
      parsed.data.room_width_cm !== undefined
        ? parsed.data.room_width_cm
        : existing.room_width_cm;
    const effectiveLengthCm =
      parsed.data.room_length_cm !== undefined
        ? parsed.data.room_length_cm
        : existing.room_length_cm;
    const effectiveCanvasState =
      parsed.data.canvas_state ?? parseSafeCanvasState(existing.canvas_state);

    if (effectiveCanvasState.roomShape === 'l-shape') {
      if (effectiveWidthCm === null || effectiveLengthCm === null) {
        return NextResponse.json(
          {
            error:
              'Lebar dan panjang ruangan wajib diisi untuk denah Bentuk L.',
          },
          { status: 400 }
        );
      }
      if (effectiveCanvasState.cutoutWidthCm > effectiveWidthCm - MIN_ARM_CM) {
        return NextResponse.json(
          {
            error: `Lebar potongan L maksimal ${effectiveWidthCm - MIN_ARM_CM} cm untuk ruangan lebar ${effectiveWidthCm} cm.`,
          },
          { status: 400 }
        );
      }
      if (
        effectiveCanvasState.cutoutLengthCm >
        effectiveLengthCm - MIN_ARM_CM
      ) {
        return NextResponse.json(
          {
            error: `Panjang potongan L maksimal ${effectiveLengthCm - MIN_ARM_CM} cm untuk ruangan panjang ${effectiveLengthCm} cm.`,
          },
          { status: 400 }
        );
      }
    }

    if (parsed.data.canvas_state !== undefined) {
      const refCheck = await validateCanvasReferences(
        supabase,
        parsed.data.canvas_state.nodes
      );
      if (!refCheck.valid) {
        return NextResponse.json({ error: refCheck.error }, { status: 400 });
      }
    }

    const updatePayload: {
      title?: string;
      room_width_cm?: number | null;
      room_length_cm?: number | null;
      canvas_state?: Json;
      updated_at: string;
    } = {
      updated_at: new Date().toISOString(),
    };

    if (parsed.data.title !== undefined) {
      updatePayload.title = parsed.data.title;
    }
    if (parsed.data.room_width_cm !== undefined) {
      updatePayload.room_width_cm = parsed.data.room_width_cm;
    }
    if (parsed.data.room_length_cm !== undefined) {
      updatePayload.room_length_cm = parsed.data.room_length_cm;
    }
    if (parsed.data.canvas_state !== undefined) {
      updatePayload.canvas_state = parsed.data.canvas_state as unknown as Json;
    }

    const { data: updated, error: updateError } = await supabase
      .from('moodboards')
      .update(updatePayload)
      .eq('id', paramParsed.data.id)
      .eq('user_id', user.id)
      .select(
        'id, user_id, title, room_width_cm, room_length_cm, canvas_state, created_at, updated_at'
      )
      .maybeSingle();

    if (updateError || !updated) {
      console.error('[PATCH /api/moodboards/[id]] Update error:', updateError?.message);
      return NextResponse.json(
        { error: 'Gagal memperbarui moodboard.' },
        { status: 500 }
      );
    }

    if (parsed.data.canvas_state !== undefined) {
      await syncMoodboardItemsTable(
        supabase,
        updated.id,
        parsed.data.canvas_state.nodes
      );
    }

    return NextResponse.json(
      { data: mapMoodboardRow(updated) },
      { status: 200 }
    );
  } catch (err) {
    console.error('[PATCH /api/moodboards/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui moodboard.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<'/api/moodboards/[id]'>
) {
  try {
    const rawParams = await context.params;
    const paramParsed = moodboardIdParamsSchema.safeParse(rawParams);
    if (!paramParsed.success) {
      return NextResponse.json(
        { error: 'ID moodboard tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk menghapus moodboard.' },
        { status: 401 }
      );
    }

    const { data: deleted, error: deleteError } = await supabase
      .from('moodboards')
      .delete()
      .eq('id', paramParsed.data.id)
      .eq('user_id', user.id)
      .select('id')
      .maybeSingle();

    if (deleteError) {
      console.error('[DELETE /api/moodboards/[id]] Delete error:', deleteError.message);
      return NextResponse.json(
        { error: 'Gagal menghapus moodboard.' },
        { status: 500 }
      );
    }

    if (!deleted) {
      return NextResponse.json(
        { error: 'Moodboard tidak ditemukan.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { data: { id: deleted.id, deleted: true } },
      { status: 200 }
    );
  } catch (err) {
    console.error('[DELETE /api/moodboards/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus moodboard.' },
      { status: 500 }
    );
  }
}
