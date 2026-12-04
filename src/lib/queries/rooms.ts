import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type { RoomHotspotItem, RoomWithHotspots } from '@/types/catalog';
import type { Tables } from '@/types/database';
import {
  mapProductRow,
  mapVariantRow,
  type RawProductWithRelations,
} from './products';

type RoomRow = Tables<'rooms'>;
type HotspotRow = Tables<'room_hotspots'>;
type VariantRow = Tables<'product_variants'>;

interface RawHotspotJoined extends HotspotRow {
  products: RawProductWithRelations | null;
  product_variants: VariantRow | null;
}

interface RawRoomJoined extends RoomRow {
  room_hotspots: RawHotspotJoined[] | null;
}

export async function getActiveRooms(filters?: {
  slug?: string;
  roomType?: string;
}): Promise<RoomWithHotspots[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from('rooms')
      .select(
        `
        id,
        name,
        slug,
        room_type,
        dimensions_label,
        description,
        cover_image_url,
        is_active,
        created_at,
        room_hotspots (
          id,
          room_id,
          product_id,
          default_variant_id,
          x_percent,
          y_percent,
          note,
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
          )
        )
      `
      )
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (filters?.slug) {
      query = query.eq('slug', filters.slug);
    }
    if (filters?.roomType) {
      query = query.ilike('room_type', `%${filters.roomType}%`);
    }

    const { data, error } = await query;

    if (error) {
      console.error('[queries/rooms] Failed to load rooms:', error.message);
      return [];
    }

    return ((data ?? []) as unknown as RawRoomJoined[]).map((room) => {
      const hotspots: RoomHotspotItem[] = (room.room_hotspots ?? [])
        .map((hs) => {
          const product = hs.products ? mapProductRow(hs.products) : null;
          const variant = hs.product_variants
            ? mapVariantRow(hs.product_variants)
            : product?.defaultVariant ?? null;

          return {
            id: hs.id,
            roomId: hs.room_id,
            productId: hs.product_id,
            defaultVariantId: hs.default_variant_id,
            xPercent: Number(hs.x_percent),
            yPercent: Number(hs.y_percent),
            note: hs.note,
            product,
            variant,
          };
        })
        .filter((hs) => hs.product !== null);

      return {
        id: room.id,
        name: room.name,
        slug: room.slug,
        roomType: room.room_type,
        dimensionsLabel: room.dimensions_label,
        description: room.description,
        coverImageUrl: room.cover_image_url,
        hotspots,
      };
    });
  } catch (err) {
    console.error('[queries/rooms] Unexpected error loading rooms:', err);
    return [];
  }
}
