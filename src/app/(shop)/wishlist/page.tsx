import type { Metadata } from 'next';
import { WishlistView } from '@/components/account/WishlistView';
import { getUserWishlistItems } from '@/lib/queries/wishlist';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
  title: 'Wishlist Favorit Saya | Ruma.',
  description:
    'Lihat dan kelola daftar furnitur hemat ruang favorit Anda yang tersinkronisasi dengan akun RUMA.',
};

export default async function WishlistPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const initialItems = user ? await getUserWishlistItems() : [];

  return (
    <WishlistView
      initialItems={initialItems}
      isAuthenticated={Boolean(user)}
    />
  );
}
