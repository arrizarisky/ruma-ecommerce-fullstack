import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { getAdminProductsCatalog } from '@/lib/queries/admin-products';
import { MAX_IMAGE_FILE_BYTES, uploadProductImage } from '@/lib/storage';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyAdminSession } from '@/lib/supabase/verify-admin';
import {
  adminProductsQuerySchema,
  patchAdminProductBodySchema,
  postAdminProductBodySchema,
} from '@/lib/validators/admin-products';
import { cleanSearchParams } from '@/lib/validators/catalog';
import type { TablesUpdate } from '@/types/database';

const ALLOWED_PRODUCT_IMAGE_FORM_KEYS = new Set(['file', 'folder']);
const MAX_PRODUCT_IMAGE_MULTIPART_BYTES = MAX_IMAGE_FILE_BYTES + 256 * 1024;

function revalidateProductRoutes(slugs: (string | null | undefined)[]) {
  revalidatePath('/');
  revalidatePath('/catalog');
  revalidatePath('/admin/products');
  for (const slug of slugs) {
    if (slug) {
      revalidatePath(`/products/${slug}`);
    }
  }
}

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/products');
    if (!auth.ok) return auth.response;

    const queryParsed = adminProductsQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryParsed.success) {
      return NextResponse.json(
        { error: 'Parameter filter produk admin tidak valid.' },
        { status: 400 }
      );
    }

    const catalog = await getAdminProductsCatalog();
    const { category, status, q } = queryParsed.data;
    const searchLower = q?.toLowerCase() ?? '';

    const filteredProducts = catalog.products.filter((product) => {
      if (category && category !== 'all') {
        if (
          product.category_id !== category &&
          product.category_name.toLowerCase() !== category.toLowerCase()
        ) {
          return false;
        }
      }
      if (status === 'active' && !product.is_active) return false;
      if (status === 'inactive' && product.is_active) return false;
      if (searchLower) {
        const hit =
          product.name.toLowerCase().includes(searchLower) ||
          product.slug.toLowerCase().includes(searchLower) ||
          product.variants.some(
            (v) =>
              v.sku.toLowerCase().includes(searchLower) ||
              v.color_name.toLowerCase().includes(searchLower)
          );
        if (!hit) return false;
      }
      return true;
    });

    return NextResponse.json(
      {
        data: {
          products: filteredProducts,
          categories: catalog.categories,
        },
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'private, no-store',
        },
      }
    );
  } catch (err) {
    console.error('[GET /api/admin/products] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat katalog produk admin.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/products');
    if (!auth.ok) return auth.response;

    const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
    const admin = createAdminClient();

    // Branch A: Multipart Image Upload to `product-media`
    if (contentType.includes('multipart/form-data')) {
      const contentLengthHeader = request.headers.get('content-length');
      if (contentLengthHeader !== null) {
        const parsedLength = Number(contentLengthHeader);
        if (
          Number.isFinite(parsedLength) &&
          parsedLength > MAX_PRODUCT_IMAGE_MULTIPART_BYTES
        ) {
          return NextResponse.json(
            { error: 'Ukuran berkas gambar melebihi batas maksimal 5 MB.' },
            { status: 413 }
          );
        }
      }

      let formData: FormData;
      try {
        formData = await request.formData();
      } catch {
        return NextResponse.json(
          { error: 'Gagal membaca form unggahan gambar produk.' },
          { status: 400 }
        );
      }

      for (const key of formData.keys()) {
        if (!ALLOWED_PRODUCT_IMAGE_FORM_KEYS.has(key)) {
          return NextResponse.json(
            { error: 'Terdapat field formulir gambar yang tidak diizinkan.' },
            { status: 400 }
          );
        }
      }

      const rawFile = formData.get('file');
      if (!(rawFile instanceof File)) {
        return NextResponse.json(
          { error: 'File gambar produk wajib dilampirkan.' },
          { status: 400 }
        );
      }

      const rawFolder = formData.get('folder');
      const folderKey =
        typeof rawFolder === 'string' && rawFolder.trim().length > 0
          ? rawFolder.trim()
          : 'catalog';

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

    // Branch B: JSON Create Product (+ Initial Variant) or Add Variant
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

    const parsed = postAdminProductBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembuatan produk/varian tidak valid.',
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const nowIso = new Date().toISOString();

    if (payload.action === 'create_product') {
      const { data: categoryRow, error: catError } = await admin
        .from('categories')
        .select('id, room_type')
        .eq('id', payload.category_id)
        .maybeSingle();

      if (catError) {
        console.error(
          '[POST /api/admin/products] Category check error:',
          catError.message
        );
        return NextResponse.json(
          { error: 'Gagal memeriksa kategori produk.' },
          { status: 500 }
        );
      }

      if (!categoryRow) {
        return NextResponse.json(
          { error: 'Kategori produk tidak ditemukan.' },
          { status: 400 }
        );
      }

      const { data: createdProduct, error: productInsertError } = await admin
        .from('products')
        .insert({
          category_id: payload.category_id,
          name: payload.name,
          slug: payload.slug,
          tagline: payload.tagline ?? null,
          description: payload.description,
          base_price: payload.base_price,
          original_price: payload.original_price ?? null,
          room_type: payload.room_type ?? categoryRow.room_type,
          is_customizable: payload.is_customizable ?? false,
          is_multifunctional: payload.is_multifunctional ?? true,
          assembly_available: payload.assembly_available ?? true,
          assembly_fee: payload.assembly_fee ?? 0,
          assembly_manual_url: payload.assembly_manual_url ?? null,
          features: payload.features ?? [],
          materials: payload.materials ?? [payload.initial_variant.material_name],
          gallery: [
            {
              type: 'studio',
              url: payload.initial_variant.image_url,
              caption: payload.name,
            },
          ],
          is_best_seller: payload.is_best_seller ?? false,
          is_space_saver: payload.is_space_saver ?? false,
          is_new: payload.is_new ?? true,
          is_active: payload.is_active ?? true,
          updated_at: nowIso,
        })
        .select('id, slug, name')
        .single();

      if (productInsertError || !createdProduct) {
        if (productInsertError?.code === '23505') {
          return NextResponse.json(
            { error: `Slug produk "${payload.slug}" sudah digunakan.` },
            { status: 409 }
          );
        }
        console.error(
          '[POST /api/admin/products] Product insert error:',
          productInsertError?.message
        );
        return NextResponse.json(
          { error: 'Gagal membuat produk baru.' },
          { status: 500 }
        );
      }

      const v = payload.initial_variant;
      const { data: createdVariant, error: variantInsertError } = await admin
        .from('product_variants')
        .insert({
          product_id: createdProduct.id,
          sku: v.sku,
          color_name: v.color_name,
          color_hex: v.color_hex,
          material_name: v.material_name,
          length_cm: v.length_cm,
          width_cm: v.width_cm,
          height_cm: v.height_cm,
          weight_gram: v.weight_gram,
          price: v.price,
          stock: v.stock,
          image_url: v.image_url,
        })
        .select('*')
        .single();

      if (variantInsertError || !createdVariant) {
        await admin.from('products').delete().eq('id', createdProduct.id);

        if (variantInsertError?.code === '23505') {
          return NextResponse.json(
            { error: `Kode SKU "${v.sku}" sudah terdaftar di katalog.` },
            { status: 409 }
          );
        }

        console.error(
          '[POST /api/admin/products] Initial variant insert error:',
          variantInsertError?.message
        );
        return NextResponse.json(
          { error: 'Gagal membuat varian awal produk.' },
          { status: 500 }
        );
      }

      revalidateProductRoutes([createdProduct.slug]);
      return NextResponse.json(
        {
          data: {
            product: createdProduct,
            variant: createdVariant,
          },
        },
        { status: 201 }
      );
    }

    // Create additional SKU variant for existing product
    const { data: parentProduct, error: parentError } = await admin
      .from('products')
      .select('id, slug')
      .eq('id', payload.product_id)
      .maybeSingle();

    if (parentError) {
      console.error(
        '[POST /api/admin/products] Parent product lookup error:',
        parentError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa produk induk.' },
        { status: 500 }
      );
    }

    if (!parentProduct) {
      return NextResponse.json(
        { error: 'Produk induk tidak ditemukan.' },
        { status: 404 }
      );
    }

    const { data: createdVariant, error: variantError } = await admin
      .from('product_variants')
      .insert({
        product_id: parentProduct.id,
        sku: payload.sku,
        color_name: payload.color_name,
        color_hex: payload.color_hex,
        material_name: payload.material_name,
        length_cm: payload.length_cm,
        width_cm: payload.width_cm,
        height_cm: payload.height_cm,
        weight_gram: payload.weight_gram,
        price: payload.price,
        stock: payload.stock,
        image_url: payload.image_url,
      })
      .select('*')
      .single();

    if (variantError || !createdVariant) {
      if (variantError?.code === '23505') {
        return NextResponse.json(
          { error: `Kode SKU "${payload.sku}" sudah terdaftar.` },
          { status: 409 }
        );
      }
      console.error(
        '[POST /api/admin/products] Variant insert error:',
        variantError?.message
      );
      return NextResponse.json(
        { error: 'Gagal menambahkan varian SKU baru.' },
        { status: 500 }
      );
    }

    await admin
      .from('products')
      .update({ updated_at: nowIso })
      .eq('id', parentProduct.id);

    revalidateProductRoutes([parentProduct.slug]);
    return NextResponse.json({ data: { variant: createdVariant } }, { status: 201 });
  } catch (err) {
    console.error('[POST /api/admin/products] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses permintaan produk.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await verifyAdminSession('api/admin/products');
    if (!auth.ok) return auth.response;

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 32_768 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = patchAdminProductBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembaruan produk/varian tidak valid.',
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const admin = createAdminClient();
    const nowIso = new Date().toISOString();

    if (payload.action === 'update_product') {
      const { data: existingProduct, error: fetchError } = await admin
        .from('products')
        .select('id, slug')
        .eq('id', payload.product_id)
        .maybeSingle();

      if (fetchError) {
        console.error(
          '[PATCH /api/admin/products] Product lookup error:',
          fetchError.message
        );
        return NextResponse.json(
          { error: 'Gagal memeriksa data produk.' },
          { status: 500 }
        );
      }

      if (!existingProduct) {
        return NextResponse.json(
          { error: 'Produk tidak ditemukan.' },
          { status: 404 }
        );
      }

      const updateFields: TablesUpdate<'products'> = {
        updated_at: nowIso,
      };

      if (payload.category_id !== undefined) {
        updateFields.category_id = payload.category_id;
      }
      if (payload.name !== undefined) updateFields.name = payload.name;
      if (payload.slug !== undefined) updateFields.slug = payload.slug;
      if (payload.tagline !== undefined) updateFields.tagline = payload.tagline;
      if (payload.description !== undefined) {
        updateFields.description = payload.description;
      }
      if (payload.base_price !== undefined) {
        updateFields.base_price = payload.base_price;
      }
      if (payload.original_price !== undefined) {
        updateFields.original_price = payload.original_price;
      }
      if (payload.room_type !== undefined) {
        updateFields.room_type = payload.room_type;
      }
      if (payload.is_customizable !== undefined) {
        updateFields.is_customizable = payload.is_customizable;
      }
      if (payload.is_multifunctional !== undefined) {
        updateFields.is_multifunctional = payload.is_multifunctional;
      }
      if (payload.assembly_available !== undefined) {
        updateFields.assembly_available = payload.assembly_available;
      }
      if (payload.assembly_fee !== undefined) {
        updateFields.assembly_fee = payload.assembly_fee;
      }
      if (payload.assembly_manual_url !== undefined) {
        updateFields.assembly_manual_url = payload.assembly_manual_url;
      }
      if (payload.features !== undefined) {
        updateFields.features = payload.features;
      }
      if (payload.materials !== undefined) {
        updateFields.materials = payload.materials;
      }
      if (payload.is_best_seller !== undefined) {
        updateFields.is_best_seller = payload.is_best_seller;
      }
      if (payload.is_space_saver !== undefined) {
        updateFields.is_space_saver = payload.is_space_saver;
      }
      if (payload.is_new !== undefined) updateFields.is_new = payload.is_new;
      if (payload.is_active !== undefined) {
        updateFields.is_active = payload.is_active;
      }

      const { data: updatedProduct, error: updateError } = await admin
        .from('products')
        .update(updateFields)
        .eq('id', payload.product_id)
        .select('id, slug, name, base_price, is_active, is_space_saver, is_best_seller, is_new, updated_at')
        .single();

      if (updateError || !updatedProduct) {
        if (updateError?.code === '23505') {
          return NextResponse.json(
            { error: 'Slug produk tersebut sudah digunakan oleh produk lain.' },
            { status: 409 }
          );
        }
        console.error(
          '[PATCH /api/admin/products] Product update error:',
          updateError?.message
        );
        return NextResponse.json(
          { error: 'Gagal memperbarui data produk.' },
          { status: 500 }
        );
      }

      revalidateProductRoutes([existingProduct.slug, updatedProduct.slug]);
      return NextResponse.json(
        { data: { product: updatedProduct } },
        { status: 200 }
      );
    }

    // Update SKU variant
    const variantUpdateFields: TablesUpdate<'product_variants'> = {};
    if (payload.sku !== undefined) variantUpdateFields.sku = payload.sku;
    if (payload.color_name !== undefined) {
      variantUpdateFields.color_name = payload.color_name;
    }
    if (payload.color_hex !== undefined) {
      variantUpdateFields.color_hex = payload.color_hex;
    }
    if (payload.material_name !== undefined) {
      variantUpdateFields.material_name = payload.material_name;
    }
    if (payload.length_cm !== undefined) {
      variantUpdateFields.length_cm = payload.length_cm;
    }
    if (payload.width_cm !== undefined) {
      variantUpdateFields.width_cm = payload.width_cm;
    }
    if (payload.height_cm !== undefined) {
      variantUpdateFields.height_cm = payload.height_cm;
    }
    if (payload.weight_gram !== undefined) {
      variantUpdateFields.weight_gram = payload.weight_gram;
    }
    if (payload.price !== undefined) variantUpdateFields.price = payload.price;
    if (payload.stock !== undefined) variantUpdateFields.stock = payload.stock;
    if (payload.image_url !== undefined) {
      variantUpdateFields.image_url = payload.image_url;
    }

    const { data: updatedVariant, error: variantUpdateError } = await admin
      .from('product_variants')
      .update(variantUpdateFields)
      .eq('id', payload.variant_id)
      .select(
        `
        id,
        product_id,
        sku,
        color_name,
        color_hex,
        material_name,
        length_cm,
        width_cm,
        height_cm,
        weight_gram,
        price,
        stock,
        image_url,
        created_at,
        products (
          slug
        )
      `
      )
      .maybeSingle();

    if (variantUpdateError) {
      if (variantUpdateError.code === '23505') {
        return NextResponse.json(
          { error: 'Kode SKU sudah digunakan varian lain.' },
          { status: 409 }
        );
      }
      console.error(
        '[PATCH /api/admin/products] Variant update error:',
        variantUpdateError.message
      );
      return NextResponse.json(
        { error: 'Gagal memperbarui varian produk.' },
        { status: 500 }
      );
    }

    if (!updatedVariant) {
      return NextResponse.json(
        { error: 'Varian produk tidak ditemukan.' },
        { status: 404 }
      );
    }

    const parentProductObj = Array.isArray(updatedVariant.products)
      ? updatedVariant.products[0]
      : updatedVariant.products;

    revalidateProductRoutes([parentProductObj?.slug]);
    return NextResponse.json(
      { data: { variant: updatedVariant } },
      { status: 200 }
    );
  } catch (err) {
    console.error('[PATCH /api/admin/products] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui katalog produk.' },
      { status: 500 }
    );
  }
}
