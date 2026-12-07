import 'server-only';
import { buildFallbackRoomScenes } from '@/lib/constants/default-rooms';
import { createClient } from '@/lib/supabase/server';
import type { RoomHotspotItem, RoomWithHotspots } from '@/types/catalog';
import type { Tables } from '@/types/database';
import {
  getAllActiveProducts,
  mapProductRow,
  mapVariantRow,
  type RawProductWithRelations,
} from './products';

type RoomSceneRow = Tables<'room_scenes'>;
type HotspotRow = Tables<'room_hotspots'>;
type VariantRow = Tables<'product_variants'>;

interface RawHotspotJoined extends HotspotRow {
  products: RawProductWithRelations | null;
  product_variants: VariantRow | null;
}

interface RawRoomSceneJoined extends RoomSceneRow {
  room_hotspots: RawHotspotJoined[] | null;
}

function filterFallbackScenes(
  scenes: RoomWithHotspots[],
  filters?: { slug?: string; roomType?: string }
): RoomWithHotspots[] {
  return scenes.filter((scene) => {
    if (filters?.slug && scene.slug !== filters.slug) {
      return false;
    }
    if (
      filters?.roomType &&
      !scene.title.toLowerCase().includes(filters.roomType.toLowerCase())
    ) {
      return false;
    }
    return true;
  });
}

/**
 * Fetches active Shop by Room scenes (`public.room_scenes`) with ordered
 * `room_hotspots`, active `products`, and `product_variants` using `server.ts`.
 * Falls back safely to default RUMA room presets only if no active scenes exist.
 */
export async function getActiveRoomScenes(filters?: {
  slug?: string;
  roomType?: string;
}): Promise<RoomWithHotspots[]> {
  try {
    const supabase = await createClient();
    let query = supabase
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
          room_id,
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
            ar_model_url,
            features,
            materials,
            gallery,
            compact_dimensions,
            weight_capacity_kg,
            assembly_difficulty,
            assembly_steps,
            is_best_seller,
            is_space_saver,
            is_new,
            is_active,
            created_at,
            updated_at,
            categories (
              id,
              name,
              slug,
              room_type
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
              rating
            )
          ),
          product_variants!room_hotspots_variant_id_fkey (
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
          )
        )
      `
      )
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (filters?.slug) {
      query = query.eq('slug', filters.slug);
    }
    if (filters?.roomType) {
      query = query.ilike('title', `%${filters.roomType}%`);
    }

    const { data, error } = await query;

    if (error) {
      console.error('[queries/rooms] Failed to load room_scenes:', error.message);
      const products = await getAllActiveProducts().catch(() => []);
      return filterFallbackScenes(buildFallbackRoomScenes(products), filters);
    }

    const rows = (data ?? []) as unknown as RawRoomSceneJoined[];

    if (rows.length === 0) {
      const hasAnyFilter = Boolean(filters?.slug || filters?.roomType);
      if (!hasAnyFilter) {
        const products = await getAllActiveProducts().catch(() => []);
        return buildFallbackRoomScenes(products);
      }

      const { count } = await supabase
        .from('room_scenes')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true);

      if (!count || count === 0) {
        const products = await getAllActiveProducts().catch(() => []);
        return filterFallbackScenes(buildFallbackRoomScenes(products), filters);
      }

      return [];
    }

    return rows.map((scene) => {
      const hotspots: RoomHotspotItem[] = [...(scene.room_hotspots ?? [])]
        .sort(
          (a, b) =>
            (a.sort_order ?? 1) - (b.sort_order ?? 1) ||
            (a.created_at ?? '').localeCompare(b.created_at ?? '')
        )
        .filter((hs) => Boolean(hs.products && hs.products.is_active))
        .map((hs) => {
          const product = hs.products ? mapProductRow(hs.products) : null;
          const resolvedVariantId = hs.variant_id ?? hs.default_variant_id;
          const variant = hs.product_variants
            ? mapVariantRow(hs.product_variants)
            : product?.variants.find((v) => v.id === resolvedVariantId) ??
              product?.defaultVariant ??
              null;

          return {
            id: hs.id,
            roomId: hs.room_scene_id,
            roomSceneId: hs.room_scene_id,
            productId: hs.product_id,
            variantId: resolvedVariantId,
            defaultVariantId: resolvedVariantId,
            xPercent: Number(hs.x_percent),
            yPercent: Number(hs.y_percent),
            sortOrder: hs.sort_order ?? 1,
            note: hs.note,
            product,
            variant,
          };
        })
        .filter((hs) => hs.product !== null);

      return {
        id: scene.id,
        name: scene.subtitle,
        title: scene.title,
        subtitle: scene.subtitle,
        slug: scene.slug,
        roomType: scene.title,
        dimensionsLabel: scene.dimensions_label ?? '',
        description: scene.description ?? '',
        coverImageUrl: scene.image_url,
        imageUrl: scene.image_url,
        bundleDiscountPercent: scene.bundle_discount_percent ?? 10,
        sortOrder: scene.sort_order ?? 0,
        hotspots,
      };
    });
  } catch (err) {
    console.error('[queries/rooms] Unexpected error loading room_scenes:', err);
    const products = await getAllActiveProducts().catch(() => []);
    return filterFallbackScenes(buildFallbackRoomScenes(products), filters);
  }
}

export const getActiveRooms = getActiveRoomScenes;
