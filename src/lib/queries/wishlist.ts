import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type { WishlistItemWithProduct } from '@/types/catalog';
import { getProductsByIds } from './products';

export async function getUserWishlistItems(): Promise<WishlistItemWithProduct[]> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return [];
    }

    const { data: rows, error } = await supabase
      .from('wishlists')
      .select('product_id, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error || !rows || rows.length === 0) {
      if (error) {
        console.error('[queries/wishlist] Failed to load wishlists:', error.message);
      }
      return [];
    }

    const productIds = rows.map((row) => row.product_id);
    const products = await getProductsByIds(productIds);
    const productById = new Map(products.map((p) => [p.id, p]));

    return rows
      .map((row) => {
        const product = productById.get(row.product_id);
        if (!product) return null;
        return {
          productId: row.product_id,
          createdAt: row.created_at,
          product,
        };
      })
      .filter((item): item is WishlistItemWithProduct => item !== null);
  } catch (err) {
    console.error('[queries/wishlist] Unexpected error:', err);
    return [];
  }
}
