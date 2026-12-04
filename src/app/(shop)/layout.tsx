import type { ReactNode } from 'react';
import { WishlistProvider } from '@/components/account/WishlistContext';
import { CompareProvider } from '@/components/catalog/CompareContext';
import { CartProvider } from '@/components/checkout/CartContext';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import type { NavbarUserSummary } from '@/components/layout/navbar/nav-data';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

async function loadNavbarSession(): Promise<{
  user: NavbarUserSummary | null;
  cartCount: number;
  wishlistIds: string[];
}> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { user: null, cartCount: 0, wishlistIds: [] };
    }

    const [profileRes, cartRes, wishlistRes] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, role, avatar_url')
        .eq('id', user.id)
        .maybeSingle(),
      supabase.from('cart_items').select('quantity').eq('user_id', user.id),
      supabase
        .from('wishlists')
        .select('product_id')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ]);

    const fullName =
      profileRes.data?.full_name?.trim() ||
      (user.email ? user.email.split('@')[0] : 'Anggota');
    const firstName = fullName.split(/\s+/)[0] || fullName;

    const cartCount = (cartRes.data ?? []).reduce(
      (sum, item) => sum + (item.quantity ?? 0),
      0
    );
    const wishlistIds = (wishlistRes.data ?? []).map((row) => row.product_id);

    return {
      user: {
        id: user.id,
        email: user.email ?? '',
        fullName,
        firstName,
        role: profileRes.data?.role ?? 'customer',
        avatarUrl: profileRes.data?.avatar_url ?? null,
      },
      cartCount,
      wishlistIds,
    };
  } catch (err) {
    console.error('[shop/layout] Failed to load SSR session:', err);
    return { user: null, cartCount: 0, wishlistIds: [] };
  }
}

export default async function ShopLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { user, cartCount, wishlistIds } = await loadNavbarSession();

  return (
    <CartProvider
      initialCartCount={cartCount}
      isAuthenticated={Boolean(user)}
    >
      <WishlistProvider
        initialWishlistIds={wishlistIds}
        isAuthenticated={Boolean(user)}
      >
        <div className="min-h-screen flex flex-col bg-white text-[#222222] pb-16 md:pb-0">
          <Navbar
            initialUser={user}
            initialCartCount={cartCount}
            initialWishlistCount={wishlistIds.length}
          />
          <CompareProvider>
            <main className="flex-1">{children}</main>
          </CompareProvider>
          <Footer />
          <BottomNav />
        </div>
      </WishlistProvider>
    </CartProvider>
  );
}
