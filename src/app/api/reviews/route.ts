import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import {
  MAX_IMAGE_FILE_BYTES,
  MAX_REVIEW_PHOTO_COUNT,
  removeStorageObjectsSafe,
  STORAGE_BUCKETS,
  uploadReviewPhotos,
} from '@/lib/storage';
import { createClient } from '@/lib/supabase/server';
import { createReviewFieldsSchema } from '@/lib/validators/review';

const ALLOWED_REVIEW_FORM_KEYS = new Set([
  'order_item_id',
  'rating',
  'comment',
  'room_size_tag',
  'photos',
]);

const MAX_REVIEW_MULTIPART_BYTES =
  MAX_IMAGE_FILE_BYTES * MAX_REVIEW_PHOTO_COUNT + 256 * 1024;

function parseStrictRatingInput(raw: FormDataEntryValue | null): unknown {
  if (typeof raw !== 'string') return raw;
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return trimmed;
  return Number(trimmed);
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk mengirim ulasan.' },
        { status: 401 }
      );
    }

    const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
    let candidateFields: unknown;
    let photoFiles: File[] = [];

    if (contentType.includes('multipart/form-data')) {
      const contentLengthHeader = request.headers.get('content-length');
      if (contentLengthHeader !== null) {
        const parsedLength = Number(contentLengthHeader);
        if (
          Number.isFinite(parsedLength) &&
          parsedLength > MAX_REVIEW_MULTIPART_BYTES
        ) {
          return NextResponse.json(
            { error: 'Ukuran total lampiran ulasan melebihi batas (maks. 15 MB).' },
            { status: 413 }
          );
        }
      }

      let formData: FormData;
      try {
        formData = await request.formData();
      } catch {
        return NextResponse.json(
          { error: 'Gagal membaca form data ulasan.' },
          { status: 400 }
        );
      }

      for (const key of formData.keys()) {
        if (!ALLOWED_REVIEW_FORM_KEYS.has(key)) {
          return NextResponse.json(
            { error: 'Terdapat field formulir ulasan yang tidak diizinkan.' },
            { status: 400 }
          );
        }
      }

      const rawRoomSize = formData.get('room_size_tag');
      if (rawRoomSize !== null && typeof rawRoomSize !== 'string') {
        return NextResponse.json(
          { error: 'Tag ukuran ruang harus berupa teks.' },
          { status: 400 }
        );
      }
      const trimmedRoomSize =
        typeof rawRoomSize === 'string' && rawRoomSize.trim().length > 0
          ? rawRoomSize.trim()
          : null;

      candidateFields = {
        order_item_id: formData.get('order_item_id'),
        rating: parseStrictRatingInput(formData.get('rating')),
        comment: formData.get('comment'),
        ...(trimmedRoomSize !== null
          ? { room_size_tag: trimmedRoomSize }
          : { room_size_tag: null }),
      };

      const rawPhotos = formData.getAll('photos');
      for (const entry of rawPhotos) {
        if (!(entry instanceof File)) {
          return NextResponse.json(
            { error: 'Lampiran foto ulasan wajib berupa berkas gambar.' },
            { status: 400 }
          );
        }
        // Skip empty file input placeholder added by forms when no file selected
        if (entry.size === 0 && entry.name === '') {
          continue;
        }
        photoFiles.push(entry);
      }

      if (photoFiles.length > MAX_REVIEW_PHOTO_COUNT) {
        return NextResponse.json(
          { error: `Maksimal ${MAX_REVIEW_PHOTO_COUNT} foto per ulasan.` },
          { status: 400 }
        );
      }
    } else if (contentType.includes('application/json')) {
      const bodyResult = await readBoundedJsonBody(request, { maxBytes: 8_192 });
      if (!bodyResult.ok) {
        return NextResponse.json(
          { error: bodyResult.error },
          { status: bodyResult.status }
        );
      }
      candidateFields = bodyResult.data;
      photoFiles = [];
    } else {
      return NextResponse.json(
        {
          error:
            'Content-Type wajib multipart/form-data atau application/json.',
        },
        { status: 415 }
      );
    }

    const parsed = createReviewFieldsSchema.safeParse(candidateFields);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? 'Data ulasan tidak valid.',
        },
        { status: 400 }
      );
    }

    const { order_item_id, rating, comment, room_size_tag } = parsed.data;

    // 1. Verify ownership & parent order status strictly through RLS (`server.ts`)
    const { data: orderItem, error: itemError } = await supabase
      .from('order_items')
      .select(
        `
        id,
        order_id,
        product_id,
        orders (
          id,
          order_code,
          user_id,
          status
        ),
        products (
          id,
          slug
        )
      `
      )
      .eq('id', order_item_id)
      .maybeSingle();

    if (itemError) {
      console.error('[POST /api/reviews] Item lookup error:', itemError.message);
      return NextResponse.json(
        { error: 'Gagal memverifikasi item pesanan.' },
        { status: 500 }
      );
    }

    if (!orderItem) {
      return NextResponse.json(
        { error: 'Item pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    const orderObj = Array.isArray(orderItem.orders)
      ? orderItem.orders[0]
      : orderItem.orders;
    const productObj = Array.isArray(orderItem.products)
      ? orderItem.products[0]
      : orderItem.products;

    if (!orderObj || orderObj.user_id !== user.id) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki izin mengulas item pesanan ini.' },
        { status: 403 }
      );
    }

    if (orderObj.status !== 'delivered' && orderObj.status !== 'completed') {
      return NextResponse.json(
        {
          error:
            'Ulasan terverifikasi hanya dapat dikirim setelah pesanan berstatus delivered atau completed.',
        },
        { status: 403 }
      );
    }

    // 2. Check duplicate review before uploading any storage object
    const { data: existingReview, error: dupCheckError } = await supabase
      .from('reviews')
      .select('id')
      .eq('order_item_id', order_item_id)
      .maybeSingle();

    if (dupCheckError) {
      console.error(
        '[POST /api/reviews] Duplicate check error:',
        dupCheckError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa riwayat ulasan item.' },
        { status: 500 }
      );
    }

    if (existingReview) {
      return NextResponse.json(
        { error: 'Item pesanan ini sudah pernah Anda ulas sebelumnya.' },
        { status: 409 }
      );
    }

    // 3. Validate magic bytes & upload optional photos to `review-media`
    const uploadResult = await uploadReviewPhotos(
      supabase,
      user.id,
      order_item_id,
      photoFiles
    );

    if (!uploadResult.ok) {
      return NextResponse.json(
        { error: uploadResult.error },
        { status: uploadResult.status }
      );
    }

    // 4. Insert verified review into `public.reviews`
    const { data: insertedReview, error: insertError } = await supabase
      .from('reviews')
      .insert({
        order_item_id,
        user_id: user.id,
        product_id: orderItem.product_id,
        rating,
        comment,
        room_size_tag: room_size_tag ?? null,
        media_urls: uploadResult.publicUrls,
      })
      .select(
        'id, order_item_id, product_id, rating, comment, room_size_tag, media_urls, created_at'
      )
      .single();

    if (insertError || !insertedReview) {
      await removeStorageObjectsSafe(
        supabase,
        STORAGE_BUCKETS.reviewMedia,
        uploadResult.uploadedPaths
      );

      if (insertError?.code === '23505') {
        return NextResponse.json(
          { error: 'Item pesanan ini sudah pernah Anda ulas sebelumnya.' },
          { status: 409 }
        );
      }

      console.error(
        '[POST /api/reviews] Insert error:',
        insertError?.message
      );
      return NextResponse.json(
        { error: 'Gagal menyimpan ulasan terverifikasi.' },
        { status: 500 }
      );
    }

    revalidatePath('/');
    revalidatePath('/catalog');
    if (productObj?.slug) {
      revalidatePath(`/products/${productObj.slug}`);
    }
    if (orderObj.order_code) {
      revalidatePath(`/orders/${orderObj.order_code}`);
    }

    return NextResponse.json({ data: insertedReview }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/reviews] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menyimpan ulasan.' },
      { status: 500 }
    );
  }
}
