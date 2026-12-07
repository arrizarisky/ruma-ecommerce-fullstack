import 'server-only';
import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { RoomHotspotInput } from '@/lib/validators/admin-rooms';
import type { Database } from '@/types/database';

export function slugifyRoomTitle(title: string): string {
  const base = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  return base || `ruangan-${randomBytes(3).toString('hex')}`;
}

export async function resolveUniqueRoomSlug(
  admin: SupabaseClient<Database>,
  desiredSlug: string,
  excludeSceneId?: string
): Promise<string> {
  let query = admin
    .from('room_scenes')
    .select('id')
    .eq('slug', desiredSlug);

  if (excludeSceneId) {
    query = query.neq('id', excludeSceneId);
  }

  const { data: existing } = await query.maybeSingle();
  if (!existing) return desiredSlug;

  return `${desiredSlug.slice(0, 68)}-${randomBytes(3).toString('hex')}`;
}

export async function validateHotspotReferences(
  admin: SupabaseClient<Database>,
  hotspots: RoomHotspotInput[]
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (hotspots.length === 0) return { ok: true };

  const productIds = Array.from(new Set(hotspots.map((h) => h.product_id)));
  const { data: productsData, error: prodError } = await admin
    .from('products')
    .select('id')
    .in('id', productIds);

  if (prodError) {
    console.error('[admin/rooms] Product check error:', prodError.message);
    return {
      ok: false,
      error: 'Gagal memverifikasi produk pada pin hotspot.',
    };
  }

  const validProductIds = new Set((productsData ?? []).map((p) => p.id));
  for (const spot of hotspots) {
    if (!validProductIds.has(spot.product_id)) {
      return {
        ok: false,
        error: 'Terdapat pin hotspot yang merujuk ke produk tidak valid.',
      };
    }
  }

  const variantIds = Array.from(
    new Set(
      hotspots
        .map((h) => h.variant_id)
        .filter((v): v is string => typeof v === 'string' && v.length > 0)
    )
  );

  if (variantIds.length > 0) {
    const { data: variantsData, error: varError } = await admin
      .from('product_variants')
      .select('id, product_id')
      .in('id', variantIds);

    if (varError) {
      console.error('[admin/rooms] Variant check error:', varError.message);
      return {
        ok: false,
        error: 'Gagal memverifikasi varian pada pin hotspot.',
      };
    }

    const variantProductMap = new Map(
      (variantsData ?? []).map((v) => [v.id, v.product_id])
    );

    for (const spot of hotspots) {
      if (!spot.variant_id) continue;
      const parentProductId = variantProductMap.get(spot.variant_id);
      if (!parentProductId) {
        return {
          ok: false,
          error: 'Terdapat pin hotspot dengan varian yang tidak ditemukan.',
        };
      }
      if (parentProductId !== spot.product_id) {
        return {
          ok: false,
          error:
            'Varian yang dipilih pada pin hotspot tidak cocok dengan produknya.',
        };
      }
    }
  }

  return { ok: true };
}

export function revalidateRoomRoutes() {
  revalidatePath('/', 'layout');
  revalidatePath('/admin/rooms');
}
