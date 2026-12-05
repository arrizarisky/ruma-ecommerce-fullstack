import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { generateOrderCode } from '../src/lib/midtrans';
import {
  isValidWarrantyEvidencePath,
  MAX_IMAGE_FILE_BYTES,
  MAX_WARRANTY_VIDEO_BYTES,
  STORAGE_BUCKETS,
  validateImageBuffer,
  validateVideoBuffer,
} from '../src/lib/storage';
import {
  patchAdminProductBodySchema,
  postAdminProductBodySchema,
} from '../src/lib/validators/admin-products';
import {
  createClaimFieldsSchema,
  updateAdminClaimBodySchema,
} from '../src/lib/validators/claim';
import { createReviewFieldsSchema } from '../src/lib/validators/review';
import type { Database } from '../src/types/database';

function makeValidJpegBytes(): Uint8Array {
  return new Uint8Array([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
  ]);
}

function makeValidPngBytes(): Uint8Array {
  return new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    0x49, 0x48, 0x44, 0x52,
  ]);
}

function makeValidWebpBytes(): Uint8Array {
  return new Uint8Array([
    0x52, 0x49, 0x46, 0x46, // RIFF
    0x18, 0x00, 0x00, 0x00,
    0x57, 0x45, 0x42, 0x50, // WEBP
    0x56, 0x50, 0x38, 0x20, // VP8
  ]);
}

function makeValidMp4Bytes(majorBrand = 'isom'): Uint8Array {
  const b = majorBrand.split('').map((c) => c.charCodeAt(0));
  return new Uint8Array([
    0x00, 0x00, 0x00, 0x18, // box size 24
    0x66, 0x74, 0x79, 0x70, // ftyp
    b[0], b[1], b[2], b[3], // major brand
    0x00, 0x00, 0x02, 0x00, // minor version
    0x69, 0x73, 0x6f, 0x6d, // compatible brand isom
    0x6d, 0x70, 0x34, 0x31, // mp41
  ]);
}

function makeValidWebmBytes(): Uint8Array {
  return new Uint8Array([
    0x1a, 0x45, 0xdf, 0xa3, 0x9f, // EBML header
    0x42, 0x86, 0x81, 0x01,
    0x42, 0x82, 0x84, 0x77, 0x65, 0x62, 0x6d, // DocType: 'webm'
    0x42, 0x87, 0x81, 0x02,
  ]);
}

function makeFakeExeBytes(): Uint8Array {
  return new TextEncoder().encode('MZ\x90\x00This is not a valid image or video');
}

