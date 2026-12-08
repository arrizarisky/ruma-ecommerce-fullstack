import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CheckoutView } from '@/components/checkout/CheckoutView';
import { parseBuyNowSearchParams } from '@/lib/buy-now';
import { getUserAddresses } from '@/lib/queries/account';
import {
  getDirectBuyNowPayload,
  getUserCartWithSummary,
} from '@/lib/queries/cart';
import { createClient } from '@/lib/supabase/server';
import { EMPTY_CART_SUMMARY } from '@/types/cart';

export const metadata: Metadata = {
  title: 'Checkout | Ruma.',
  description:
    'Pilih alamat pengiriman, hitung ongkir kargo, dan selesaikan pembayaran aman bersama RUMA.',
};

function normalizePromoQueryParam(
  raw: string | string[] | undefined
): string | null {
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (!val) return null;
  const trimmed = val.trim().toUpperCase();
  if (!trimmed || trimmed.length > 32) return null;
  return trimmed;
}

function buildCheckoutRedirectPath(resolved: {
  promo?: string | string[];
  mode?: string | string[];
  items?: string | string[];
}): string {
  const params = new URLSearchParams();
  const modeVal = Array.isArray(resolved.mode) ? resolved.mode[0] : resolved.mode;
  const itemsVal = Array.isArray(resolved.items)
    ? resolved.items[0]
    : resolved.items;
  const promoVal = normalizePromoQueryParam(resolved.promo);

  if (modeVal) params.set('mode', modeVal);
  if (itemsVal) params.set('items', itemsVal);
  if (promoVal) params.set('promo', promoVal);

  const qs = params.toString();
  return qs ? `/checkout?${qs}` : '/checkout';
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{
    promo?: string | string[];
    mode?: string | string[];
    items?: string | string[];
  }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const resolvedSearchParams = await searchParams;
  const initialPromoCode = normalizePromoQueryParam(resolvedSearchParams.promo);

  if (!user) {
    const nextUrl = buildCheckoutRedirectPath(resolvedSearchParams);
    redirect(`/login?next=${encodeURIComponent(nextUrl)}`);
  }

  const buyNowResult = parseBuyNowSearchParams(resolvedSearchParams);
  const checkoutMode = buyNowResult.isBuyNow ? 'buy_now' : 'cart';

  const [initialCart, initialAddresses] = await Promise.all([
    buyNowResult.isBuyNow
      ? buyNowResult.items
        ? getDirectBuyNowPayload(buyNowResult.items)
        : Promise.resolve({ items: [], summary: EMPTY_CART_SUMMARY })
      : getUserCartWithSummary(user.id),
    getUserAddresses(user.id),
  ]);

  return (
    <CheckoutView
      checkoutMode={checkoutMode}
      initialCart={initialCart}
      initialAddresses={initialAddresses}
      initialPromoCode={initialPromoCode}
    />
  );
}
