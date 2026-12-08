'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertInfoIcon,
  ArrowLeftIcon,
  CartBagIcon,
  CheckCircleIcon,
} from '@/components/ui/RumaIcons';
import { computeCartSummary } from '@/lib/cart-summary';
import { formatRupiah } from '@/lib/formatters';
import type { UserAddressDTO } from '@/types/account';
import {
  EMPTY_CART_SUMMARY,
  type CartItemWithDetails,
  type CartPayload,
} from '@/types/cart';
import type { CheckoutSuccessResponse } from '@/types/checkout';
import type {
  ShippingCalculationResult,
  ShippingQuoteOption,
} from '@/types/shipping';
import { useCart } from './CartContext';
import { CheckoutAddressSection } from './CheckoutAddressSection';
import { CheckoutCourierSection } from './CheckoutCourierSection';
import { CheckoutHeader } from './CheckoutHeader';
import { CheckoutItemsReview } from './CheckoutItemsReview';
import { CheckoutOrderSummary } from './CheckoutOrderSummary';
import { MidtransSnapScript } from './MidtransSnapScript';
import { SandboxTestingCard } from './SandboxTestingCard';
import { usePromoCode } from './usePromoCode';

interface CheckoutViewProps {
  checkoutMode?: 'cart' | 'buy_now';
  initialCart: CartPayload;
  initialAddresses: UserAddressDTO[];
  initialPromoCode?: string | null;
}