function runUnitTests() {
  // 1. Image Magic Bytes Validation
  assert.equal(validateImageBuffer(makeValidJpegBytes(), 'image/jpeg').ok, true);
  assert.equal(validateImageBuffer(makeValidPngBytes(), 'image/png').ok, true);
  assert.equal(validateImageBuffer(makeValidWebpBytes(), 'image/webp').ok, true);

  // Spoofing / mismatch rejections
  assert.equal(validateImageBuffer(makeFakeExeBytes(), 'image/jpeg').ok, false);
  assert.equal(
    validateImageBuffer(new TextEncoder().encode('hello world'), 'image/png').ok,
    false
  );
  assert.equal(validateImageBuffer(makeValidPngBytes(), 'image/jpeg').ok, false);
  assert.equal(validateImageBuffer(new Uint8Array(0), 'image/jpeg').ok, false);
  assert.equal(
    validateImageBuffer(new Uint8Array(MAX_IMAGE_FILE_BYTES + 1), 'image/jpeg').ok,
    false
  );
  console.log('PASS Unit 1: Image magic-bytes & spoofing rejection verified');

  // 2. Video Magic Bytes Validation
  assert.equal(validateVideoBuffer(makeValidMp4Bytes('isom'), 'video/mp4').ok, true);
  assert.equal(validateVideoBuffer(makeValidMp4Bytes('mp42'), 'video/mp4').ok, true);
  assert.equal(validateVideoBuffer(makeValidWebmBytes(), 'video/webm').ok, true);
  assert.equal(
    validateVideoBuffer(makeValidWebmBytes(), 'video/webm;codecs=vp9').ok,
    true
  );

  // Video spoofing rejections (.exe, plain text, .avif, .heic, .mkv)
  assert.equal(validateVideoBuffer(makeFakeExeBytes(), 'video/mp4').ok, false);
  assert.equal(
    validateVideoBuffer(new TextEncoder().encode('not a video'), 'video/mp4').ok,
    false
  );
  assert.equal(validateVideoBuffer(makeValidMp4Bytes('avif'), 'video/mp4').ok, false);
  assert.equal(validateVideoBuffer(makeValidMp4Bytes('heic'), 'video/mp4').ok, false);
  assert.equal(
    validateVideoBuffer(
      new Uint8Array([
        0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x82, 0x88,
        0x6d, 0x61, 0x74, 0x72, 0x6f, 0x73, 0x6b, 0x61, // matroska
      ]),
      'video/webm'
    ).ok,
    false
  );
  assert.equal(
    validateVideoBuffer(new Uint8Array(MAX_WARRANTY_VIDEO_BYTES + 1), 'video/mp4').ok,
    false
  );

  // Relative warranty path validator
  assert.equal(
    isValidWarrantyEvidencePath(
      '11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222/33333333-3333-4333-8333-333333333333.mp4'
    ),
    true
  );
  assert.equal(
    isValidWarrantyEvidencePath('https://example.supabase.co/storage/v1/object/public/a.mp4'),
    false
  );
  assert.equal(
    isValidWarrantyEvidencePath('../11111111-1111-4111-8111-111111111111/a.mp4'),
    false
  );
  console.log('PASS Unit 2: Video magic-bytes & private relative path validator verified');

  // 3. Strict Zod v4 Validators (z.strictObject)
  assert.equal(
    createReviewFieldsSchema.safeParse({
      order_item_id: '11111111-1111-4111-8111-111111111111',
      rating: 5,
      comment: 'Meja sangat kokoh dan pas untuk kamar kos 3x3m.',
      room_size_tag: 'Kamar Kos 3x3m',
    }).success,
    true
  );
  assert.equal(
    createReviewFieldsSchema.safeParse({
      order_item_id: '11111111-1111-4111-8111-111111111111',
      rating: 5,
      comment: 'Meja sangat kokoh dan pas untuk kamar kos 3x3m.',
      extraField: 'tamper',
    }).success,
    false
  );
  assert.equal(
    createClaimFieldsSchema.safeParse({
      order_id: '11111111-1111-4111-8111-111111111111',
      claim_type: 'sparepart_replacement',
      reason: 'Engsel gas-spring kiri terlepas dan dua baut M6 tidak lengkap.',
    }).success,
    true
  );
  assert.equal(
    updateAdminClaimBodySchema.safeParse({
      claim_id: '11111111-1111-4111-8111-111111111111',
      status: 'rejected',
      admin_notes: 'ok',
    }).success,
    false
  );
  assert.equal(
    postAdminProductBodySchema.safeParse({
      action: 'create_variant',
      product_id: '11111111-1111-4111-8111-111111111111',
      sku: 'RK-TEST-01',
      color_name: 'Natural Oak',
      color_hex: '#C8A97E',
      material_name: 'Oak Solid',
      length_cm: 80,
      width_cm: 50,
      height_cm: 75,
      weight_gram: 9000,
      price: 899000,
      stock: 5,
      image_url: '/images/banner-wood-chair.webp',
      unknownKey: true,
    }).success,
    false
  );
  assert.equal(
    patchAdminProductBodySchema.safeParse({
      action: 'update_variant',
      variant_id: '11111111-1111-4111-8111-111111111111',
      stock: -1,
    }).success,
    false
  );
  console.log('PASS Unit 3: Zod v4 z.strictObject() validators verified');
}

