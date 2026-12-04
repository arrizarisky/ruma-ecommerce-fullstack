import { NextResponse, type NextRequest } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { getUserCartWithSummary } from '@/lib/queries/cart';
import { createClient } from '@/lib/supabase/server';
import {
  cartDeleteBodySchema,
  cartDeleteQuerySchema,
  cartGetQuerySchema,
  cartPatchBodySchema,
  cartPostBodySchema,
  MAX_CART_QUANTITY_PER_VARIANT,
  type CartSingleAddInput,
} from '@/lib/validators/cart';
import { cleanSearchParams } from '@/lib/validators/catalog';

interface NormalizedCartAdd {
  variant_id: string;
  quantity: number;
  include_assembly: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const queryCheck = cartGetQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryCheck.success) {
      return NextResponse.json(
        { error: 'Parameter query keranjang tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk mengakses keranjang.' },
        { status: 401 }
      );
    }

    const cart = await getUserCartWithSummary(user.id);
    return NextResponse.json(
      { data: cart.items, summary: cart.summary },
      { status: 200 }
    );
  } catch (err) {
    console.error('[GET /api/cart] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat keranjang belanja.' },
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
        { error: 'Silakan masuk terlebih dahulu untuk menambahkan ke keranjang.' },
        { status: 401 }
      );
    }

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 16_384 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = cartPostBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? 'Data item keranjang tidak valid.',
        },
        { status: 400 }
      );
    }

    const rawItems: CartSingleAddInput[] =
      'items' in parsed.data ? parsed.data.items : [parsed.data];

    // Aggregate duplicate variant_id entries within a batch request
    const aggregatedMap = new Map<string, NormalizedCartAdd>();
    for (const item of rawItems) {
      const prev = aggregatedMap.get(item.variant_id);
      if (prev) {
        const mergedQty = prev.quantity + item.quantity;
        if (mergedQty > MAX_CART_QUANTITY_PER_VARIANT) {
          return NextResponse.json(
            {
              error: `Maksimal ${MAX_CART_QUANTITY_PER_VARIANT} unit per varian produk.`,
            },
            { status: 400 }
          );
        }
        prev.quantity = mergedQty;
        prev.include_assembly = prev.include_assembly || item.include_assembly;
      } else {
        aggregatedMap.set(item.variant_id, {
          variant_id: item.variant_id,
          quantity: item.quantity,
          include_assembly: item.include_assembly,
        });
      }
    }

    const normalizedItems = Array.from(aggregatedMap.values());
    const variantIds = normalizedItems.map((item) => item.variant_id);

    const { data: variantRows, error: variantError } = await supabase
      .from('product_variants')
      .select(
        `
        id,
        stock,
        products (
          id,
          name,
          is_active,
          assembly_available
        )
      `
      )
      .in('id', variantIds);

    if (variantError) {
      console.error('[POST /api/cart] Variant lookup error:', variantError.message);
      return NextResponse.json(
        { error: 'Gagal memverifikasi varian produk.' },
        { status: 500 }
      );
    }

    const variantMetaMap = new Map<
      string,
      {
        stock: number;
        productName: string;
        isActive: boolean;
        assemblyAvailable: boolean;
      }
    >();

    for (const row of variantRows ?? []) {
      const prod = Array.isArray(row.products) ? row.products[0] : row.products;
      if (!prod) continue;
      variantMetaMap.set(row.id, {
        stock: row.stock,
        productName: prod.name,
        isActive: prod.is_active,
        assemblyAvailable: prod.assembly_available,
      });
    }

    const { data: existingRows, error: existingError } = await supabase
      .from('cart_items')
      .select('variant_id, quantity, include_assembly')
      .eq('user_id', user.id)
      .in('variant_id', variantIds);

    if (existingError) {
      console.error('[POST /api/cart] Existing cart error:', existingError.message);
      return NextResponse.json(
        { error: 'Gagal memeriksa isi keranjang.' },
        { status: 500 }
      );
    }

    const existingMap = new Map(
      (existingRows ?? []).map((row) => [row.variant_id, row])
    );

    const upsertRows: {
      user_id: string;
      variant_id: string;
      quantity: number;
      include_assembly: boolean;
      updated_at: string;
    }[] = [];

    const nowIso = new Date().toISOString();

    for (const incoming of normalizedItems) {
      const meta = variantMetaMap.get(incoming.variant_id);
      if (!meta || !meta.isActive) {
        return NextResponse.json(
          { error: 'Produk atau varian tidak ditemukan atau tidak aktif.' },
          { status: 404 }
        );
      }

      if (meta.stock <= 0) {
        return NextResponse.json(
          { error: `Stok untuk "${meta.productName}" sedang habis.` },
          { status: 400 }
        );
      }

      if (incoming.include_assembly && !meta.assemblyAvailable) {
        return NextResponse.json(
          {
            error: `Layanan jasa perakitan tidak tersedia untuk "${meta.productName}".`,
          },
          { status: 400 }
        );
      }

      const existing = existingMap.get(incoming.variant_id);
      const nextQuantity = (existing?.quantity ?? 0) + incoming.quantity;

      if (nextQuantity > MAX_CART_QUANTITY_PER_VARIANT) {
        return NextResponse.json(
          {
            error: `Jumlah "${meta.productName}" di keranjang melebihi batas maksimal ${MAX_CART_QUANTITY_PER_VARIANT} unit per varian.`,
          },
          { status: 400 }
        );
      }

      if (nextQuantity > meta.stock) {
        return NextResponse.json(
          {
            error: `Stok "${meta.productName}" hanya tersisa ${meta.stock} unit.`,
          },
          { status: 400 }
        );
      }

      // Preserve existing assembly preference when adding more units of the same variant
      const nextIncludeAssembly =
        Boolean(existing?.include_assembly || incoming.include_assembly) &&
        meta.assemblyAvailable;

      upsertRows.push({
        user_id: user.id,
        variant_id: incoming.variant_id,
        quantity: nextQuantity,
        include_assembly: nextIncludeAssembly,
        updated_at: nowIso,
      });
    }

    const { error: upsertError } = await supabase
      .from('cart_items')
      .upsert(upsertRows, { onConflict: 'user_id,variant_id' });

    if (upsertError) {
      console.error('[POST /api/cart] Upsert error:', upsertError.message);
      return NextResponse.json(
        { error: 'Gagal menambahkan produk ke keranjang.' },
        { status: 500 }
      );
    }

    const cart = await getUserCartWithSummary(user.id);
    return NextResponse.json(
      { data: cart.items, summary: cart.summary },
      { status: 200 }
    );
  } catch (err) {
    console.error('[POST /api/cart] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui keranjang.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk mengubah keranjang.' },
        { status: 401 }
      );
    }

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 8192 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = cartPatchBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembaruan keranjang tidak valid.',
        },
        { status: 400 }
      );
    }

    const { variant_id, quantity, include_assembly } = parsed.data;

    const { data: existing, error: fetchError } = await supabase
      .from('cart_items')
      .select('id, quantity, include_assembly')
      .eq('user_id', user.id)
      .eq('variant_id', variant_id)
      .maybeSingle();

    if (fetchError) {
      console.error('[PATCH /api/cart] Lookup error:', fetchError.message);
      return NextResponse.json(
        { error: 'Gagal memeriksa item keranjang.' },
        { status: 500 }
      );
    }

    if (!existing) {
      return NextResponse.json(
        { error: 'Item tidak ditemukan di keranjang Anda.' },
        { status: 404 }
      );
    }

    const { data: variantRow, error: variantError } = await supabase
      .from('product_variants')
      .select(
        `
        id,
        stock,
        products (
          name,
          is_active,
          assembly_available
        )
      `
      )
      .eq('id', variant_id)
      .maybeSingle();

    if (variantError) {
      console.error('[PATCH /api/cart] Variant lookup error:', variantError.message);
      return NextResponse.json(
        { error: 'Gagal memverifikasi stok varian.' },
        { status: 500 }
      );
    }

    const product = variantRow
      ? Array.isArray(variantRow.products)
        ? variantRow.products[0]
        : variantRow.products
      : null;

    if (!variantRow || !product || !product.is_active) {
      return NextResponse.json(
        { error: 'Produk atau varian sudah tidak tersedia.' },
        { status: 404 }
      );
    }

    if (quantity !== undefined) {
      if (variantRow.stock <= 0) {
        return NextResponse.json(
          { error: `Stok "${product.name}" sedang habis.` },
          { status: 400 }
        );
      }
      if (quantity > variantRow.stock) {
        return NextResponse.json(
          {
            error: `Stok "${product.name}" hanya tersisa ${variantRow.stock} unit.`,
          },
          { status: 400 }
        );
      }
    }

    if (include_assembly === true && !product.assembly_available) {
      return NextResponse.json(
        {
          error: `Layanan jasa perakitan tidak tersedia untuk "${product.name}".`,
        },
        { status: 400 }
      );
    }

    const updatePayload: {
      quantity?: number;
      include_assembly?: boolean;
      updated_at: string;
    } = {
      updated_at: new Date().toISOString(),
    };

    if (quantity !== undefined) {
      updatePayload.quantity = quantity;
    }
    if (include_assembly !== undefined) {
      updatePayload.include_assembly = include_assembly;
    }

    const { error: updateError } = await supabase
      .from('cart_items')
      .update(updatePayload)
      .eq('id', existing.id)
      .eq('user_id', user.id);

    if (updateError) {
      console.error('[PATCH /api/cart] Update error:', updateError.message);
      return NextResponse.json(
        { error: 'Gagal memperbarui item keranjang.' },
        { status: 500 }
      );
    }

    const cart = await getUserCartWithSummary(user.id);
    return NextResponse.json(
      { data: cart.items, summary: cart.summary },
      { status: 200 }
    );
  } catch (err) {
    console.error('[PATCH /api/cart] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui item keranjang.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk menghapus item keranjang.' },
        { status: 401 }
      );
    }

    const queryParsed = cartDeleteQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryParsed.success) {
      return NextResponse.json(
        { error: queryParsed.error.issues[0]?.message ?? 'Query tidak valid.' },
        { status: 400 }
      );
    }

    const queryVariantId = queryParsed.data.variantId;
    const contentLength = request.headers.get('content-length');

    // Allow query-only DELETE (?variantId=...) without invoking body reader
    let bodyData: { variant_id?: string; clearAll?: true } | null = null;
    if (!queryVariantId || (contentLength !== null && contentLength !== '0')) {
      const bodyResult = await readBoundedJsonBody(request, {
        maxBytes: 4096,
        allowEmpty: Boolean(queryVariantId),
      });
      if (!bodyResult.ok) {
        return NextResponse.json(
          { error: bodyResult.error },
          { status: bodyResult.status }
        );
      }

      if (!bodyResult.isEmpty && bodyResult.data !== null) {
        const parsedBody = cartDeleteBodySchema.safeParse(bodyResult.data);
        if (!parsedBody.success) {
          return NextResponse.json(
            {
              error:
                parsedBody.error.issues[0]?.message ??
                'Payload penghapusan keranjang tidak valid.',
            },
            { status: 400 }
          );
        }
        bodyData = parsedBody.data;
      }
    }

    if (bodyData && 'clearAll' in bodyData && bodyData.clearAll) {
      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id);

      if (error) {
        console.error('[DELETE /api/cart] Clear error:', error.message);
        return NextResponse.json(
          { error: 'Gagal mengosongkan keranjang.' },
          { status: 500 }
        );
      }

      const cart = await getUserCartWithSummary(user.id);
      return NextResponse.json(
        { data: cart.items, summary: cart.summary },
        { status: 200 }
      );
    }

    const targetVariantId =
      (bodyData && 'variant_id' in bodyData ? bodyData.variant_id : undefined) ??
      queryVariantId;

    if (!targetVariantId) {
      return NextResponse.json(
        { error: 'ID varian produk wajib disertakan untuk menghapus item.' },
        { status: 400 }
      );
    }

    const { error: deleteError } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id)
      .eq('variant_id', targetVariantId);

    if (deleteError) {
      console.error('[DELETE /api/cart] Delete error:', deleteError.message);
      return NextResponse.json(
        { error: 'Gagal menghapus item dari keranjang.' },
        { status: 500 }
      );
    }

    const cart = await getUserCartWithSummary(user.id);
    return NextResponse.json(
      { data: cart.items, summary: cart.summary },
      { status: 200 }
    );
  } catch (err) {
    console.error('[DELETE /api/cart] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus item keranjang.' },
      { status: 500 }
    );
  }
}
