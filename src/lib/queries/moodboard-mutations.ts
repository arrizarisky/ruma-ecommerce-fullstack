import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  readBoundedJsonBody as readJsonWithLimit,
  type ReadJsonResult,
} from '@/lib/http/read-json-body';
import { MAX_MOODBOARD_RAW_BYTES } from '@/lib/validators/moodboard';
import type { MoodboardCanvasNode } from '@/types/catalog';
import type { Database } from '@/types/database';

export type { ReadJsonResult };

/**
 * Safely reads a JSON request body for moodboard payloads (64 KB limit).
 */
export async function readBoundedJsonBody(
  request: Request,
  maxBytes: number = MAX_MOODBOARD_RAW_BYTES
): Promise<ReadJsonResult<false>> {
  return readJsonWithLimit(request, {
    maxBytes,
    allowEmpty: false,
    oversizedErrorMessage:
      'Ukuran payload moodboard melebihi batas maksimal 64 KB.',
  });
}

/**
 * Validates that every productId exists and is active, and when variantId !== null,
 * confirms that the variant actually belongs to that productId.
 */
export async function validateCanvasReferences(
  supabase: SupabaseClient<Database>,
  nodes: MoodboardCanvasNode[]
): Promise<{ valid: true } | { valid: false; error: string }> {
  if (nodes.length === 0) {
    return { valid: true };
  }

  const productIds = Array.from(new Set(nodes.map((node) => node.productId)));
  const { data: activeProducts, error: productError } = await supabase
    .from('products')
    .select('id')
    .eq('is_active', true)
    .in('id', productIds);

  if (productError) {
    throw new Error(`Product lookup failed: ${productError.message}`);
  }

  const validProductSet = new Set((activeProducts ?? []).map((p) => p.id));
  for (const productId of productIds) {
    if (!validProductSet.has(productId)) {
      return {
        valid: false,
        error: 'Salah satu produk di kanvas tidak ditemukan atau tidak aktif.',
      };
    }
  }

  const variantNodes = nodes.filter(
    (node): node is MoodboardCanvasNode & { variantId: string } =>
      node.variantId !== null
  );

  if (variantNodes.length > 0) {
    const variantIds = Array.from(
      new Set(variantNodes.map((node) => node.variantId))
    );
    const { data: variantRows, error: variantError } = await supabase
      .from('product_variants')
      .select('id, product_id')
      .in('id', variantIds);

    if (variantError) {
      throw new Error(`Variant lookup failed: ${variantError.message}`);
    }

    const variantProductMap = new Map(
      (variantRows ?? []).map((row) => [row.id, row.product_id])
    );

    for (const node of variantNodes) {
      const ownerProductId = variantProductMap.get(node.variantId);
      if (!ownerProductId) {
        return {
          valid: false,
          error: 'Salah satu varian produk di kanvas tidak ditemukan.',
        };
      }
      if (ownerProductId !== node.productId) {
        return {
          valid: false,
          error: 'Varian produk tidak sesuai dengan produk yang dipilih di kanvas.',
        };
      }
    }
  }

  return { valid: true };
}

/**
 * Synchronizes `public.moodboard_items` with the validated `canvas_state` nodes.
 * Skips `INSERT` completely when `nodes` is empty (`[]`).
 */
export async function syncMoodboardItemsTable(
  supabase: SupabaseClient<Database>,
  moodboardId: string,
  nodes: MoodboardCanvasNode[]
): Promise<void> {
  const { error: deleteError } = await supabase
    .from('moodboard_items')
    .delete()
    .eq('moodboard_id', moodboardId);

  if (deleteError) {
    throw new Error(`Failed clearing moodboard_items: ${deleteError.message}`);
  }

  if (nodes.length === 0) {
    return;
  }

  const rows = nodes.map((node) => ({
    moodboard_id: moodboardId,
    product_id: node.productId,
    variant_id: node.variantId,
  }));

  const { error: insertError } = await supabase
    .from('moodboard_items')
    .insert(rows);

  if (insertError) {
    throw new Error(`Failed inserting moodboard_items: ${insertError.message}`);
  }
}
