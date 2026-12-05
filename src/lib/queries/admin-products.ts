import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type {
  AdminCategoryOption,
  AdminProductDTO,
  AdminProductsCatalogPayload,
  AdminVariantDTO,
} from '@/types/admin-products';
import type { ProductGalleryItem } from '@/types/catalog';
import type { Json } from '@/types/database';

function parseGalleryItems(json: Json): ProductGalleryItem[] {
  if (!Array.isArray(json)) return [];
  const items: ProductGalleryItem[] = [];
  for (const entry of json) {
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const obj = entry as Record<string, unknown>;
      const url = typeof obj.url === 'string' ? obj.url : '';
      if (!url) continue;
      const type =
        obj.type === 'studio' || obj.type === 'lifestyle' || obj.type === 'detail'
          ? obj.type
          : 'studio';
      const caption = typeof obj.caption === 'string' ? obj.caption : '';
      items.push({ type, url, caption });
    }
  }
  return items;
}

/**
 * Loads full product + SKU variants catalog for `/admin/products` using `server.ts`
 * strictly under PostgreSQL RLS (`public.is_admin()`).
 */
export async function getAdminProductsCatalog(): Promise<AdminProductsCatalogPayload> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { products: [], categories: [] };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    return { products: [], categories: [] };
  }

  const [categoriesRes, productsRes] = await Promise.all([
    supabase
      .from('categories')
      .select('id, name, slug, room_type')
      .order('name', { ascending: true }),
    supabase
      .from('products')
      .select(
        `
        id,
        category_id,
        name,
        slug,
        tagline,
        description,
        base_price,
        original_price,
        room_type,
        is_customizable,
        is_multifunctional,
        assembly_available,
        assembly_fee,
        assembly_manual_url,
        features,
        materials,
        gallery,
        is_best_seller,
        is_space_saver,
        is_new,
        is_active,
        created_at,
        updated_at,
        categories (
          id,
          name
        ),
        product_variants (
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
          created_at
        ),
        reviews (
          id
        )
      `
      )
      .order('created_at', { ascending: false }),
  ]);

  if (categoriesRes.error || productsRes.error) {
    console.error(
      '[queries/admin-products] Failed loading catalog:',
      categoriesRes.error?.message ?? productsRes.error?.message
    );
    return { products: [], categories: [] };
  }

  const categories: AdminCategoryOption[] = (categoriesRes.data ?? []).map(
    (c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      room_type: c.room_type,
    })
  );

  const products: AdminProductDTO[] = (productsRes.data ?? []).map((row) => {
    const catObj = Array.isArray(row.categories)
      ? row.categories[0]
      : row.categories;
    const variants: AdminVariantDTO[] = [...(row.product_variants ?? [])]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((v) => ({
        id: v.id,
        product_id: v.product_id,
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
        created_at: v.created_at,
      }));

    return {
      id: row.id,
      category_id: row.category_id,
      category_name: catObj?.name ?? 'Lainnya',
      name: row.name,
      slug: row.slug,
      tagline: row.tagline ?? '',
      description: row.description,
      base_price: row.base_price,
      original_price: row.original_price,
      room_type: row.room_type,
      is_customizable: row.is_customizable,
      is_multifunctional: row.is_multifunctional,
      assembly_available: row.assembly_available,
      assembly_fee: row.assembly_fee,
      assembly_manual_url: row.assembly_manual_url,
      features: row.features ?? [],
      materials: row.materials ?? [],
      gallery: parseGalleryItems(row.gallery),
      is_best_seller: row.is_best_seller,
      is_space_saver: row.is_space_saver,
      is_new: row.is_new,
      is_active: row.is_active,
      review_count: Array.isArray(row.reviews) ? row.reviews.length : 0,
      created_at: row.created_at,
      updated_at: row.updated_at,
      variants,
    };
  });

  return { products, categories };
}
