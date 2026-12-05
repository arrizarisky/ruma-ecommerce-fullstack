import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type {
  AdminClaimOrderItemSummary,
  AdminWarrantyClaimDTO,
} from '@/types/admin-claims';
import type { ClaimStatus, OrderStatus } from '@/types/database';

/**
 * Loads warranty claims for `/admin/claims` using `server.ts` strictly
 * under PostgreSQL RLS (`public.is_admin()`).
 * Omits raw storage object paths; playback must go through `/api/claims/[id]/evidence`.
 */
export async function getAdminWarrantyClaims(
  statusFilter?: ClaimStatus
): Promise<AdminWarrantyClaimDTO[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    return [];
  }

  let query = supabase
    .from('warranty_claims')
    .select(
      `
      id,
      order_id,
      user_id,
      claim_type,
      reason,
      unboxing_video_url,
      status,
      admin_notes,
      created_at,
      updated_at,
      profiles (
        full_name
      ),
      orders (
        id,
        order_code,
        status,
        grand_total,
        shipping_city_name,
        order_items (
          id,
          product_name_snapshot,
          variant_label_snapshot,
          quantity,
          unit_price_snapshot
        )
      )
    `
    )
    .order('created_at', { ascending: false });

  if (statusFilter) {
    query = query.eq('status', statusFilter);
  }

  const { data, error } = await query;

  if (error) {
    console.error(
      '[queries/admin-claims] Failed loading warranty claims:',
      error.message
    );
    return [];
  }

  interface RawAdminClaimOrder {
    id: string;
    order_code: string;
    status: OrderStatus;
    grand_total: number;
    shipping_city_name: string;
    order_items?: AdminClaimOrderItemSummary[] | null;
  }

  return (data ?? []).map((row) => {
    const profileObj = Array.isArray(row.profiles)
      ? row.profiles[0]
      : row.profiles;
    const rawOrder = row.orders as unknown as
      | RawAdminClaimOrder
      | RawAdminClaimOrder[]
      | null;
    const orderObj = Array.isArray(rawOrder) ? rawOrder[0] : rawOrder;
    const rawItems = Array.isArray(orderObj?.order_items)
      ? orderObj.order_items
      : [];
    const orderItems: AdminClaimOrderItemSummary[] = rawItems.map((item) => ({
      id: item.id,
      product_name_snapshot: item.product_name_snapshot,
      variant_label_snapshot: item.variant_label_snapshot,
      quantity: item.quantity,
      unit_price_snapshot: item.unit_price_snapshot,
    }));

    return {
      id: row.id,
      order_id: row.order_id,
      order_code: orderObj?.order_code ?? '—',
      order_status: orderObj?.status ?? 'delivered',
      order_grand_total: orderObj?.grand_total ?? 0,
      shipping_city_name: orderObj?.shipping_city_name ?? '—',
      customer_name: profileObj?.full_name?.trim() || 'Pelanggan RUMA',
      claim_type: row.claim_type,
      reason: row.reason,
      has_evidence_video: Boolean(
        row.unboxing_video_url && row.unboxing_video_url.trim().length > 0
      ),
      status: row.status,
      admin_notes: row.admin_notes,
      created_at: row.created_at,
      updated_at: row.updated_at,
      order_items: orderItems,
    };
  });
}
