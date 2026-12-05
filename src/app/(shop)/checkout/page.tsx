import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CheckoutView } from '@/components/checkout/CheckoutView';
import { getUserAddresses } from '@/lib/queries/account';
import { getUserCartWithSummary } from '@/lib/queries/cart';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Checkout | Ruma.',
  description:
    'Pilih alamat pengiriman terenkripsi, hitung ongkir kargo volumetrik, dan selesaikan pembayaran aman via Midtrans Snap.',
};

export default async function CheckoutPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/checkout');
  }

  const [initialCart, initialAddresses] = await Promise.all([
    getUserCartWithSummary(user.id),
    getUserAddresses(user.id),
  ]);

  return (
    <CheckoutView
      initialCart={initialCart}
      initialAddresses={initialAddresses}
    />
  );
}
