'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalculatorIcon,
  CartBagIcon,
  CloseIcon,
  LockPrivacyIcon,
  LogInIcon,
  MinusIcon,
  PlusIcon,
  ScaleCompareIcon,
  ShieldWarrantyIcon,
  TrashDeleteIcon,
  TruckDeliveryIcon,
  WrenchAssemblyIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import {
  calculateInstallmentPerMonth,
  formatDimensions,
  formatRupiah,
  INSTALLMENT_MIN_AMOUNT,
} from '@/lib/formatters';
import { EMPTY_CART_SUMMARY, type CartPayload } from '@/types/cart';
import type { AvailablePromoVoucherDTO } from '@/types/promo';
import { useCart } from './CartContext';
import { InstallmentPreviewModal } from './InstallmentPreviewModal';
import { PromoCodeSection } from './PromoCodeSection';
import { usePromoCode } from './usePromoCode';

interface CartViewProps {
  initialCart: CartPayload | null;
  isAuthenticated: boolean;
  availablePromos?: AvailablePromoVoucherDTO[];
}

function formatUsd(idr: number): string {
  return `$${(idr / 15000).toFixed(2)}`;
}

export function CartView({
  initialCart,
  isAuthenticated,
  availablePromos = [],
}: CartViewProps) {
  const {
    cartItems,
    summary,
    mutatingVariantIds,
    hydrateCart,
    updateItem,
    removeItem,
    clearCart,
  } = useCart();

  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR');
  const [isInstallmentModalOpen, setIsInstallmentModalOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated && initialCart) {
      hydrateCart(initialCart);
    }
  }, [hydrateCart, initialCart, isAuthenticated]);

  const items = cartItems ?? initialCart?.items ?? [];
  const activeSummary =
    cartItems !== null
      ? summary
      : (initialCart?.summary ?? EMPTY_CART_SUMMARY);

  const {
    appliedPromo,
    isValidating: isValidatingPromo,
    promoError,
    applyCode,
    removePromo,
  } = usePromoCode({
    subtotal: activeSummary.subtotal,
    disabled: !isAuthenticated || items.length === 0,
  });

  const discountAmount = appliedPromo?.discountAmount ?? 0;
  const estimatedTotalAfterDiscount = Math.max(
    0,
    activeSummary.estimatedTotalBeforeShipping - discountAmount
  );
  const checkoutHref = appliedPromo
    ? `/checkout?promo=${encodeURIComponent(appliedPromo.code)}`
    : '/checkout';

  const hasStockIssue = items.some(
    (item) => item.stock <= 0 || item.quantity > item.stock
  );

  const formatPrice = (idr: number) =>
    currency === 'USD' ? formatUsd(idr) : formatRupiah(idr);

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#1A241E] selection:bg-[#DB9558]/20">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[#F3F4F6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-[#6B7280] overflow-x-auto py-0.5">
            <Link
              href="/catalog"
              id="cart-back-to-shop-btn"
              className="flex items-center gap-1.5 font-bold text-[#1A241E] hover:text-[#DB9558] transition-colors py-1 px-2.5 rounded-lg hover:bg-[#FCFBF8] shrink-0"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span>Kembali ke Belanja</span>
            </Link>
            <span className="text-[#D1D5DB]">/</span>
            <span className="font-semibold text-[#1A241E] truncate">
              Keranjang Belanja
            </span>
            {activeSummary.itemCount > 0 && (
              <span className="ml-1 px-2.5 py-0.5 rounded-full bg-[#FFFBEB] border border-[#FEF3C7] text-[#DB9558] font-bold text-[11px]">
                {activeSummary.itemCount}{' '}
                {activeSummary.itemCount === 1 ? 'unit' : 'unit'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="inline-flex items-center bg-[#F3F4F6] p-0.5 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setCurrency('IDR')}
                id="cart-currency-idr"
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  currency === 'IDR'
                    ? 'bg-white text-[#1A241E] shadow-xs font-bold'
                    : 'text-[#6B7280] hover:text-[#1A241E]'
                }`}
              >
                IDR (Rp)
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                id="cart-currency-usd"
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  currency === 'USD'
                    ? 'bg-white text-[#1A241E] shadow-xs font-bold'
                    : 'text-[#6B7280] hover:text-[#1A241E]'
                }`}
              >
                USD ($)
              </button>
            </div>

            {isAuthenticated && items.length > 0 && (
              <button
                type="button"
                onClick={() => void clearCart()}
                id="cart-clear-header-btn"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#6B7280] hover:text-red-600 transition-colors py-1 px-2.5 rounded-lg hover:bg-red-50 cursor-pointer font-medium"
                title="Kosongkan Keranjang"
              >
                <TrashDeleteIcon className="w-3.5 h-3.5" />
                <span>Kosongkan</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {!isAuthenticated ? (
          <div className="bg-white rounded-3xl border border-[#F3F4F6] p-10 sm:p-16 text-center max-w-xl mx-auto shadow-xs space-y-5">
            <div className="w-20 h-20 bg-[#FCF9EA] rounded-full flex items-center justify-center mx-auto text-[#DB9558] shadow-xs">
              <CartBagIcon className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold text-[#1A241E]">
                Masuk untuk Mengakses Keranjang Belanja
              </h1>
              <p className="text-sm text-[#6B7280] max-w-sm mx-auto leading-relaxed">
                Seluruh item keranjang, pilihan jasa perakitan, dan estimasi
                ongkir kargo Anda tersimpan aman di akun RUMA.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/login?next=/cart"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-sm transition-all shadow-sm"
              >
                <LogInIcon className="w-4 h-4" />
                <span>Masuk Akun RUMA</span>
              </Link>
              <Link
                href="/catalog"
                className="px-7 py-3.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FCFBF8] text-[#1A241E] font-semibold text-sm transition-colors"
              >
                Jelajahi Katalog
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#F3F4F6] p-10 sm:p-16 text-center max-w-xl mx-auto shadow-xs">
            <div className="w-20 h-20 bg-[#ECFDF5] rounded-full flex items-center justify-center mx-auto mb-5 text-[#97A87A] shadow-xs">
              <CartBagIcon className="w-10 h-10" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A241E] mb-2">
              Keranjang Belanja Masih Kosong
            </h1>
            <p className="text-sm text-[#6B7280] mb-8 max-w-sm mx-auto leading-relaxed">
              Anda belum menambahkan furnitur ke dalam keranjang. Jelajahi
              koleksi furnitur multifungsi hemat ruang kami sekarang.
            </p>
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-sm transition-all shadow-sm active:scale-98"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span>Mulai Belanja</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Cart Table */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-3xl border border-[#F3F4F6] p-4 sm:p-7 shadow-xs">
                <div className="bg-[#FCFBF8] text-[#4B5563] font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-2xl border border-[#F3F4F6] select-none hidden md:block">
                  <div className="grid grid-cols-12 items-center w-full">
                    <div className="col-span-6 pl-8 text-left">Produk</div>
                    <div className="col-span-2 text-center">Harga</div>
                    <div className="col-span-2 text-center">Jumlah</div>
                    <div className="col-span-2 text-right pr-2">Subtotal</div>
                  </div>
                </div>

                <div className="md:hidden flex items-center justify-between pb-3 border-b border-[#F3F4F6] mb-2">
                  <h2 className="font-bold text-[#1A241E] text-base">
                    Daftar Produk ({activeSummary.itemCount})
                  </h2>
                  <button
                    type="button"
                    onClick={() => void clearCart()}
                    className="text-xs text-red-600 hover:underline cursor-pointer font-medium"
                  >
                    Kosongkan
                  </button>
                </div>

                <div className="divide-y divide-[#F3F4F6]">
                  {items.map((item) => {
                    const isMutating = mutatingVariantIds.includes(
                      item.variantId
                    );
                    const maxAllowed = Math.min(20, Math.max(1, item.stock));
                    const detailHref = `/products/${item.productSlug}?variant=${encodeURIComponent(
                      item.sku
                    )}`;

                    return (
                      <div
                        key={item.id}
                        className="py-5 sm:py-6 flex flex-col md:grid md:grid-cols-12 md:items-center gap-4 group"
                      >
                        <div className="col-span-6 flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => void removeItem(item.variantId)}
                            aria-label={`Hapus ${item.productName}`}
                            title="Hapus produk"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[#9CA3AF] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0 mt-1 sm:mt-0 disabled:opacity-40"
                          >
                            <CloseIcon className="w-4 h-4" />
                          </button>

                          <Link
                            href={detailHref}
                            className="w-18 h-18 sm:w-22 sm:h-22 shrink-0 bg-[#F3F4F6] rounded-2xl p-2 border border-[#F3F4F6] flex items-center justify-center overflow-hidden relative group-hover:bg-[#E5E7EB]/60 transition-colors"
                          >
                            <ImageWithSkeleton
                              src={item.imageUrl}
                              alt={item.productName}
                              objectFit="cover"
                              sizes="88px"
                              className="group-hover:scale-105 transition-transform duration-300 rounded-xl"
                              containerClassName="rounded-xl"
                            />
                          </Link>

                          <div className="min-w-0 flex-1">
                            <Link href={detailHref}>
                              <h3 className="font-bold text-sm sm:text-base text-[#1A241E] hover:text-[#DB9558] transition-colors truncate">
                                {item.productName}
                              </h3>
                            </Link>

                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F3F4F6] text-xs text-[#4B5563] font-medium">
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                                  style={{ backgroundColor: item.colorHex }}
                                />
                                <span>{item.colorName}</span>
                              </span>

                              {item.isSpaceSaver && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] text-[11px] font-bold">
                                  Hemat Ruang
                                </span>
                              )}
                            </div>

                            <div className="text-[11px] text-[#6B7280] mt-1 font-mono">
                              {formatDimensions({
                                length: item.lengthCm,
                                width: item.widthCm,
                                height: item.heightCm,
                              })}{' '}
                              • Berat tagih {item.unitChargeableWeightKg} kg/unit
                            </div>

                            {item.stock <= 0 ? (
                              <p className="text-[11px] font-bold text-red-600 mt-1">
                                Stok habis — hapus item untuk melanjutkan
                                checkout.
                              </p>
                            ) : item.quantity > item.stock ? (
                              <p className="text-[11px] font-bold text-[#92400E] mt-1">
                                Stok tersisa {item.stock} unit — kurangi jumlah
                                terlebih dahulu.
                              </p>
                            ) : item.stock <= 5 ? (
                              <p className="text-[11px] font-semibold text-[#DB9558] mt-1">
                                Sisa stok {item.stock} unit
                              </p>
                            ) : null}

                            {item.assemblyAvailable && (
                              <div className="mt-2.5 pt-2 border-t border-[#F3F4F6]">
                                <label className="inline-flex items-center gap-2 text-xs text-[#4B5563] hover:text-[#1A241E] cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    disabled={isMutating}
                                    checked={item.includeAssembly}
                                    onChange={(e) =>
                                      void updateItem(item.variantId, {
                                        includeAssembly: e.target.checked,
                                      })
                                    }
                                    className="w-3.5 h-3.5 rounded border-[#D1D5DB] text-[#1A241E] focus:ring-[#1A241E] cursor-pointer accent-[#1A241E]"
                                  />
                                  <span className="flex flex-wrap items-center gap-1">
                                    <WrenchAssemblyIcon className="w-3 h-3 text-[#97A87A]" />
                                    <span>Tambah Jasa Rakit</span>
                                    <span className="font-semibold text-[#97A87A]">
                                      (+{formatPrice(item.assemblyFee)}/unit)
                                    </span>
                                  </span>
                                </label>
                              </div>
                            )}

                            <div className="md:hidden mt-2.5 flex items-center justify-between">
                              <span className="text-xs font-semibold text-[#1A241E]">
                                {formatPrice(item.price)}
                              </span>
                              <span className="text-xs font-extrabold text-[#1A241E]">
                                Sub: {formatPrice(item.lineSubtotal)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="col-span-2 hidden md:block text-center font-medium text-sm sm:text-base text-[#1A241E]">
                          {formatPrice(item.price)}
                        </div>

                        <div className="col-span-2 flex justify-center items-center">
                          <div className="inline-flex items-center justify-between border border-[#E5E7EB] rounded-full h-11 bg-white px-1 shadow-2xs min-w-[104px]">
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => {
                                if (item.quantity > 1) {
                                  void updateItem(item.variantId, {
                                    quantity: item.quantity - 1,
                                  });
                                } else {
                                  void removeItem(item.variantId);
                                }
                              }}
                              aria-label="Kurangi kuantitas"
                              className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#1A241E] hover:bg-[#F3F4F6] transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <MinusIcon className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-9 text-center font-semibold text-[#1A241E] text-sm select-none">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={
                                isMutating || item.quantity >= maxAllowed
                              }
                              onClick={() =>
                                void updateItem(item.variantId, {
                                  quantity: Math.min(
                                    maxAllowed,
                                    item.quantity + 1
                                  ),
                                })
                              }
                              aria-label="Tambah kuantitas"
                              className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#1A241E] hover:bg-[#F3F4F6] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                            >
                              <PlusIcon className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="col-span-2 hidden md:block text-right pr-2 font-extrabold text-sm sm:text-base text-[#1A241E]">
                          {formatPrice(item.lineSubtotal)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
                <p className="text-xs text-[#6B7280] flex items-center gap-1.5">
                  <ScaleCompareIcon className="w-3.5 h-3.5 text-[#97A87A] shrink-0" />
                  <span>
                    Maksimal 20 unit per varian. Harga produk &amp; biaya rakit
                    selalu diperbarui sesuai katalog resmi RUMA.
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => void clearCart()}
                  className="text-[#6B7280] hover:text-red-600 font-medium text-sm underline cursor-pointer transition-colors self-start sm:self-auto"
                >
                  Kosongkan Keranjang
                </button>
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-4">
              <div className="bg-[#FCFBF8] rounded-3xl p-6 sm:p-7 border border-[#F3F4F6] shadow-xs lg:sticky lg:top-24">
                <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB]">
                  <h2 className="text-lg font-bold text-[#1A241E]">
                    Ringkasan Belanja
                  </h2>
                  <span className="text-xs font-semibold text-[#DB9558] bg-[#FFFBEB] border border-[#FEF3C7] px-2.5 py-1 rounded-full">
                    {activeSummary.itemCount} Unit
                  </span>
                </div>

                {/* Volumetric Weight Box */}
                <div className="mt-4 p-3.5 rounded-2xl bg-white border border-[#F3F4F6] space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-[#1A241E]">
                    <span className="flex items-center gap-1.5">
                      <TruckDeliveryIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                      <span>Estimasi Berat Kargo</span>
                    </span>
                    <span className="text-[#1A241E]">
                      {activeSummary.totalChargeableWeightKg} kg tertagih
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-[#6B7280]">
                    <span>Berat Aktual Total:</span>
                    <span className="font-semibold text-[#1A241E]">
                      {activeSummary.totalActualWeightKg} kg
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-[#6B7280]">
                    <span>Volumetrik (P×L×T/4000):</span>
                    <span className="font-semibold text-[#1A241E]">
                      {activeSummary.totalVolumetricWeightKg} kg
                    </span>
                  </div>
                </div>

                <div className="py-5 space-y-3.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between text-[#4B5563]">
                    <span>Total Produk</span>
                    <span className="font-semibold text-[#1A241E]">
                      {activeSummary.itemCount} unit ({activeSummary.uniqueCount}{' '}
                      varian)
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#4B5563]">
                    <span>Subtotal Harga</span>
                    <span className="font-semibold text-[#1A241E]">
                      {formatPrice(activeSummary.subtotal)}
                    </span>
                  </div>

                  {activeSummary.assemblyTotal > 0 && (
                    <div className="flex items-center justify-between text-[#4B5563]">
                      <span className="flex items-center gap-1.5">
                        <WrenchAssemblyIcon className="w-3.5 h-3.5 text-[#97A87A]" />
                        <span>Jasa Perakitan Teknisi</span>
                      </span>
                      <span className="font-semibold text-[#97A87A]">
                        +{formatPrice(activeSummary.assemblyTotal)}
                      </span>
                    </div>
                  )}

                  {appliedPromo && discountAmount > 0 && (
                    <div className="flex items-center justify-between text-[#047857]">
                      <span className="font-medium">
                        Diskon Promo ({appliedPromo.code})
                      </span>
                      <span className="font-bold">
                        -{formatPrice(discountAmount)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[#4B5563]">
                    <span>Ongkir Kargo</span>
                    <span className="font-semibold text-[#1A241E] text-xs">
                      Dihitung di Checkout
                    </span>
                  </div>
                </div>

                <div className="mb-5">
                  <PromoCodeSection
                    subtotal={activeSummary.subtotal}
                    availablePromos={availablePromos}
                    appliedPromo={appliedPromo}
                    isValidating={isValidatingPromo}
                    errorMessage={promoError}
                    formatPrice={formatPrice}
                    onApplyCode={(code) => void applyCode(code)}
                    onRemovePromo={removePromo}
                  />
                </div>

                <div className="pt-4 border-t border-[#E5E7EB] mb-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-base sm:text-lg font-bold text-[#1A241E]">
                      Estimasi Total
                    </span>
                    <span className="text-xl sm:text-2xl font-extrabold text-[#1A241E]">
                      {formatPrice(estimatedTotalAfterDiscount)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex justify-end">
                    <button
                      type="button"
                      id="cart-installment-preview-btn"
                      onClick={() => setIsInstallmentModalOpen(true)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6B7280] hover:text-[#1A241E] transition-colors cursor-pointer group"
                    >
                      <CalculatorIcon className="w-3.5 h-3.5 text-[#DB9558] shrink-0" />
                      <span className="underline decoration-[#DB9558]/50 underline-offset-2 group-hover:decoration-[#1A241E]">
                        {estimatedTotalAfterDiscount >=
                        INSTALLMENT_MIN_AMOUNT
                          ? `atau cicilan 0% mulai ${formatPrice(
                              calculateInstallmentPerMonth(
                                estimatedTotalAfterDiscount,
                                12
                              )
                            )}/bln (3x–12x)`
                          : `Simulasi cicilan 0% (min. ${formatPrice(INSTALLMENT_MIN_AMOUNT)})`}
                      </span>
                    </button>
                  </div>
                </div>

                {hasStockIssue ? (
                  <button
                    type="button"
                    disabled
                    id="cart-proceed-checkout-btn"
                    className="w-full py-3.5 px-6 rounded-full bg-[#D1D5DB] text-[#4B5563] font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-not-allowed"
                  >
                    <span>Perbaiki Stok Item Dahulu</span>
                  </button>
                ) : (
                  <Link
                    href={checkoutHref}
                    id="cart-proceed-checkout-btn"
                    className="w-full py-3.5 px-6 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-sm sm:text-base transition-all shadow-sm flex items-center justify-center gap-2 group active:scale-98"
                  >
                    <span>Lanjut ke Checkout</span>
                    <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                )}

                <Link
                  href="/catalog"
                  className="w-full mt-2.5 py-2.5 px-4 rounded-full bg-white hover:bg-[#FAFAF7] text-[#1A241E] border border-[#E5E7EB] text-xs font-semibold transition-all flex items-center justify-center gap-2"
                >
                  <ArrowLeftIcon className="w-3.5 h-3.5" />
                  <span>Lanjut Belanja</span>
                </Link>

                <div className="mt-6 pt-5 border-t border-[#E5E7EB] space-y-2 text-[11px] text-[#6B7280]">
                  <div className="flex items-center gap-2">
                    <ShieldWarrantyIcon className="w-4 h-4 text-[#97A87A] shrink-0" />
                    <span>Garansi Resmi Ruma 2 Tahun</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TruckDeliveryIcon className="w-4 h-4 text-[#DB9558] shrink-0" />
                    <span>Kargo BlindVan Aman &amp; Terlindungi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <LockPrivacyIcon className="w-4 h-4 text-[#97A87A] shrink-0" />
                    <span>Transaksi Aman &amp; Terverifikasi Otomatis</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <InstallmentPreviewModal
        totalAmount={estimatedTotalAfterDiscount}
        isOpen={isInstallmentModalOpen}
        onClose={() => setIsInstallmentModalOpen(false)}
        contextLabel="Estimasi keranjang belanja (setelah diskon promo, sebelum ongkir kargo)"
      />
    </div>
  );
}
