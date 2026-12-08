'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AlertInfoIcon, CheckIcon } from '@/components/ui/RumaIcons';
import { buildBuyNowUrl, type BuyNowItemInput } from '@/lib/buy-now';
import {
  EMPTY_CART_SUMMARY,
  type CartItemWithDetails,
  type CartPayload,
  type CartSummary,
} from '@/types/cart';
import { CartSummaryDrawer } from './CartSummaryDrawer';

export interface AddToCartInput {
  variantId: string;
  quantity?: number;
  includeAssembly?: boolean;
  productName?: string;
}

export interface AddToCartResult {
  ok: boolean;
  redirectedToLogin?: boolean;
}

interface CartContextValue {
  cartCount: number;
  cartItems: CartItemWithDetails[] | null;
  summary: CartSummary;
  isLoadingCart: boolean;
  isAuthenticated: boolean;
  mutatingVariantIds: string[];
  addItem: (input: AddToCartInput) => Promise<AddToCartResult>;
  addItemsBatch: (
    items: AddToCartInput[],
    options?: { label?: string; openDrawer?: boolean; redirectToCart?: boolean }
  ) => Promise<AddToCartResult>;
  buyNow: (input: AddToCartInput) => Promise<AddToCartResult>;
  buyNowBatch: (items: BuyNowItemInput[]) => Promise<AddToCartResult>;
  updateItem: (
    variantId: string,
    patch: { quantity?: number; includeAssembly?: boolean }
  ) => Promise<boolean>;
  removeItem: (variantId: string) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  hydrateCart: (payload: CartPayload) => void;
  refreshCart: () => Promise<void>;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

interface CartProviderProps {
  initialCartCount: number;
  isAuthenticated: boolean;
  children: ReactNode;
}

export function CartProvider({
  initialCartCount,
  isAuthenticated,
  children,
}: CartProviderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [cartCountOverride, setCartCountOverride] = useState<number | null>(
    null
  );
  const [cartItems, setCartItems] = useState<CartItemWithDetails[] | null>(
    null
  );
  const [summary, setSummary] = useState<CartSummary>({
    ...EMPTY_CART_SUMMARY,
    itemCount: initialCartCount,
  });
  const [isLoadingCart, setIsLoadingCart] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [mutatingVariantIds, setMutatingVariantIds] = useState<string[]>([]);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  const syncKey = `${isAuthenticated}:${initialCartCount}`;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  if (prevSyncKey !== syncKey) {
    setPrevSyncKey(syncKey);
    setCartCountOverride(null);
    if (!isAuthenticated) {
      setCartItems(null);
      setSummary(EMPTY_CART_SUMMARY);
      setIsDrawerOpen(false);
    } else {
      setSummary((prev) => ({
        ...prev,
        itemCount: initialCartCount,
      }));
    }
  }

  const showToast = useCallback(
    (message: string, variant: 'success' | 'error' = 'success') => {
      setToast({ message, variant });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3000);
    },
    []
  );

  const redirectToLogin = useCallback(() => {
    const qs =
      typeof window !== 'undefined' ? window.location.search : '';
    const nextPath = qs ? `${pathname}${qs}` : pathname || '/';
    showToast('Masuk ke akun RUMA untuk menyimpan keranjang belanja.');
    router.push(`/login?next=${encodeURIComponent(nextPath)}`);
  }, [pathname, router, showToast]);

  const applyServerCart = useCallback(
    (items?: CartItemWithDetails[], nextSummary?: CartSummary) => {
      if (Array.isArray(items)) {
        setCartItems(items);
      }
      if (nextSummary) {
        setSummary(nextSummary);
        setCartCountOverride(nextSummary.itemCount);
      } else if (Array.isArray(items)) {
        const count = items.reduce((sum, item) => sum + item.quantity, 0);
        setCartCountOverride(count);
      }
    },
    []
  );

  const markMutating = useCallback((variantIds: string[], active: boolean) => {
    setMutatingVariantIds((prev) => {
      if (active) {
        const merged = new Set([...prev, ...variantIds]);
        return Array.from(merged);
      }
      const removeSet = new Set(variantIds);
      return prev.filter((id) => !removeSet.has(id));
    });
  }, []);

