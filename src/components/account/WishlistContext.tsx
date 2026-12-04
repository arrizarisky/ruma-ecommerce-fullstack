'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Check, AlertCircle } from 'lucide-react';
import type { CatalogProduct, WishlistItemWithProduct } from '@/types/catalog';
import { WishlistModal } from './WishlistModal';

interface WishlistContextValue {
  wishlistIds: string[];
  wishlistCount: number;
  wishlistItems: WishlistItemWithProduct[] | null;
  isLoadingItems: boolean;
  isAuthenticated: boolean;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: CatalogProduct) => Promise<void>;
  removeWishlist: (productId: string) => Promise<void>;
  clearWishlist: () => Promise<void>;
  hydrateItems: (items: WishlistItemWithProduct[]) => void;
  refreshWishlist: () => Promise<void>;
  openWishlistModal: () => void;
  closeWishlistModal: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

interface WishlistProviderProps {
  initialWishlistIds: string[];
  isAuthenticated: boolean;
  children: ReactNode;
}

export function WishlistProvider({
  initialWishlistIds,
  isAuthenticated,
  children,
}: WishlistProviderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [wishlistIds, setWishlistIds] = useState<string[]>(initialWishlistIds);
  const [wishlistItems, setWishlistItems] = useState<
    WishlistItemWithProduct[] | null
  >(null);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  const syncKey = `${isAuthenticated}:${initialWishlistIds.join(',')}`;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  if (prevSyncKey !== syncKey) {
    setPrevSyncKey(syncKey);
    setWishlistIds(initialWishlistIds);
    if (!isAuthenticated) {
      setWishlistItems(null);
    }
  }

  const showToast = useCallback(
    (message: string, variant: 'success' | 'error' = 'success') => {
      setToast({ message, variant });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 2800);
    },
    []
  );

  const redirectToLogin = useCallback(() => {
    const qs =
      typeof window !== 'undefined' ? window.location.search : '';
    const nextPath = qs ? `${pathname}${qs}` : pathname || '/';
    showToast('Masuk ke akun RUMA untuk menyimpan wishlist Anda.');
    router.push(`/login?next=${encodeURIComponent(nextPath)}`);
  }, [pathname, router, showToast]);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistIds([]);
      setWishlistItems([]);
      return;
    }

    setIsLoadingItems(true);
    try {
      const res = await fetch('/api/wishlist', { method: 'GET' });
      if (!res.ok) {
        if (res.status === 401) {
          setWishlistIds([]);
          setWishlistItems([]);
        }
        return;
      }
      const json = (await res.json()) as {
        data?: WishlistItemWithProduct[];
        ids?: string[];
      };
      if (Array.isArray(json.data)) {
        setWishlistItems(json.data);
      }
      if (Array.isArray(json.ids)) {
        setWishlistIds(json.ids);
      }
    } catch {
      showToast('Gagal memuat daftar wishlist terbaru.', 'error');
    } finally {
      setIsLoadingItems(false);
    }
  }, [isAuthenticated, showToast]);

  const hydrateItems = useCallback((items: WishlistItemWithProduct[]) => {
    setWishlistItems(items);
    setWishlistIds(items.map((item) => item.productId));
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    async (product: CatalogProduct) => {
      if (!isAuthenticated) {
        redirectToLogin();
        return;
      }

      const currentlyWishlisted = wishlistIds.includes(product.id);
      const prevIds = wishlistIds;
      const prevItems = wishlistItems;

      if (currentlyWishlisted) {
        setWishlistIds((curr) => curr.filter((id) => id !== product.id));
        setWishlistItems((curr) =>
          curr ? curr.filter((item) => item.productId !== product.id) : curr
        );

        try {
          const res = await fetch('/api/wishlist', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: product.id }),
          });
          if (!res.ok) {
            if (res.status === 401) {
              redirectToLogin();
              return;
            }
            throw new Error('Failed to remove wishlist');
          }
          showToast(`"${product.name}" dihapus dari Wishlist.`);
        } catch {
          setWishlistIds(prevIds);
          setWishlistItems(prevItems);
          showToast('Gagal menghapus produk dari Wishlist.', 'error');
        }
        return;
      }

      setWishlistIds((curr) => [product.id, ...curr]);
      setWishlistItems((curr) =>
        curr
          ? [
              {
                productId: product.id,
                createdAt: new Date().toISOString(),
                product,
              },
              ...curr.filter((item) => item.productId !== product.id),
            ]
          : curr
      );

      try {
        const res = await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId: product.id }),
        });
        if (!res.ok) {
          if (res.status === 401) {
            redirectToLogin();
            return;
          }
          throw new Error('Failed to save wishlist');
        }
        showToast(`"${product.name}" disimpan ke Wishlist.`);
      } catch {
        setWishlistIds(prevIds);
        setWishlistItems(prevItems);
        showToast('Gagal menyimpan produk ke Wishlist.', 'error');
      }
    },
    [isAuthenticated, redirectToLogin, showToast, wishlistIds, wishlistItems]
  );

  const removeWishlist = useCallback(
    async (productId: string) => {
      if (!isAuthenticated) {
        redirectToLogin();
        return;
      }

      const prevIds = wishlistIds;
      const prevItems = wishlistItems;

      setWishlistIds((curr) => curr.filter((id) => id !== productId));
      setWishlistItems((curr) =>
        curr ? curr.filter((item) => item.productId !== productId) : curr
      );

      try {
        const res = await fetch(
          `/api/wishlist?productId=${encodeURIComponent(productId)}`,
          { method: 'DELETE' }
        );
        if (!res.ok) {
          throw new Error('Failed to remove wishlist item');
        }
        showToast('Produk dihapus dari Wishlist.');
      } catch {
        setWishlistIds(prevIds);
        setWishlistItems(prevItems);
        showToast('Gagal menghapus item Wishlist.', 'error');
      }
    },
    [isAuthenticated, redirectToLogin, showToast, wishlistIds, wishlistItems]
  );

  const clearWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    const prevIds = wishlistIds;
    const prevItems = wishlistItems;

    setWishlistIds([]);
    setWishlistItems([]);

    try {
      const res = await fetch('/api/wishlist', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clearAll: true }),
      });
      if (!res.ok) {
        throw new Error('Failed to clear wishlist');
      }
      showToast('Seluruh Wishlist telah dikosongkan.');
    } catch {
      setWishlistIds(prevIds);
      setWishlistItems(prevItems);
      showToast('Gagal mengosongkan Wishlist.', 'error');
    }
  }, [isAuthenticated, redirectToLogin, showToast, wishlistIds, wishlistItems]);

  const openWishlistModal = useCallback(() => {
    setIsModalOpen(true);
    if (isAuthenticated && wishlistItems === null) {
      void refreshWishlist();
    }
  }, [isAuthenticated, refreshWishlist, wishlistItems]);

  const closeWishlistModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const value = useMemo<WishlistContextValue>(
    () => ({
      wishlistIds,
      wishlistCount: wishlistIds.length,
      wishlistItems,
      isLoadingItems,
      isAuthenticated,
      isWishlisted,
      toggleWishlist,
      removeWishlist,
      clearWishlist,
      hydrateItems,
      refreshWishlist,
      openWishlistModal,
      closeWishlistModal,
    }),
    [
      wishlistIds,
      wishlistItems,
      isLoadingItems,
      isAuthenticated,
      isWishlisted,
      toggleWishlist,
      removeWishlist,
      clearWishlist,
      hydrateItems,
      refreshWishlist,
      openWishlistModal,
      closeWishlistModal,
    ]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}

      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-4 sm:right-8 z-60 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs sm:text-sm font-semibold max-w-sm animate-in fade-in slide-in-from-top-3 duration-200 ${
            toast.variant === 'error'
              ? 'bg-[#DC2626] text-white border-red-400/30'
              : 'bg-[#18181B] text-white border-white/10'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
              toast.variant === 'error'
                ? 'bg-white/20 text-white'
                : 'bg-[#1E3A2B] text-white'
            }`}
          >
            {toast.variant === 'error' ? (
              <AlertCircle className="w-3.5 h-3.5" />
            ) : (
              <Check className="w-3 h-3 stroke-3" />
            )}
          </div>
          <span>{toast.message}</span>
        </div>
      )}

      <WishlistModal
        isOpen={isModalOpen}
        onClose={closeWishlistModal}
        isAuthenticated={isAuthenticated}
        isLoading={isLoadingItems}
        items={wishlistItems ?? []}
        onRemoveWishlist={(productId) => void removeWishlist(productId)}
        onPhaseNotice={(msg) => showToast(msg)}
      />
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return ctx;
}
