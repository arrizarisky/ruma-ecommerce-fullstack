import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isNewUserWithinWindow } from '@/lib/promo';
import type { Database } from '@/types/database';
import type { AvailablePromoVoucherDTO } from '@/types/promo';

export async function getAvailablePromosForUser(
  supabase: SupabaseClient<Database>,
  params: {
    userId: string;
    userCreatedAt: string | null | undefined;
    now?: Date;
  }
): Promise<AvailablePromoVoucherDTO[]> {
  const now = params.now ?? new Date();
  const nowIso = now.toISOString();

  const [promosRes, ordersRes] = await Promise.all([
    supabase
      .from('promo_codes')
      .select(
        'id, code, title, description, discount_type, discount_value, max_discount_amount, min_purchase_amount, usage_limit, used_count, per_user_limit, new_user_only, starts_at, expires_at, is_active, created_at'
      )
      .eq('is_active', true)
      .lte('starts_at', nowIso)
      .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
      .order('new_user_only', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('orders')
      .select('id, promo_code')
      .eq('user_id', params.userId)
      .neq('status', 'cancelled')
      .neq('status', 'refunded'),
  ]);

  if (promosRes.error || ordersRes.error) {
    console.error(
      '[queries/promo] Failed loading available promos:',
      promosRes.error?.message ?? ordersRes.error?.message
    );
    return [];
  }

  const activeOrders = ordersRes.data ?? [];
  const isNewUserEligible =
    isNewUserWithinWindow(params.userCreatedAt, now) &&
    activeOrders.length === 0;

  const usageByCode = new Map<string, number>();
  for (const ord of activeOrders) {
    if (!ord.promo_code) continue;
    usageByCode.set(ord.promo_code, (usageByCode.get(ord.promo_code) ?? 0) + 1);
  }

  return (promosRes.data ?? [])
    .filter((promo) => {
      if (promo.usage_limit !== null && promo.used_count >= promo.usage_limit) {
        return false;
      }
      if (promo.new_user_only && !isNewUserEligible) {
        return false;
      }
      const userUses = usageByCode.get(promo.code) ?? 0;
      if (userUses >= promo.per_user_limit) {
        return false;
      }
      return true;
    })
    .map((promo) => ({
      id: promo.id,
      code: promo.code,
      title: promo.title,
      description: promo.description,
      discountType: promo.discount_type,
      discountValue: promo.discount_value,
      maxDiscountAmount: promo.max_discount_amount,
      minPurchaseAmount: promo.min_purchase_amount,
      newUserOnly: promo.new_user_only,
      expiresAt: promo.expires_at,
    }));
}
