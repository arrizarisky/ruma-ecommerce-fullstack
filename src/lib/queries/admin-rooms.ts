import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type {
  AdminRoomHotspotDTO,
  AdminRoomProductOption,
  AdminRoomSceneDTO,
  AdminRoomsPagePayload,
  AdminRoomVariantOption,
} from '@/types/admin-rooms';
import type { Json } from '@/types/database';

function getFirstGalleryUrl(gallery: Json): string {
  if (!Array.isArray(gallery)) return '/images/banner-wood-chair.webp';
  for (const item of gallery) {
    if (
      item &&
      typeof item === 'object' &&
      !Array.isArray(item) &&
      typeof (item as Record<string, unknown>).url === 'string'
    ) {
      const url = (item as Record<string, unknown>).url as string;
      if (url.trim().length > 0) return url;
    }
  }
  return '/images/banner-wood-chair.webp';
}

/**
 * Loads all `room_scenes` (active & inactive) with their `room_hotspots`
 * plus the full product/variant catalog for `/admin/rooms` strictly under RLS.
 */
export async function getAdminRoomsPageData(): Promise<AdminRoomsPagePayload> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { scenes: [], products: [] };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    return { scenes: [], products: [] };
  }

  const [scenesRes, productsRes] = await Promise.all([
    supabase
      .from('room_scenes')
      .select(
        `
        id,
        title,
        subtitle,
        slug,
        dimensions_label,
        description,
        image_url,
        bundle_discount_percent,
        sort_order,
        is_active,
        created_at,
        updated_at,
        room_hotspots!room_hotspots_room_scene_id_fkey (
          id,
          room_scene_id,
          product_id,
          variant_id,
          default_variant_id,
          x_percent,
          y_percent,
          sort_order,
          note,
          created_at,
          products (
            id,
            name,
            slug,
            is_active
          ),
          product_variants!room_hotspots_variant_id_fkey (
            id,
            color_name,
            material_name,
            price,
            image_url
          )
        )
      `
      )
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('products')
      .select(
        `
        id,
        name,
        slug,
        base_price,
        is_active,
        gallery,
        categories (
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
          price,
          stock,
          image_url,
          created_at
        )
      `
      )
      .order('is_active', { ascending: false })
      .order('name', { ascending: true }),
  ]);

  if (scenesRes.error || productsRes.error) {
    console.error(
      '[queries/admin-rooms] Failed loading admin rooms data:',
      scenesRes.error?.message ?? productsRes.error?.message
    );
    return { scenes: [], products: [] };
  }

  const scenes: AdminRoomSceneDTO[] = (scenesRes.data ?? []).map((row) => {
    const rawHotspots = [...(row.room_hotspots ?? [])].sort(
      (a, b) =>
        (a.sort_order ?? 1) - (b.sort_order ?? 1) ||
        (a.created_at ?? '').localeCompare(b.created_at ?? '')
    );

    const hotspots: AdminRoomHotspotDTO[] = rawHotspots.map((hs) => {
      const prodObj = Array.isArray(hs.products)
        ? hs.products[0]
        : hs.products;
      const varObj = Array.isArray(hs.product_variants)
        ? hs.product_variants[0]
        : hs.product_variants;

      return {
        id: hs.id,
        room_scene_id: hs.room_scene_id,
        product_id: hs.product_id,
        variant_id: hs.variant_id ?? hs.default_variant_id ?? null,
        x_percent: Number(hs.x_percent),
        y_percent: Number(hs.y_percent),
        sort_order: hs.sort_order ?? 1,
        note: hs.note ?? null,
        product_name: prodObj?.name ?? 'Produk tidak ditemukan',
        product_slug: prodObj?.slug ?? '',
        product_is_active: Boolean(prodObj?.is_active),
        variant_label: varObj
          ? `${varObj.color_name} • ${varObj.material_name}`
          : null,
        variant_price: varObj?.price ?? null,
        variant_image_url: varObj?.image_url ?? null,
      };
    });

    return {
      id: row.id,
      title: row.title,
      subtitle: row.subtitle,
      slug: row.slug,
      dimensions_label: row.dimensions_label ?? '',
      description: row.description ?? '',
      image_url: row.image_url,
      bundle_discount_percent: row.bundle_discount_percent,
      sort_order: row.sort_order,
      is_active: row.is_active,
      created_at: row.created_at,
      updated_at: row.updated_at,
      hotspots,
    };
  });

  const products: AdminRoomProductOption[] = (productsRes.data ?? []).map(
    (prod) => {
      const catObj = Array.isArray(prod.categories)
        ? prod.categories[0]
        : prod.categories;
      const variants: AdminRoomVariantOption[] = [...(prod.product_variants ?? [])]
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
          price: v.price,
          stock: v.stock,
          image_url: v.image_url,
        }));

      return {
        id: prod.id,
        name: prod.name,
        slug: prod.slug,
        category_name: catObj?.name ?? 'Lainnya',
        base_price: prod.base_price,
        is_active: prod.is_active,
        thumbnail_url:
          variants[0]?.image_url ?? getFirstGalleryUrl(prod.gallery),
        variants,
      };
    }
  );

  return { scenes, products };
}