function extractCookieHeader(response: Response): string {
  const getSetCookie = (
    response.headers as unknown as { getSetCookie?: () => string[] }
  ).getSetCookie;
  const rawList =
    typeof getSetCookie === 'function'
      ? getSetCookie.call(response.headers)
      : response.headers.get('set-cookie')
        ? [response.headers.get('set-cookie') as string]
        : [];

  return rawList
    .map((entry) => entry.split(';')[0]?.trim())
    .filter((pair): pair is string => Boolean(pair))
    .join('; ');
}

async function loginAndGetCookie(
  baseUrl: string,
  email: string,
  password: string
): Promise<string> {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const cookie = extractCookieHeader(res);
  assert.equal(
    res.status,
    200,
    `Login failed for ${email}: HTTP ${res.status} ${await res.clone().text()}`
  );
  assert.ok(cookie.length > 0, `Expected HttpOnly cookies for ${email}`);
  return cookie;
}

async function runLiveGate4BTests(baseUrl: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  assert.ok(
    supabaseUrl && serviceRoleKey,
    'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY'
  );

  const demoPassword = process.env.DEMO_TEST_PASSWORD ?? 'RumaDemo#2026';
  const customerEmail = 'customer@ruma.test';
  const adminEmail = 'admin@ruma.test';

  const adminDb = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const customerCookie = await loginAndGetCookie(
    baseUrl,
    customerEmail,
    demoPassword
  );
  const adminCookie = await loginAndGetCookie(baseUrl, adminEmail, demoPassword);
  console.log('PASS Live 1: Authenticated customer@ruma.test & admin@ruma.test');

  // Lookup customer ID & first category
  const { data: usersList } = await adminDb.auth.admin.listUsers();
  const customerUser = usersList?.users.find((u) => u.email === customerEmail);
  assert.ok(customerUser, 'customer@ruma.test user not found');

  const { data: categoryRow } = await adminDb
    .from('categories')
    .select('id')
    .limit(1)
    .single();
  assert.ok(categoryRow, 'No category found in seed');

  const suffix = Date.now().toString(36).toUpperCase();
  const syntheticSlug = `test-kursi-lipat-${suffix.toLowerCase()}`;
  const syntheticSku = `RK-T4B-${suffix}`;

  let createdProductId: string | null = null;
  let uploadedProductImagePath: string | null = null;
  let pendingOrderId: string | null = null;
  let deliveredOrderId: string | null = null;
  let createdReviewId: string | null = null;
  let uploadedReviewPhotoPaths: string[] = [];
  let createdClaimId: string | null = null;
  let uploadedClaimVideoPath: string | null = null;

  try {
    // --- A. Admin Products RBAC, Image Upload, Create & Quick Edit ---
    const unauthAdminProd = await fetch(`${baseUrl}/api/admin/products`);
    assert.equal(unauthAdminProd.status, 401);

    const customerAdminProd = await fetch(`${baseUrl}/api/admin/products`, {
      headers: { Cookie: customerCookie },
    });
    assert.equal(customerAdminProd.status, 403);

    // Spoofed image upload to admin/products must fail 400
    const badImgForm = new FormData();
    badImgForm.append(
      'file',
      new File([new Uint8Array(makeFakeExeBytes())], 'evil.jpg', {
        type: 'image/jpeg',
      })
    );
    const badImgRes = await fetch(`${baseUrl}/api/admin/products`, {
      method: 'POST',
      headers: { Cookie: adminCookie },
      body: badImgForm,
    });
    assert.equal(badImgRes.status, 400);

    // Valid WebP upload to `product-media`
    const validImgForm = new FormData();
    validImgForm.append(
      'file',
      new File([new Uint8Array(makeValidWebpBytes())], 'product.webp', {
        type: 'image/webp',
      })
    );
    validImgForm.append('folder', syntheticSlug);
    const uploadProdImgRes = await fetch(`${baseUrl}/api/admin/products`, {
      method: 'POST',
      headers: { Cookie: adminCookie },
      body: validImgForm,
    });
    assert.equal(uploadProdImgRes.status, 201);
    const uploadProdImgBody = (await uploadProdImgRes.json()) as {
      data: { publicUrl: string; path: string };
    };
    uploadedProductImagePath = uploadProdImgBody.data.path;
    assert.ok(
      uploadProdImgBody.data.publicUrl.includes('/storage/v1/object/public/product-media/')
    );

    // Create synthetic product + initial variant
    const createProdRes = await fetch(`${baseUrl}/api/admin/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        action: 'create_product',
        category_id: categoryRow.id,
        name: `Test Chair Gate4B ${suffix}`,
        slug: syntheticSlug,
        tagline: 'Produk uji otomatis Gate 4B',
        description:
          'Kursi lipat uji otomatis untuk memverifikasi alur katalog, ulasan terverifikasi, dan klaim garansi Fase 4B.',
        base_price: 750000,
        room_type: 'Office',
        is_space_saver: true,
        is_active: true,
        initial_variant: {
          sku: syntheticSku,
          color_name: 'Sage Green',
          color_hex: '#7A907C',
          material_name: 'Solid Birch',
          length_cm: 55,
          width_cm: 50,
          height_cm: 80,
          weight_gram: 6200,
          price: 750000,
          stock: 10,
          image_url: uploadProdImgBody.data.publicUrl,
        },
      }),
    });
    assert.equal(createProdRes.status, 201);
    const createProdBody = (await createProdRes.json()) as {
      data: {
        product: { id: string; slug: string };
        variant: { id: string };
      };
    };
    createdProductId = createProdBody.data.product.id;
    const createdVariantId = createProdBody.data.variant.id;

    // Quick update variant price & stock
    const patchVarRes = await fetch(`${baseUrl}/api/admin/products`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        action: 'update_variant',
        variant_id: createdVariantId,
        price: 790000,
        stock: 8,
      }),
    });
    assert.equal(patchVarRes.status, 200);
    console.log(
      'PASS Live 2: Admin Products RBAC, product-media upload, create & quick SKU update verified'
    );

    // --- B. Create synthetic pending_payment & delivered orders for customer ---
    const pendingOrderCode = generateOrderCode();
    const { data: pendingOrder, error: pendingErr } = await adminDb
      .from('orders')
      .insert({
        order_code: pendingOrderCode,
        user_id: customerUser.id,
        status: 'pending_payment',
        subtotal: 790000,
        assembly_total: 0,
        shipping_cost: 50000,
        grand_total: 840000,
        shipping_address_encrypted: 'encrypted-test',
        shipping_city_name: 'Jakarta Selatan',
        courier_service: 'JNE Trucking',
      })
      .select('id')
      .single();
    assert.ok(pendingOrder && !pendingErr);
    pendingOrderId = pendingOrder.id;

    const { data: pendingItem, error: pendingItemErr } = await adminDb
      .from('order_items')
      .insert({
        order_id: pendingOrder.id,
        product_id: createdProductId,
        variant_id: createdVariantId,
        product_name_snapshot: `Test Chair Gate4B ${suffix}`,
        variant_label_snapshot: 'Sage Green / Solid Birch',
        unit_price_snapshot: 790000,
        quantity: 1,
        include_assembly: false,
        assembly_fee_snapshot: 0,
      })
      .select('id')
      .single();
    assert.ok(pendingItem && !pendingItemErr);

    const deliveredOrderCode = generateOrderCode();
    const { data: deliveredOrder, error: deliveredErr } = await adminDb
      .from('orders')
      .insert({
        order_code: deliveredOrderCode,
        user_id: customerUser.id,
        status: 'delivered',
        subtotal: 790000,
        assembly_total: 0,
        shipping_cost: 50000,
        grand_total: 840000,
        shipping_address_encrypted: 'encrypted-test',
        shipping_city_name: 'Jakarta Selatan',
        courier_service: 'JNE Trucking',
      })
      .select('id')
      .single();
    assert.ok(deliveredOrder && !deliveredErr);
    deliveredOrderId = deliveredOrder.id;

    const { data: deliveredItem, error: deliveredItemErr } = await adminDb
      .from('order_items')
      .insert({
        order_id: deliveredOrder.id,
        product_id: createdProductId,
        variant_id: createdVariantId,
        product_name_snapshot: `Test Chair Gate4B ${suffix}`,
        variant_label_snapshot: 'Sage Green / Solid Birch',
        unit_price_snapshot: 790000,
        quantity: 1,
        include_assembly: false,
        assembly_fee_snapshot: 0,
      })
      .select('id')
      .single();
    assert.ok(deliveredItem && !deliveredItemErr);

    // --- C. Verified Reviews Guards & Public Product Page Reflection ---
    const unauthRev = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_item_id: deliveredItem.id,
        rating: 5,
        comment: 'Ulasan tanpa login harus ditolak.',
      }),
    });
    assert.equal(unauthRev.status, 401);

    const pendingRev = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: customerCookie,
      },
      body: JSON.stringify({
        order_item_id: pendingItem.id,
        rating: 5,
        comment: 'Ulasan pada order pending_payment wajib ditolak 403.',
      }),
    });
    assert.equal(pendingRev.status, 403);

    // Spoofed photo in review must fail 400
    const spoofRevForm = new FormData();
    spoofRevForm.append('order_item_id', deliveredItem.id);
    spoofRevForm.append('rating', '5');
    spoofRevForm.append(
      'comment',
      'Komentar valid untuk menguji penolakan foto spoofing.'
    );
    spoofRevForm.append(
      'photos',
      new File([new Uint8Array(makeFakeExeBytes())], 'spoof.jpg', {
        type: 'image/jpeg',
      })
    );
    const spoofRevRes = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { Cookie: customerCookie },
      body: spoofRevForm,
    });
    assert.equal(spoofRevRes.status, 400);

    // Valid review with photo + room_size_tag on delivered order
    const validRevForm = new FormData();
    validRevForm.append('order_item_id', deliveredItem.id);
    validRevForm.append('rating', '5');
    validRevForm.append(
      'comment',
      'Kursi sangat ergonomis, ringkas dilipat dan pas di kamar kos 3x3m.'
    );
    validRevForm.append('room_size_tag', 'Kamar Kos 3x3m');
    validRevForm.append(
      'photos',
      new File([new Uint8Array(makeValidPngBytes())], 'room-fit.png', {
        type: 'image/png',
      })
    );

    const validRevRes = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { Cookie: customerCookie },
      body: validRevForm,
    });
    assert.equal(validRevRes.status, 201);
    const validRevBody = (await validRevRes.json()) as {
      data: { id: string; media_urls: string[] };
    };
    createdReviewId = validRevBody.data.id;
    assert.equal(validRevBody.data.media_urls.length, 1);
    const uploadedUrl = validRevBody.data.media_urls[0];
    const reviewPrefix = '/storage/v1/object/public/review-media/';
    if (uploadedUrl.includes(reviewPrefix)) {
      uploadedReviewPhotoPaths = [uploadedUrl.split(reviewPrefix)[1]];
    }

    // Duplicate review on same order_item_id must fail 409
    const dupRevRes = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: customerCookie,
      },
      body: JSON.stringify({
        order_item_id: deliveredItem.id,
        rating: 4,
        comment: 'Mencoba mengirim ulasan kedua untuk item yang sama.',
      }),
    });
    assert.equal(dupRevRes.status, 409);

    // Verify new review & room_size_tag render on /products/[slug]
    const productPageRes = await fetch(
      `${baseUrl}/products/${encodeURIComponent(syntheticSlug)}?tab=review`
    );
    assert.equal(productPageRes.status, 200);
    const productHtml = await productPageRes.text();
    assert.ok(
      productHtml.includes('Kamar Kos 3x3m') &&
        productHtml.includes('Kursi sangat ergonomis'),
      'New verified review & room tag must render on /products/[slug]'
    );
    console.log(
      'PASS Live 3: Verified Reviews guards (401/403/400/201/409) & SSR product review display verified'
    );

    // --- D. Private Warranty Claims, Spoofing Rejection & Signed URL 300s ---
    const spoofClaimForm = new FormData();
    spoofClaimForm.append('order_id', deliveredOrder.id);
    spoofClaimForm.append('claim_type', 'sparepart_replacement');
    spoofClaimForm.append(
      'reason',
      'Video spoofing berisi file EXE yang diubah menjadi .mp4 harus ditolak 400.'
    );
    spoofClaimForm.append(
      'video',
      new File([new Uint8Array(makeFakeExeBytes())], 'unboxing.mp4', {
        type: 'video/mp4',
      })
    );
    const spoofClaimRes = await fetch(`${baseUrl}/api/claims`, {
      method: 'POST',
      headers: { Cookie: customerCookie },
      body: spoofClaimForm,
    });
    assert.equal(spoofClaimRes.status, 400);

    // Claim on pending_payment order must fail 403
    const pendingClaimForm = new FormData();
    pendingClaimForm.append('order_id', pendingOrder.id);
    pendingClaimForm.append('claim_type', 'sparepart_replacement');
    pendingClaimForm.append(
      'reason',
      'Pengajuan klaim sebelum paket tiba harus ditolak dengan status 403.'
    );
    pendingClaimForm.append(
      'video',
      new File([new Uint8Array(makeValidMp4Bytes('isom'))], 'unboxing.mp4', {
        type: 'video/mp4',
      })
    );
    const pendingClaimRes = await fetch(`${baseUrl}/api/claims`, {
      method: 'POST',
      headers: { Cookie: customerCookie },
      body: pendingClaimForm,
    });
    assert.equal(pendingClaimRes.status, 403);

    // Valid MP4 claim on delivered order
    const validClaimForm = new FormData();
    validClaimForm.append('order_id', deliveredOrder.id);
    validClaimForm.append('claim_type', 'sparepart_replacement');
    validClaimForm.append(
      'reason',
      'Terdapat dua baut bracket kaki kursi yang kurang saat unboxing peti kayu.'
    );
    validClaimForm.append(
      'video',
      new File([new Uint8Array(makeValidMp4Bytes('mp42'))], 'unboxing.mp4', {
        type: 'video/mp4',
      })
    );
    const validClaimRes = await fetch(`${baseUrl}/api/claims`, {
      method: 'POST',
      headers: { Cookie: customerCookie },
      body: validClaimForm,
    });
    assert.equal(validClaimRes.status, 201);
    const validClaimBody = (await validClaimRes.json()) as {
      data: { id: string };
    };
    createdClaimId = validClaimBody.data.id;

    // Verify DB stores ONLY relative path (not http/public URL)
    const { data: claimRow } = await adminDb
      .from('warranty_claims')
      .select('unboxing_video_url')
      .eq('id', createdClaimId)
      .single();
    assert.ok(claimRow);
    uploadedClaimVideoPath = claimRow.unboxing_video_url;
    assert.equal(
      isValidWarrantyEvidencePath(uploadedClaimVideoPath),
      true,
      `Expected relative object path in DB, got: ${uploadedClaimVideoPath}`
    );

    // Direct public URL access to private bucket MUST be blocked (not 200)
    const publicProbeRes = await fetch(
      `${supabaseUrl}/storage/v1/object/public/warranty-evidence/${uploadedClaimVideoPath}`
    );
    assert.notEqual(
      publicProbeRes.status,
      200,
      'Private bucket warranty-evidence must reject unauthenticated public object URLs'
    );

    // Signed URL endpoint: unauthenticated -> 401; owner -> 200; admin -> 200
    const unauthSignRes = await fetch(
      `${baseUrl}/api/claims/${encodeURIComponent(createdClaimId)}/evidence`
    );
    assert.equal(unauthSignRes.status, 401);

    const ownerSignRes = await fetch(
      `${baseUrl}/api/claims/${encodeURIComponent(createdClaimId)}/evidence`,
      { headers: { Cookie: customerCookie } }
    );
    assert.equal(ownerSignRes.status, 200);
    const ownerSignBody = (await ownerSignRes.json()) as {
      signedUrl: string;
      expiresIn: number;
    };
    assert.equal(ownerSignBody.expiresIn, 300);
    assert.ok(ownerSignBody.signedUrl.includes('/storage/v1/object/sign/warranty-evidence/'));

    // Signed URL must actually stream bytes (200)
    const signedFetchRes = await fetch(ownerSignBody.signedUrl);
    assert.equal(signedFetchRes.status, 200);

    const adminSignRes = await fetch(
      `${baseUrl}/api/claims/${encodeURIComponent(createdClaimId)}/evidence`,
      { headers: { Cookie: adminCookie } }
    );
    assert.equal(adminSignRes.status, 200);

    // --- E. Admin Claims RBAC & Decision Update ---
    const customerAdminClaims = await fetch(`${baseUrl}/api/admin/claims`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: customerCookie,
      },
      body: JSON.stringify({
        claim_id: createdClaimId,
        status: 'approved',
        admin_notes: 'Bypass attempt',
      }),
    });
    assert.equal(customerAdminClaims.status, 403);

    const adminResolveRes = await fetch(`${baseUrl}/api/admin/claims`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        claim_id: createdClaimId,
        status: 'approved',
        admin_notes:
          'Bukti video terverifikasi. Paket suku cadang baut dikirim hari ini.',
      }),
    });
    assert.equal(adminResolveRes.status, 200);
    const adminResolveBody = (await adminResolveRes.json()) as {
      data: { status: string; admin_notes: string };
    };
    assert.equal(adminResolveBody.data.status, 'approved');

    // Admin SSR pages accessible by admin
    const [ssrAdminProducts, ssrAdminClaims] = await Promise.all([
      fetch(`${baseUrl}/admin/products`, {
        headers: { Cookie: adminCookie },
        redirect: 'manual',
      }),
      fetch(`${baseUrl}/admin/claims`, {
        headers: { Cookie: adminCookie },
        redirect: 'manual',
      }),
    ]);
    assert.equal(ssrAdminProducts.status, 200);
    assert.equal(ssrAdminClaims.status, 200);

    console.log(
      'PASS Live 4: Private warranty-evidence upload, 300s Signed URL (owner & admin), and Admin Claims resolution verified'
    );
  } finally {
    if (createdReviewId) {
      await adminDb.from('reviews').delete().eq('id', createdReviewId);
    }
    if (uploadedReviewPhotoPaths.length > 0) {
      await adminDb.storage
        .from(STORAGE_BUCKETS.reviewMedia)
        .remove(uploadedReviewPhotoPaths);
    }
    if (createdClaimId) {
      await adminDb.from('warranty_claims').delete().eq('id', createdClaimId);
    }
    if (uploadedClaimVideoPath) {
      await adminDb.storage
        .from(STORAGE_BUCKETS.warrantyEvidence)
        .remove([uploadedClaimVideoPath]);
    }
    if (pendingOrderId) {
      await adminDb.from('orders').delete().eq('id', pendingOrderId);
    }
    if (deliveredOrderId) {
      await adminDb.from('orders').delete().eq('id', deliveredOrderId);
    }
    if (createdProductId) {
      await adminDb.from('products').delete().eq('id', createdProductId);
    }
    if (uploadedProductImagePath) {
      await adminDb.storage
        .from(STORAGE_BUCKETS.productMedia)
        .remove([uploadedProductImagePath]);
    }
  }
}

async function main() {
  runUnitTests();

  const args = process.argv.slice(2);
  const isLive = args.includes('--live');
  const urlFlagIdx = args.indexOf('--url');
  const baseUrl =
    urlFlagIdx !== -1 && args[urlFlagIdx + 1]
      ? args[urlFlagIdx + 1].replace(/\/+$/, '')
      : 'http://127.0.0.1:3000';

  if (isLive) {
    await runLiveGate4BTests(baseUrl);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
