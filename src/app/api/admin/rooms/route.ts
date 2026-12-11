import { NextResponse, type NextRequest } from 'next/server';
import {
  resolveUniqueRoomSlug,
  revalidateRoomRoutes,
  slugifyRoomTitle,
  validateHotspotReferences,
} from '@/lib/admin/room-scenes';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { getAdminRoomsPageData } from '@/lib/queries/admin-rooms';
import { MAX_IMAGE_FILE_BYTES, uploadProductImage } from '@/lib/storage';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdminSession } from '@/lib/supabase/verify-admin';
import { createAdminRoomBodySchema, adminRoomsQuerySchema } from '@/lib/validators/admin-rooms';
import { cleanSearchParams } from '@/lib/validators/catalog';

const ALLOWED_ROOM_IMAGE_FORM_KEYS = new Set(['file', 'folder']);
const MAX_ROOM_IMAGE_MULTIPART_BYTES = MAX_IMAGE_FILE_BYTES + 256 * 1024;

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/rooms');
    if (!auth.ok) return auth.response;

    const queryParsed = adminRoomsQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryParsed.success) {
      return NextResponse.json(
        { error: 'Parameter permintaan ruangan Shop by Room admin tidak valid.' },
        { status: 400 }
      );
    }

    const payload = await getAdminRoomsPageData();
    return NextResponse.json(
      { data: payload },
      {
        status: 200,
        headers: {
          'Cache-Control': 'private, no-store',
        },
      }
    );
  } catch (err) {
    console.error('[GET /api/admin/rooms] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat data ruangan Shop by Room admin.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/rooms');
    if (!auth.ok) return auth.response;

    const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
    const admin = createAdminClient();

    // Branch A: Multipart Room Scene Photo Upload to `product-media`
    if (contentType.includes('multipart/form-data')) {
      const contentLengthHeader = request.headers.get('content-length');
      if (contentLengthHeader !== null) {
        const parsedLength = Number(contentLengthHeader);
        if (
          Number.isFinite(parsedLength) &&
          parsedLength > MAX_ROOM_IMAGE_MULTIPART_BYTES
        ) {
          return NextResponse.json(
            { error: 'Ukuran berkas foto ruangan melebihi batas 5 MB.' },
            { status: 413 }
          );
        }
      }

      let formData: FormData;
      try {
        formData = await request.formData();
      } catch {
        return NextResponse.json(
          { error: 'Gagal membaca form unggahan foto ruangan.' },
          { status: 400 }
        );
      }

      for (const key of formData.keys()) {
        if (!ALLOWED_ROOM_IMAGE_FORM_KEYS.has(key)) {
          return NextResponse.json(
            { error: 'Terdapat field formulir gambar yang tidak diizinkan.' },
            { status: 400 }
          );
        }
      }

      const rawFile = formData.get('file');
      if (!(rawFile instanceof File)) {
        return NextResponse.json(
          { error: 'File foto ruangan wajib dilampirkan.' },
          { status: 400 }
        );
      }

      const rawFolder = formData.get('folder');
      const folderKey =
        typeof rawFolder === 'string' && rawFolder.trim().length > 0
          ? rawFolder.trim()
          : 'room-scenes';

      const uploadResult = await uploadProductImage(admin, folderKey, rawFile);
      if (!uploadResult.ok) {
        return NextResponse.json(
          { error: uploadResult.error },
          { status: uploadResult.status }
        );
      }

      return NextResponse.json(
        {
          data: {
            publicUrl: uploadResult.publicUrl,
            path: uploadResult.path,
          },
        },
        { status: 201 }
      );
    }

    // Branch B: JSON Create Room Scene + Hotspots
    if (!contentType.includes('application/json')) {
      return NextResponse.json(
        {
          error:
            'Content-Type wajib application/json atau multipart/form-data.',
        },
        { status: 415 }
      );
    }

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 32_768 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = createAdminRoomBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembuatan ruangan Shop by Room tidak valid.',
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const hotspots = payload.hotspots ?? [];

    const hotspotCheck = await validateHotspotReferences(admin, hotspots);
    if (!hotspotCheck.ok) {
      return NextResponse.json({ error: hotspotCheck.error }, { status: 400 });
    }

    const baseSlug = payload.slug ?? slugifyRoomTitle(payload.title);
    const uniqueSlug = await resolveUniqueRoomSlug(admin, baseSlug);
    const nowIso = new Date().toISOString();

    const { data: createdScene, error: sceneInsertError } = await admin
      .from('room_scenes')
      .insert({
        title: payload.title,
        subtitle: payload.subtitle,
        slug: uniqueSlug,
        dimensions_label: payload.dimensions_label ?? '',
        description: payload.description ?? '',
        image_url: payload.image_url,
        bundle_discount_percent: payload.bundle_discount_percent ?? 10,
        sort_order: payload.sort_order ?? 0,
        is_active: payload.is_active ?? true,
        updated_at: nowIso,
      })
      .select('*')
      .single();

    if (sceneInsertError || !createdScene) {
      if (sceneInsertError?.code === '23505') {
        return NextResponse.json(
          { error: `Slug ruangan "${uniqueSlug}" sudah digunakan.` },
          { status: 409 }
        );
      }
      console.error(
        '[POST /api/admin/rooms] Insert room_scene error:',
        sceneInsertError?.message
      );
      return NextResponse.json(
        { error: 'Gagal menyimpan ruangan baru.' },
        { status: 500 }
      );
    }

    let insertedHotspots: unknown[] = [];
    if (hotspots.length > 0) {
      const hotspotRows = hotspots.map((h, idx) => ({
        room_scene_id: createdScene.id,
        product_id: h.product_id,
        variant_id: h.variant_id ?? null,
        default_variant_id: h.variant_id ?? null,
        x_percent: h.x_percent,
        y_percent: h.y_percent,
        sort_order: h.sort_order ?? idx + 1,
        note: h.note ?? null,
      }));

      const { data: createdHotspots, error: hotspotInsertError } = await admin
        .from('room_hotspots')
        .insert(hotspotRows)
        .select('*');

      if (hotspotInsertError) {
        await admin.from('room_scenes').delete().eq('id', createdScene.id);
        console.error(
          '[POST /api/admin/rooms] Insert room_hotspots error:',
          hotspotInsertError.message
        );
        return NextResponse.json(
          { error: 'Gagal menyimpan pin hotspot ruangan.' },
          { status: 500 }
        );
      }

      insertedHotspots = createdHotspots ?? [];
    }

    revalidateRoomRoutes();
    return NextResponse.json(
      {
        data: {
          scene: createdScene,
          hotspots: insertedHotspots,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/admin/rooms] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat ruangan Shop by Room.' },
      { status: 500 }
    );
  }
}