export function CheckoutView({
  checkoutMode = 'cart',
  initialCart,
  initialAddresses,
  initialPromoCode = null,
}: CheckoutViewProps) {
  const router = useRouter();
  const isBuyNow = checkoutMode === 'buy_now';
  const {
    cartItems,
    summary,
    mutatingVariantIds,
    hydrateCart,
    updateItem,
    refreshCart,
  } = useCart();

  const [buyNowItems, setBuyNowItems] = useState<CartItemWithDetails[]>(
    initialCart.items
  );
  const [prevInitialCart, setPrevInitialCart] = useState(initialCart);
  if (prevInitialCart !== initialCart) {
    setPrevInitialCart(initialCart);
    if (isBuyNow) {
      setBuyNowItems(initialCart.items);
    }
  }

  useEffect(() => {
    if (!isBuyNow) {
      hydrateCart(initialCart);
    }
  }, [hydrateCart, initialCart, isBuyNow]);

  const buyNowSummary = useMemo(
    () => computeCartSummary(buyNowItems),
    [buyNowItems]
  );

  const items = isBuyNow ? buyNowItems : (cartItems ?? initialCart.items);
  const activeSummary = isBuyNow
    ? buyNowSummary
    : cartItems !== null
      ? summary
      : (initialCart.summary ?? EMPTY_CART_SUMMARY);

  const [addresses, setAddresses] =
    useState<UserAddressDTO[]>(initialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    () =>
      initialAddresses.find((a) => a.isDefault)?.id ??
      initialAddresses[0]?.id ??
      null
  );

  const [shippingState, setShippingState] = useState<{
    key: string | null;
    result: ShippingCalculationResult | null;
    error: string | null;
  }>({ key: null, result: null, error: null });
  const [shippingRetryNonce, setShippingRetryNonce] = useState(0);
  const [selectedCourierCode, setSelectedCourierCode] = useState<string | null>(
    null
  );

  const [snapReady, setSnapReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [snapClosedNotice, setSnapClosedNotice] = useState(false);
  const [pendingSession, setPendingSession] =
    useState<CheckoutSuccessResponse | null>(null);

  const {
    appliedPromo,
    isValidating: isValidatingPromo,
    promoError,
    applyCode: applyPromoCode,
    removePromo,
  } = usePromoCode({
    subtotal: activeSummary.subtotal,
    initialCode: initialPromoCode,
    disabled: Boolean(pendingSession) || items.length === 0,
  });

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) ?? null,
    [addresses, selectedAddressId]
  );

  const shippingRequestItems = useMemo(
    () =>
      items.map((item) => ({
        variant_id: item.variantId,
        quantity: item.quantity,
      })),
    [items]
  );

  const shippingItemsFingerprint = useMemo(
    () =>
      shippingRequestItems
        .map((item) => `${item.variant_id}:${item.quantity}`)
        .sort()
        .join('|'),
    [shippingRequestItems]
  );

  const shippingQueryKey =
    !pendingSession && selectedAddress && shippingRequestItems.length > 0
      ? `${selectedAddress.cityId}:${shippingItemsFingerprint}:${shippingRetryNonce}`
      : null;

  const shippingLoading = Boolean(
    shippingQueryKey && shippingState.key !== shippingQueryKey
  );
  const shippingResult =
    shippingQueryKey && shippingState.key === shippingQueryKey
      ? shippingState.result
      : null;
  const shippingError =
    shippingQueryKey && shippingState.key === shippingQueryKey
      ? shippingState.error
      : null;

  useEffect(() => {
    if (!shippingQueryKey || !selectedAddress || shippingRequestItems.length === 0) {
      return;
    }

    const destinationCityId = selectedAddress.cityId;
    const controller = new AbortController();

    const requestShipping = async () => {
      try {
        const res = await fetch('/api/shipping/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            destination_city_id: destinationCityId,
            items: shippingRequestItems,
          }),
        });

        const json = (await res.json()) as {
          error?: string;
          data?: ShippingCalculationResult;
        };

        if (controller.signal.aborted) return;

        if (!res.ok || !json.data) {
          setShippingState({
            key: shippingQueryKey,
            result: null,
            error: json.error ?? 'Gagal menghitung estimasi ongkir kargo.',
          });
          return;
        }

        const calcData = json.data;
        setShippingState({
          key: shippingQueryKey,
          result: calcData,
          error: null,
        });
        setSelectedCourierCode((prevCode) => {
          if (
            prevCode &&
            calcData.options.some((opt) => opt.code === prevCode)
          ) {
            return prevCode;
          }
          const preferred =
            calcData.options.find((opt) => opt.code === 'jne_trucking') ??
            calcData.options[0] ??
            null;
          return preferred?.code ?? null;
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setShippingState({
          key: shippingQueryKey,
          result: null,
          error: 'Koneksi terganggu saat menghitung ongkir kargo.',
        });
      }
    };

    void requestShipping();

    return () => {
      controller.abort();
    };
  }, [selectedAddress, shippingQueryKey, shippingRequestItems]);

  const selectedCourier = useMemo<ShippingQuoteOption | null>(() => {
    if (!shippingResult || !selectedCourierCode) return null;
    return (
      shippingResult.options.find(
        (opt) => opt.code === selectedCourierCode
      ) ?? null
    );
  }, [selectedCourierCode, shippingResult]);

  const hasStockIssue = useMemo(
    () => items.some((item) => item.stock <= 0 || item.quantity > item.stock),
    [items]
  );

  const handleAddressCreated = useCallback((newAddress: UserAddressDTO) => {
    setAddresses((prev) => {
      const normalized = newAddress.isDefault
        ? prev.map((item) => ({ ...item, isDefault: false }))
        : prev;
      return [newAddress, ...normalized];
    });
    setSelectedAddressId(newAddress.id);
    setSubmitError(null);
  }, []);

  const handleToggleAssembly = useCallback(
    (variantId: string, includeAssembly: boolean) => {
      if (isBuyNow) {
        setBuyNowItems((prev) =>
          prev.map((item) => {
            if (item.variantId !== variantId) return item;
            const effectiveAssembly =
              Boolean(includeAssembly) && Boolean(item.assemblyAvailable);
            return {
              ...item,
              includeAssembly: effectiveAssembly,
              lineAssemblyFee: effectiveAssembly
                ? item.assemblyFee * item.quantity
                : 0,
            };
          })
        );
        return;
      }
      void updateItem(variantId, { includeAssembly });
    },
    [isBuyNow, updateItem]
  );

  const handleChangeBuyNowQuantity = useCallback(
    (variantId: string, nextQuantity: number) => {
      setBuyNowItems((prev) =>
        prev.map((item) => {
          if (item.variantId !== variantId) return item;
          const clampedQty = Math.min(
            20,
            Math.max(1, Math.min(Math.max(1, item.stock), nextQuantity))
          );
          const effectiveAssembly =
            Boolean(item.includeAssembly) && Boolean(item.assemblyAvailable);
          return {
            ...item,
            quantity: clampedQty,
            lineChargeableWeightKg: item.unitChargeableWeightKg * clampedQty,
            lineSubtotal: item.price * clampedQty,
            lineAssemblyFee: effectiveAssembly
              ? item.assemblyFee * clampedQty
              : 0,
          };
        })
      );
    },
    []
  );

  const openSnapPayment = useCallback(
    (session: CheckoutSuccessResponse) => {
      setSnapClosedNotice(false);
      setSubmitError(null);

      if (typeof window !== 'undefined' && window.snap) {
        window.snap.pay(session.snap_token, {
          onSuccess: () => {
            router.push(
              `/account?tab=orders&order=${encodeURIComponent(session.order_code)}`
            );
            router.refresh();
          },
          onPending: () => {
            router.push(
              `/account?tab=orders&order=${encodeURIComponent(session.order_code)}`
            );
            router.refresh();
          },
          onError: () => {
            setSubmitError(
              'Pembayaran belum berhasil di Midtrans. Anda dapat mencoba ulang atau melanjutkan melalui Riwayat Pesanan.'
            );
          },
          onClose: () => {
            setSnapClosedNotice(true);
          },
        });
        return;
      }

      if (typeof window !== 'undefined' && session.snap_redirect_url) {
        window.location.assign(session.snap_redirect_url);
      }
    },
    [router]
  );

  const handlePayNow = async () => {
    if (
      !selectedAddress ||
      !selectedCourier ||
      items.length === 0 ||
      hasStockIssue ||
      isSubmitting
    ) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSnapClosedNotice(false);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address_id: selectedAddress.id,
          courier_service: selectedCourier.code,
          checkout_mode: checkoutMode,
          ...(appliedPromo ? { promo_code: appliedPromo.code } : {}),
          items: items.map((item) => ({
            variant_id: item.variantId,
            quantity: item.quantity,
            include_assembly: item.includeAssembly,
          })),
        }),
      });

      if (res.status === 401) {
        const nextUrl =
          typeof window !== 'undefined'
            ? `${window.location.pathname}${window.location.search}`
            : '/checkout';
        router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
        return;
      }

      const json = (await res.json()) as
        | CheckoutSuccessResponse
        | { error?: string };

      if (!res.ok || !('snap_token' in json)) {
        const message =
          'error' in json && json.error
            ? json.error
            : 'Gagal memproses checkout.';
        setSubmitError(message);

        if (res.status === 409) {
          if (isBuyNow) {
            router.refresh();
          } else {
            await refreshCart();
          }
        }
        return;
      }

      setPendingSession(json);
      if (!isBuyNow) {
        void refreshCart();
      }
      openSnapPayment(json);
    } catch {
      setSubmitError(
        'Koneksi terganggu saat mengirim permintaan checkout. Silakan coba lagi.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmit =
    Boolean(selectedAddress) &&
    Boolean(selectedCourier) &&
    items.length > 0 &&
    !hasStockIssue &&
    !shippingLoading &&
    !isValidatingPromo;

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#1A241E] pb-24">
      <MidtransSnapScript onReadyChange={setSnapReady} />
      <CheckoutHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {!pendingSession && items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#F3F4F6] p-10 sm:p-16 text-center max-w-xl mx-auto shadow-2xs space-y-5">
            <div className="w-18 h-18 rounded-full bg-[#FCF9EA] text-[#DB9558] flex items-center justify-center mx-auto">
              <CartBagIcon className="w-9 h-9" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold text-[#1A241E]">
                {isBuyNow
                  ? 'Item Beli Langsung Tidak Tersedia'
                  : 'Keranjang Belanja Kosong'}
              </h1>
              <p className="text-sm text-[#6B7280] max-w-sm mx-auto leading-relaxed">
                {isBuyNow
                  ? 'Tautan Beli Sekarang tidak valid atau produk sedang tidak aktif. Silakan pilih ulang furnitur dari katalog.'
                  : 'Tambahkan furnitur ke keranjang terlebih dahulu sebelum melanjutkan ke halaman checkout dan pembayaran Midtrans.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-sm transition-colors"
              >
                <ArrowLeftIcon className="w-4 h-4" />
                <span>Jelajahi Katalog</span>
              </Link>
              <Link
                href="/account?tab=orders"
                className="px-6 py-3 rounded-full border border-[#E5E7EB] text-[#1A241E] hover:bg-[#FCFBF8] font-semibold text-sm transition-colors"
              >
                Riwayat Pesanan
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 xl:col-span-8 space-y-6">
              {submitError && (
                <div
                  role="alert"
                  className="p-4 rounded-2xl border border-red-200 bg-red-50 text-red-700 text-xs sm:text-sm font-semibold flex items-start gap-2.5"
                >
                  <AlertInfoIcon className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {pendingSession ? (
                <section className="bg-white p-6 sm:p-8 rounded-2xl border border-[#D1FAE5] shadow-2xs space-y-5">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] text-[#047857] flex items-center justify-center shrink-0">
                      <CheckCircleIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h1 className="text-lg sm:text-xl font-bold text-[#1A241E]">
                        Pesanan #{pendingSession.order_code} Menunggu
                        Pembayaran
                      </h1>
                      <p className="text-xs sm:text-sm text-[#6B7280] mt-1 leading-relaxed">
                        {snapClosedNotice
                          ? 'Jendela pembayaran Midtrans ditutup sebelum transaksi selesai. Klik "Lanjutkan Pembayaran Midtrans" di kanan untuk membuka kembali.'
                          : 'Stok dan total tagihan Anda telah diamankan. Silakan selesaikan pembayaran melalui jendela pembayaran Midtrans.'}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <div className="text-[#9CA3AF]">Kode Order</div>
                      <div className="font-mono font-bold text-[#1A241E] mt-0.5">
                        {pendingSession.order_code}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#9CA3AF]">Subtotal</div>
                      <div className="font-semibold text-[#1A241E] mt-0.5">
                        {formatRupiah(pendingSession.totals.subtotal)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#9CA3AF]">Ongkir + Rakit</div>
                      <div className="font-semibold text-[#1A241E] mt-0.5">
                        {formatRupiah(
                          pendingSession.totals.shipping_cost +
                            pendingSession.totals.assembly_total
                        )}
                      </div>
                      {pendingSession.totals.discount_amount > 0 && (
                        <div className="text-[11px] font-semibold text-[#047857] mt-0.5">
                          Diskon {pendingSession.totals.promo_code ?? 'Promo'}: -
                          {formatRupiah(pendingSession.totals.discount_amount)}
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="text-[#9CA3AF]">Total Tagihan</div>
                      <div className="font-extrabold text-[#DB9558] mt-0.5">
                        {formatRupiah(pendingSession.totals.grand_total)}
                      </div>
                    </div>
                  </div>

                  <SandboxTestingCard />
                </section>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#1A241E] tracking-tight">
                      Checkout Pengiriman &amp; Pembayaran
                    </h1>
                  </div>

                  <CheckoutAddressSection
                    addresses={addresses}
                    selectedAddressId={selectedAddressId}
                    onSelectAddress={setSelectedAddressId}
                    onAddressCreated={handleAddressCreated}
                  />

                  <CheckoutItemsReview
                    items={items}
                    mutatingVariantIds={isBuyNow ? [] : mutatingVariantIds}
                    onToggleAssembly={handleToggleAssembly}
                    onChangeQuantity={
                      isBuyNow ? handleChangeBuyNowQuantity : undefined
                    }
                  />

                  <CheckoutCourierSection
                    hasSelectedAddress={Boolean(selectedAddress)}
                    isLoading={shippingLoading}
                    error={shippingError}
                    shippingResult={shippingResult}
                    selectedCourierCode={selectedCourierCode}
                    onSelectCourier={(option) =>
                      setSelectedCourierCode(option.code)
                    }
                    onRetry={() => setShippingRetryNonce((n) => n + 1)}
                  />

                  <SandboxTestingCard />
                </>
              )}
            </div>

            <div className="lg:col-span-5 xl:col-span-4">
              <CheckoutOrderSummary
                checkoutMode={checkoutMode}
                summary={activeSummary}
                selectedCourier={selectedCourier}
                hasStockIssue={hasStockIssue}
                canSubmit={canSubmit}
                isSubmitting={isSubmitting}
                snapReady={snapReady}
                pendingSession={pendingSession}
                appliedPromo={appliedPromo}
                isValidatingPromo={isValidatingPromo}
                promoError={promoError}
                onApplyPromoCode={(code) => void applyPromoCode(code)}
                onRemovePromo={removePromo}
                onPayNow={() => void handlePayNow()}
                onResumeSnap={() =>
                  pendingSession && openSnapPayment(pendingSession)
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