  const hydrateCart = useCallback(
    (payload: CartPayload) => {
      applyServerCart(payload.items, payload.summary);
    },
    [applyServerCart]
  );

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      setSummary(EMPTY_CART_SUMMARY);
      setCartCountOverride(0);
      return;
    }

    setIsLoadingCart(true);
    try {
      const res = await fetch('/api/cart', { method: 'GET' });
      if (!res.ok) {
        if (res.status === 401) {
          setCartItems([]);
          setSummary(EMPTY_CART_SUMMARY);
          setCartCountOverride(0);
        }
        return;
      }

      const json = (await res.json()) as {
        data?: CartItemWithDetails[];
        summary?: CartSummary;
      };
      applyServerCart(json.data, json.summary);
    } catch {
      showToast('Gagal memuat keranjang belanja terbaru.', 'error');
    } finally {
      setIsLoadingCart(false);
    }
  }, [applyServerCart, isAuthenticated, showToast]);

  const addItem = useCallback(
    async ({
      variantId,
      quantity = 1,
      includeAssembly = false,
      productName,
    }: AddToCartInput): Promise<AddToCartResult> => {
      if (!isAuthenticated) {
        redirectToLogin();
        return { ok: false, redirectedToLogin: true };
      }

      markMutating([variantId], true);
      try {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            variant_id: variantId,
            quantity,
            include_assembly: includeAssembly,
          }),
        });

        const json = (await res.json()) as {
          error?: string;
          data?: CartItemWithDetails[];
          summary?: CartSummary;
        };

        if (res.status === 401) {
          redirectToLogin();
          return { ok: false, redirectedToLogin: true };
        }

        if (!res.ok) {
          showToast(
            json.error ?? 'Gagal menambahkan produk ke keranjang.',
            'error'
          );
          return { ok: false };
        }

        applyServerCart(json.data, json.summary);
        showToast(
          productName
            ? `"${productName}" ditambahkan ke keranjang.`
            : 'Produk ditambahkan ke keranjang.'
        );
        return { ok: true };
      } catch {
        showToast('Koneksi terganggu saat menambahkan ke keranjang.', 'error');
        return { ok: false };
      } finally {
        markMutating([variantId], false);
      }
    },
    [applyServerCart, isAuthenticated, markMutating, redirectToLogin, showToast]
  );

  const addItemsBatch = useCallback(
    async (
      items: AddToCartInput[],
      options?: { label?: string; openDrawer?: boolean; redirectToCart?: boolean }
    ): Promise<AddToCartResult> => {
      if (!isAuthenticated) {
        redirectToLogin();
        return { ok: false, redirectedToLogin: true };
      }

      if (items.length === 0) {
        showToast('Tidak ada produk tersedia untuk ditambahkan.', 'error');
        return { ok: false };
      }

      const variantIds = items.map((item) => item.variantId);
      markMutating(variantIds, true);
      try {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: items.map((item) => ({
              variant_id: item.variantId,
              quantity: item.quantity ?? 1,
              include_assembly: item.includeAssembly ?? false,
            })),
          }),
        });

        const json = (await res.json()) as {
          error?: string;
          data?: CartItemWithDetails[];
          summary?: CartSummary;
        };

        if (res.status === 401) {
          redirectToLogin();
          return { ok: false, redirectedToLogin: true };
        }

        if (!res.ok) {
          showToast(
            json.error ?? 'Gagal menambahkan paket ke keranjang.',
            'error'
          );
          return { ok: false };
        }

        applyServerCart(json.data, json.summary);
        showToast(
          options?.label
            ? `${options.label} berhasil ditambahkan ke keranjang.`
            : `${items.length} produk berhasil ditambahkan ke keranjang.`
        );
        if (options?.redirectToCart) {
          router.push('/cart');
        } else if (options?.openDrawer) {
          setIsDrawerOpen(true);
        }
        return { ok: true };
      } catch {
        showToast('Koneksi terganggu saat menyimpan paket.', 'error');
        return { ok: false };
      } finally {
        markMutating(variantIds, false);
      }
    },
    [
      applyServerCart,
      isAuthenticated,
      markMutating,
      redirectToLogin,
      router,
      showToast,
    ]
  );

  const buyNowBatch = useCallback(
    async (items: BuyNowItemInput[]): Promise<AddToCartResult> => {
      if (items.length === 0) {
        showToast('Tidak ada produk tersedia untuk dibeli.', 'error');
        return { ok: false };
      }

      const targetUrl = buildBuyNowUrl(items);
      if (!isAuthenticated) {
        showToast('Masuk ke akun RUMA untuk melanjutkan pembelian.');
        router.push(`/login?next=${encodeURIComponent(targetUrl)}`);
        return { ok: false, redirectedToLogin: true };
      }

      router.push(targetUrl);
      return { ok: true };
    },
    [isAuthenticated, router, showToast]
  );

  const buyNow = useCallback(
    async (input: AddToCartInput): Promise<AddToCartResult> => {
      return buyNowBatch([
        {
          variantId: input.variantId,
          quantity: input.quantity ?? 1,
          includeAssembly: input.includeAssembly ?? false,
        },
      ]);
    },
    [buyNowBatch]
  );

  const updateItem = useCallback(
    async (
      variantId: string,
      patch: { quantity?: number; includeAssembly?: boolean }
    ): Promise<boolean> => {
      if (!isAuthenticated) {
        redirectToLogin();
        return false;
      }

      markMutating([variantId], true);
      try {
        const payload: {
          variant_id: string;
          quantity?: number;
          include_assembly?: boolean;
        } = { variant_id: variantId };

        if (patch.quantity !== undefined) {
          payload.quantity = patch.quantity;
        }
        if (patch.includeAssembly !== undefined) {
          payload.include_assembly = patch.includeAssembly;
        }

        const res = await fetch('/api/cart', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const json = (await res.json()) as {
          error?: string;
          data?: CartItemWithDetails[];
          summary?: CartSummary;
        };

        if (res.status === 401) {
          redirectToLogin();
          return false;
        }

        if (!res.ok) {
          showToast(json.error ?? 'Gagal memperbarui item keranjang.', 'error');
          return false;
        }

        applyServerCart(json.data, json.summary);
        return true;
      } catch {
        showToast('Gagal memperbarui keranjang.', 'error');
        return false;
      } finally {
        markMutating([variantId], false);
      }
    },
    [applyServerCart, isAuthenticated, markMutating, redirectToLogin, showToast]
  );

  const removeItem = useCallback(
    async (variantId: string): Promise<boolean> => {
      if (!isAuthenticated) {
        redirectToLogin();
        return false;
      }

      markMutating([variantId], true);
      try {
        const res = await fetch(
          `/api/cart?variantId=${encodeURIComponent(variantId)}`,
          { method: 'DELETE' }
        );

        const json = (await res.json()) as {
          error?: string;
          data?: CartItemWithDetails[];
          summary?: CartSummary;
        };

        if (res.status === 401) {
          redirectToLogin();
          return false;
        }

        if (!res.ok) {
          showToast(json.error ?? 'Gagal menghapus item keranjang.', 'error');
          return false;
        }

        applyServerCart(json.data, json.summary);
        showToast('Produk dihapus dari keranjang.');
        return true;
      } catch {
        showToast('Gagal menghapus item dari keranjang.', 'error');
        return false;
      } finally {
        markMutating([variantId], false);
      }
    },
    [applyServerCart, isAuthenticated, markMutating, redirectToLogin, showToast]
  );

  const clearCart = useCallback(async (): Promise<boolean> => {
    if (!isAuthenticated) {
      redirectToLogin();
      return false;
    }

    setIsLoadingCart(true);
    try {
      const res = await fetch('/api/cart', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clearAll: true }),
      });

      const json = (await res.json()) as {
        error?: string;
        data?: CartItemWithDetails[];
        summary?: CartSummary;
      };

      if (!res.ok) {
        showToast(json.error ?? 'Gagal mengosongkan keranjang.', 'error');
        return false;
      }

      applyServerCart(json.data, json.summary);
      showToast('Keranjang belanja telah dikosongkan.');
      return true;
    } catch {
      showToast('Gagal mengosongkan keranjang.', 'error');
      return false;
    } finally {
      setIsLoadingCart(false);
    }
  }, [applyServerCart, isAuthenticated, redirectToLogin, showToast]);

  const openCartDrawer = useCallback(() => {
    setIsDrawerOpen(true);
    if (isAuthenticated && cartItems === null) {
      void refreshCart();
    }
  }, [cartItems, isAuthenticated, refreshCart]);

  const closeCartDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const cartCount = cartCountOverride ?? initialCartCount;

  const value = useMemo<CartContextValue>(
    () => ({
      cartCount,
      cartItems,
      summary,
      isLoadingCart,
      isAuthenticated,
      mutatingVariantIds,
      addItem,
      addItemsBatch,
      buyNow,
      buyNowBatch,
      updateItem,
      removeItem,
      clearCart,
      hydrateCart,
      refreshCart,
      openCartDrawer,
      closeCartDrawer,
    }),
    [
      cartCount,
      cartItems,
      summary,
      isLoadingCart,
      isAuthenticated,
      mutatingVariantIds,
      addItem,
      addItemsBatch,
      buyNow,
      buyNowBatch,
      updateItem,
      removeItem,
      clearCart,
      hydrateCart,
      refreshCart,
      openCartDrawer,
      closeCartDrawer,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}

      {toast && (
        <div
          role="status"
          className={`fixed top-20 right-4 sm:right-8 z-60 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs sm:text-sm font-semibold max-w-sm animate-in fade-in slide-in-from-top-3 duration-200 ${
            toast.variant === 'error'
              ? 'bg-[#DC2626] text-white border-red-400/30'
              : 'bg-[#1A241E] text-white border-white/10'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
              toast.variant === 'error'
                ? 'bg-white/20 text-white'
                : 'bg-[#97A87A] text-[#1A241E]'
            }`}
          >
            {toast.variant === 'error' ? (
              <AlertInfoIcon className="w-3.5 h-3.5" />
            ) : (
              <CheckIcon className="w-3 h-3" />
            )}
          </div>
          <span>{toast.message}</span>
          {toast.variant === 'success' &&
            isAuthenticated &&
            pathname !== '/cart' && (
              <Link
                href="/cart"
                onClick={() => setToast(null)}
                className="ml-1 underline text-[#DB9558] hover:text-white whitespace-nowrap shrink-0"
              >
                Buka Keranjang
              </Link>
            )}
        </div>
      )}

      <CartSummaryDrawer
        isOpen={isDrawerOpen}
        onClose={closeCartDrawer}
        isAuthenticated={isAuthenticated}
        isLoading={isLoadingCart}
        items={cartItems ?? []}
        summary={summary}
        mutatingVariantIds={mutatingVariantIds}
        onUpdateQuantity={(variantId, qty) =>
          void updateItem(variantId, { quantity: qty })
        }
        onRemoveItem={(variantId) => void removeItem(variantId)}
      />
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
