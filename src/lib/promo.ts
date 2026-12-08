import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { formatRupiah } from '@/lib/formatters';
import type { Database, PromoDiscountType } from '@/types/database';
import type { PromoValidateSuccessResponse } from '@/types/promo';

export const NEW_USER_MAX_AGE_DAYS = 30;
const NEW_USER_MAX_AGE_MS = NEW_USER_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
const PROMO_CODE_REGEX = /^[A-Z0-9_-]{1,32}$/;

export type PromoValidationResult =
  | ({ ok: true } & PromoValidateSuccessResponse)
  | { ok: false; error: string };

export interface PromoCalculationSpec {
  discount_type: PromoDiscountType;
  discount_value: number;
  max_discount_amount: number | null;
}

export function normalizePromoCode(rawCode: string): string {
  return rawCode.trim().toUpperCase();
}

export function isNewUserWithinWindow(
  userCreatedAt: string | null | undefined,
  now = new Date()
): boolean {
  if (!userCreatedAt) return false;
  const createdAtMs = new Date(userCreatedAt).getTime();
  if (!Number.isFinite(createdAtMs)) return false;
  const ageMs = now.getTime() - createdAtMs;
  return ageMs <= NEW_USER_MAX_AGE_MS;
}

/**
 * Authoritative discount calculation (product subtotal only, never shipping cost).
 */
export function calculatePromoDiscount(
  promo: PromoCalculationSpec,
  subtotal: number
): number {
  const safeSubtotal = Number.isFinite(subtotal)
    ? Math.max(0, Math.floor(subtotal))
    : 0;
  if (safeSubtotal <= 0 || promo.discount_value <= 0) {
    return 0;
  }

  let discount = 0;
  if (promo.discount_type === 'percentage') {
    const pct = Math.min(100, Math.max(1, Math.floor(promo.discount_value)));
    discount = Math.floor((safeSubtotal * pct) / 100);
    if (
      promo.max_discount_amount !== null &&
      promo.max_discount_amount > 0 &&
      discount > promo.max_discount_amount
    ) {
      discount = promo.max_discount_amount;
    }
  } else {
    discount = Math.min(Math.floor(promo.discount_value), safeSubtotal);
  }

  return Math.max(0, Math.min(discount, safeSubtotal));
}

export interface ValidatePromoParams {
  supabase: SupabaseClient<Database>;
  userId: string;
  userCreatedAt: string | null | undefined;
  code: string;
  subtotal: number;
  now?: Date;
}

export async function validatePromoCodeForUser({
  supabase,
  userId,
  userCreatedAt,
  code,
  subtotal,
  now = new Date(),
}: ValidatePromoParams): Promise<PromoValidationResult> {
  const normalizedCode = normalizePromoCode(code);
  if (!PROMO_CODE_REGEX.test(normalizedCode)) {
    return {
      ok: false,
      error: 'Masukkan kode promo yang valid tanpa spasi (contoh: RUMA25).',
    };
  }

  const safeSubtotal = Number.isFinite(subtotal)
    ? Math.max(0, Math.floor(subtotal))
    : 0;

  const { data: promo, error: promoError } = await supabase
    .from('promo_codes')
    .select(
      'id, code, title, discount_type, discount_value, max_discount_amount, min_purchase_amount, usage_limit, used_count, per_user_limit, new_user_only, starts_at, expires_at, is_active'
    )
    .eq('code', normalizedCode)
    .maybeSingle();

  if (promoError) {
    console.error('[promo] Failed loading promo code:', promoError.message);
    return {
      ok: false,
      error: 'Gagal memeriksa kode promo. Silakan coba lagi.',
    };
  }

  if (!promo || !promo.is_active) {
    return {
      ok: false,
      error: 'Kode promo tidak ditemukan atau sudah tidak berlaku.',
    };
  }

  if (new Date(promo.starts_at) > now) {
    return {
      ok: false,
      error: `Kode promo ${promo.code} belum memasuki periode berlaku.`,
    };
  }

  if (promo.expires_at && new Date(promo.expires_at) <= now) {
    return {
      ok: false,
      error: `Masa berlaku kode promo ${promo.code} telah berakhir.`,
    };
  }

  if (safeSubtotal < promo.min_purchase_amount) {
    return {
      ok: false,
      error: `Minimal belanja produk ${formatRupiah(promo.min_purchase_amount)} untuk menggunakan kode promo ${promo.code}.`,
    };
  }

  if (promo.usage_limit !== null && promo.used_count >= promo.usage_limit) {
    return {
      ok: false,
      error: `Kuota penggunaan kode promo ${promo.code} telah habis.`,
    };
  }

  const { data: userOrders, error: ordersError } = await supabase
    .from('orders')
    .select('id, promo_code')
    .eq('user_id', userId)
    .neq('status', 'cancelled')
    .neq('status', 'refunded');

  if (ordersError) {
    console.error(
      '[promo] Failed checking user order history:',
      ordersError.message
    );
    return {
      ok: false,
      error: 'Gagal memverifikasi kelayakan kode promo Anda.',
    };
  }

  const activeOrders = userOrders ?? [];

  if (promo.new_user_only) {
    if (!isNewUserWithinWindow(userCreatedAt, now)) {
      return {
        ok: false,
        error: `Kode promo ${promo.code} khusus untuk akun baru (maksimal ${NEW_USER_MAX_AGE_DAYS} hari sejak pendaftaran).`,
      };
    }

    if (activeOrders.length > 0) {
      return {
        ok: false,
        error: `Kode promo ${promo.code} hanya berlaku untuk pesanan pertama Anda.`,
      };
    }
  }

  const userPromoUseCount = activeOrders.filter(
    (order) => order.promo_code === promo.code
  ).length;

  if (userPromoUseCount >= promo.per_user_limit) {
    return {
      ok: false,
      error:
        promo.per_user_limit === 1
          ? `Anda sudah menggunakan kode promo ${promo.code} sebelumnya.`
          : `Anda telah mencapai batas pemakaian (${promo.per_user_limit}x) untuk kode promo ${promo.code}.`,
    };
  }

  const discountAmount = calculatePromoDiscount(
    {
      discount_type: promo.discount_type,
      discount_value: promo.discount_value,
      max_discount_amount: promo.max_discount_amount,
    },
    safeSubtotal
  );

  return {
    ok: true,
    valid: true,
    code: promo.code,
    title: promo.title,
    discountType: promo.discount_type,
    discountValue: promo.discount_value,
    discountAmount,
  };
}
