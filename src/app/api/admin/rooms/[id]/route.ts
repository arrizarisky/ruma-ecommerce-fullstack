import { NextResponse, type NextRequest } from 'next/server';
import {
  revalidateRoomRoutes,
  validateHotspotReferences,
} from '@/lib/admin/room-scenes';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdminSession } from '@/lib/supabase/verify-admin';
import {
  roomSceneIdParamsSchema,
  updateAdminRoomBodySchema,
} from '@/lib/validators/admin-rooms';
import type { TablesUpdate } from '@/types/database';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAdminSession('api/admin/rooms/[id]');
    if (!auth.ok) return auth.response;

    const rawParams = await context.params;
    const paramsParsed = roomSceneIdParamsSchema.safeParse(rawParams);
    if (!paramsParsed.success) {
      return NextResponse.json(
        { error: 'ID ruangan tidak valid.' },
        { status: 400 }
      );
    }
    const roomSceneId = paramsParsed.data.id;

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 32_768 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = updateAdminRoomBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembaruan ruangan tidak valid.',
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const admin = createAdminClient();

    const { data: existingScene, error: lookupError } = await admin
      .from('room_scenes')
      .select('id')
      .eq('id', roomSceneId)
      .maybeSingle();

    if (lookupError) {
      console.error(
        '[PATCH /api/admin/rooms/[id]] Lookup error:',
        lookupError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa data ruangan.' },
        { status: 500 }
      );
    }

    if (!existingScene) {
      return NextResponse.json(
        { error: 'Ruangan Shop by Room tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (payload.hotspots !== undefined) {
      const hotspotCheck = await validateHotspotReferences(
        admin,
        payload.hotspots
      );
      if (!hotspotCheck.ok) {
        return NextResponse.json(
          { error: hotspotCheck.error },
          { status: 400 }
        );
      }
    }

    const updateFields: TablesUpdate<'room_scenes'> = {
      updated_at: new Date().toISOString(),
    };
    if (payload.title !== undefined) updateFields.title = payload.title;
    if (payload.subtitle !== undefined) updateFields.subtitle = payload.subtitle;
    if (payload.slug !== undefined) updateFields.slug = payload.slug;
    if (payload.dimensions_label !== undefined) {
      updateFields.dimensions_label = payload.dimensions_label;
    }
    if (payload.description !== undefined) {
      updateFields.description = payload.description;
    }
    if (payload.image_url !== undefined) {
      updateFields.image_url = payload.image_url;
    }
    if (payload.bundle_discount_percent !== undefined) {
      updateFields.bundle_discount_percent = payload.bundle_discount_percent;
    }
    if (payload.sort_order !== undefined) {
      updateFields.sort_order = payload.sort_order;
    }
    if (payload.is_active !== undefined) {
      updateFields.is_active = payload.is_active;
    }

    const { data: updatedScene, error: updateError } = await admin
      .from('room_scenes')
      .update(updateFields)
      .eq('id', roomSceneId)
      .select('*')
      .single();

    if (updateError || !updatedScene) {
      if (updateError?.code === '23505') {
        return NextResponse.json(
          { error: 'Slug ruangan sudah digunakan ruangan lain.' },
          { status: 409 }
        );
      }
      console.error(
        '[PATCH /api/admin/rooms/[id]] Update scene error:',
        updateError?.message
      );
      return NextResponse.json(
        { error: 'Gagal memperbarui detail ruangan.' },
        { status: 500 }
      );
    }

    let syncedHotspots: unknown[] | undefined;
    if (payload.hotspots !== undefined) {
      const { data: previousHotspots } = await admin
        .from('room_hotspots')
        .select(
          'room_scene_id, room_id, product_id, variant_id, default_variant_id, x_percent, y_percent, sort_order, note'
        )
        .eq('room_scene_id', roomSceneId);

      const { error: deleteError } = await admin
        .from('room_hotspots')
        .delete()
        .eq('room_scene_id', roomSceneId);

      if (deleteError) {
        console.error(
          '[PATCH /api/admin/rooms/[id]] Delete hotspots error:',
          deleteError.message
        );
        return NextResponse.json(
          { error: 'Gagal menyinkronkan ulang pin hotspot ruangan.' },
          { status: 500 }
        );
      }

      if (payload.hotspots.length > 0) {
        const nextRows = payload.hotspots.map((h, idx) => ({
          room_scene_id: roomSceneId,
          product_id: h.product_id,
          variant_id: h.variant_id ?? null,
          default_variant_id: h.variant_id ?? null,
          x_percent: h.x_percent,
          y_percent: h.y_percent,
          sort_order: h.sort_order ?? idx + 1,
          note: h.note ?? null,
        }));

        const { data: insertedRows, error: insertError } = await admin
          .from('room_hotspots')
          .insert(nextRows)
          .select('*');

        if (insertError) {
          if (previousHotspots && previousHotspots.length > 0) {
            await admin.from('room_hotspots').insert(previousHotspots);
          }
          console.error(
            '[PATCH /api/admin/rooms/[id]] Insert hotspots error:',
            insertError.message
          );
          return NextResponse.json(
            { error: 'Gagal menyimpan perubahan pin hotspot ruangan.' },
            { status: 500 }
          );
        }

        syncedHotspots = insertedRows ?? [];
      } else {
        syncedHotspots = [];
      }
    }

    revalidateRoomRoutes();
    return NextResponse.json(
      {
        data: {
          scene: updatedScene,
          ...(syncedHotspots !== undefined ? { hotspots: syncedHotspots } : {}),
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('[PATCH /api/admin/rooms/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui ruangan Shop by Room.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAdminSession('api/admin/rooms/[id]');
    if (!auth.ok) return auth.response;

    const rawParams = await context.params;
    const paramsParsed = roomSceneIdParamsSchema.safeParse(rawParams);
    if (!paramsParsed.success) {
      return NextResponse.json(
        { error: 'ID ruangan tidak valid.' },
        { status: 400 }
      );
    }
    const roomSceneId = paramsParsed.data.id;

    const admin = createAdminClient();
    const { data: deleted, error: deleteError } = await admin
      .from('room_scenes')
      .delete()
      .eq('id', roomSceneId)
      .select('id')
      .maybeSingle();

    if (deleteError) {
      console.error(
        '[DELETE /api/admin/rooms/[id]] Delete error:',
        deleteError.message
      );
      return NextResponse.json(
        { error: 'Gagal menghapus ruangan Shop by Room.' },
        { status: 500 }
      );
    }

    if (!deleted) {
      return NextResponse.json(
        { error: 'Ruangan Shop by Room tidak ditemukan.' },
        { status: 404 }
      );
    }

    revalidateRoomRoutes();
    return NextResponse.json(
      { data: { deletedId: deleted.id } },
      { status: 200 }
    );
  } catch (err) {
    console.error('[DELETE /api/admin/rooms/[id]] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus ruangan.' },
      { status: 500 }
    );
  }
}
