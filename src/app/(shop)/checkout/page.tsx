import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CheckoutView } from '@/components/checkout/CheckoutView';
import { getUserAddresses } from '@/lib/queries/account';
import { getUserCartWithSummary } from '@/lib/queries/cart';
import { getAvailablePromosForUser } from '@/lib/queries/promo';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Checkout | Ruma.',
  description:
    'Pilih alamat pengiriman, hitung ongkir kargo, dan selesaikan pembayaran aman bersama RUMA.',
};

function normalizePromoQueryParam(raw: string | string[] | undefined): string | null {
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (!val) return null;
  const trimmed = val.trim().toUpperCase();
  if (!trimmed || trimmed.length > 32) return null;
  return trimmed;
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ promo?: string | string[] }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const resolvedSearchParams = await searchParams;
  const initialPromoCode = normalizePromoQueryParam(resolvedSearchParams.promo);

  if (!user) {
    const nextUrl = initialPromoCode
      ? `/checkout?promo=${encodeURIComponent(initialPromoCode)}`
      : '/checkout';
    redirect(`/login?next=${encodeURIComponent(nextUrl)}`);
  }

  const [initialCart, initialAddresses, availablePromos] = await Promise.all([
    getUserCartWithSummary(user.id),
    getUserAddresses(user.id),
    getAvailablePromosForUser(supabase, {
      userId: user.id,
      userCreatedAt: user.created_at,
    }),
  ]);

  return (
    <CheckoutView
      initialCart={initialCart}
      initialAddresses={initialAddresses}
      initialPromoCode={initialPromoCode}
      availablePromos={availablePromos}
    />
  );
}
