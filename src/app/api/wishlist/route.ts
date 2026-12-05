import { NextResponse, type NextRequest } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { getUserWishlistItems } from '@/lib/queries/wishlist';
import { createClient } from '@/lib/supabase/server';
import { cleanSearchParams } from '@/lib/validators/catalog';
import {
  wishlistDeleteBodySchema,
  wishlistDeleteQuerySchema,
  wishlistGetQuerySchema,
  wishlistUpsertBodySchema,
} from '@/lib/validators/wishlist';

export async function GET(request: NextRequest) {
  try {
    const queryCheck = wishlistGetQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryCheck.success) {
      return NextResponse.json(
        { error: 'Parameter query wishlist tidak valid.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Autentikasi diperlukan untuk mengakses wishlist.' },
        { status: 401 }
      );
    }

    const items = await getUserWishlistItems();
    return NextResponse.json(
      {
        data: items,
        ids: items.map((item) => item.productId),
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('[GET /api/wishlist] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat wishlist Anda.' },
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
        { error: 'Silakan masuk terlebih dahulu untuk menyimpan wishlist.' },
        { status: 401 }
      );
    }

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 4_096 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = wishlistUpsertBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Data wishlist tidak valid.' },
        { status: 400 }
      );
    }

    const { productId } = parsed.data;

    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id')
      .eq('id', productId)
      .eq('is_active', true)
      .maybeSingle();

    if (productError) {
      console.error('[POST /api/wishlist] Product lookup error:', productError.message);
      return NextResponse.json(
        { error: 'Gagal memverifikasi produk.' },
        { status: 500 }
      );
    }

    if (!product) {
      return NextResponse.json(
        { error: 'Produk tidak ditemukan atau tidak aktif.' },
        { status: 404 }
      );
    }

    const { error: upsertError } = await supabase
      .from('wishlists')
      .upsert(
        {
          user_id: user.id,
          product_id: productId,
        },
        {
          onConflict: 'user_id,product_id',
          ignoreDuplicates: true,
        }
      );

    if (upsertError) {
      console.error('[POST /api/wishlist] Upsert error:', upsertError.message);
      return NextResponse.json(
        { error: 'Gagal menyimpan produk ke wishlist.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { data: { productId, wishlisted: true } },
      { status: 200 }
    );
  } catch (err) {
    console.error('[POST /api/wishlist] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menyimpan wishlist.' },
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
        { error: 'Autentikasi diperlukan untuk menghapus wishlist.' },
        { status: 401 }
      );
    }

    const queryParsed = wishlistDeleteQuerySchema.safeParse(
      cleanSearchParams(request.nextUrl.searchParams)
    );
    if (!queryParsed.success) {
      return NextResponse.json(
        { error: queryParsed.error.issues[0]?.message ?? 'Query tidak valid.' },
        { status: 400 }
      );
    }

    const queryProductId = queryParsed.data.productId;
    const contentLength = request.headers.get('content-length');

    let bodyData: { productId?: string; clearAll?: true } | null = null;
    if (!queryProductId || (contentLength !== null && contentLength !== '0')) {
      const bodyResult = await readBoundedJsonBody(request, {
        maxBytes: 4_096,
        allowEmpty: Boolean(queryProductId),
      });
      if (!bodyResult.ok) {
        return NextResponse.json(
          { error: bodyResult.error },
          { status: bodyResult.status }
        );
      }

      if (!bodyResult.isEmpty && bodyResult.data !== null) {
        const parsedBody = wishlistDeleteBodySchema.safeParse(bodyResult.data);
        if (!parsedBody.success) {
          return NextResponse.json(
            {
              error:
                parsedBody.error.issues[0]?.message ??
                'Payload penghapusan wishlist tidak valid.',
            },
            { status: 400 }
          );
        }
        bodyData = parsedBody.data;
      }
    }

    if (bodyData && 'clearAll' in bodyData && bodyData.clearAll) {
      const { error } = await supabase
        .from('wishlists')
        .delete()
        .eq('user_id', user.id);

      if (error) {
        console.error('[DELETE /api/wishlist] Clear error:', error.message);
        return NextResponse.json(
          { error: 'Gagal mengosongkan wishlist.' },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { data: { cleared: true } },
        { status: 200 }
      );
    }

    const targetProductId =
      (bodyData && 'productId' in bodyData ? bodyData.productId : undefined) ??
      queryParsed.data.productId;

    if (!targetProductId) {
      return NextResponse.json(
        { error: 'ID produk wajib disertakan untuk menghapus item wishlist.' },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('wishlists')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', targetProductId);

    if (error) {
      console.error('[DELETE /api/wishlist] Delete item error:', error.message);
      return NextResponse.json(
        { error: 'Gagal menghapus item dari wishlist.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { data: { productId: targetProductId, wishlisted: false } },
      { status: 200 }
    );
  } catch (err) {
    console.error('[DELETE /api/wishlist] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus wishlist.' },
      { status: 500 }
    );
  }
}
