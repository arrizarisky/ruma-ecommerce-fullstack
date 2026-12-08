import type { Metadata } from 'next';
import { CartView } from '@/components/checkout/CartView';
import { getUserCartWithSummary } from '@/lib/queries/cart';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Keranjang Belanja | Ruma.',
  description:
    'Atur jumlah furnitur, jasa perakitan teknisi, dan cek estimasi berat kargo volumetrik sebelum menuju checkout Midtrans.',
};

export default async function CartPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const initialCart = user ? await getUserCartWithSummary(user.id) : null;

  return (
    <CartView
      initialCart={initialCart}
      isAuthenticated={Boolean(user)}
    />
  );
}
