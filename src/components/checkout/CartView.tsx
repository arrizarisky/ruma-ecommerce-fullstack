'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  LogIn,
  Minus,
  Plus,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import {
  calculateMonthlyInstallment,
  formatDimensions,
  formatRupiah,
} from '@/lib/formatters';
import { EMPTY_CART_SUMMARY, type CartPayload } from '@/types/cart';
import { useCart } from './CartContext';

interface CartViewProps {
  initialCart: CartPayload | null;
  isAuthenticated: boolean;
}

function formatUsd(idr: number): string {
  return `$${(idr / 15000).toFixed(2)}`;
}

export function CartView({ initialCart, isAuthenticated }: CartViewProps) {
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

  const hasStockIssue = items.some(
    (item) => item.stock <= 0 || item.quantity > item.stock
  );

  const formatPrice = (idr: number) =>
    currency === 'USD' ? formatUsd(idr) : formatRupiah(idr);

  return (
    <div className="min-h-screen bg-white text-[#18181B] selection:bg-[#1E3A2B]/15">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-gray-500 overflow-x-auto py-0.5">
            <Link
              href="/catalog"
              id="cart-back-to-shop-btn"
              className="flex items-center gap-1.5 font-bold text-gray-900 hover:text-[#1E3A2B] transition-colors py-1 px-2.5 rounded-lg hover:bg-gray-100 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Belanja</span>
            </Link>
            <span className="text-gray-300">/</span>
            <span className="font-semibold text-gray-900 truncate">
              Keranjang Belanja
            </span>
            {activeSummary.itemCount > 0 && (
              <span className="ml-1 px-2.5 py-0.5 rounded-full bg-[#1E3A2B]/10 text-[#1E3A2B] font-bold text-[11px]">
                {activeSummary.itemCount}{' '}
                {activeSummary.itemCount === 1 ? 'unit' : 'unit'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="inline-flex items-center bg-gray-100 p-0.5 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setCurrency('IDR')}
                id="cart-currency-idr"
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  currency === 'IDR'
                    ? 'bg-white text-gray-900 shadow-xs font-bold'
                    : 'text-gray-500 hover:text-gray-900'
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
                    ? 'bg-white text-gray-900 shadow-xs font-bold'
                    : 'text-gray-500 hover:text-gray-900'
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
                className="hidden sm:inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-600 transition-colors py-1 px-2.5 rounded-lg hover:bg-red-50 cursor-pointer font-medium"
                title="Kosongkan Keranjang"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Kosongkan</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {!isAuthenticated ? (
          <div className="bg-[#F6F7F9] rounded-3xl border border-gray-100 p-10 sm:p-16 text-center max-w-xl mx-auto shadow-xs space-y-5">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto text-[#1E3A2B] shadow-xs">
              <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Masuk untuk Mengakses Keranjang Belanja
              </h1>
              <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
                Seluruh item keranjang, pilihan jasa perakitan, dan estimasi
                ongkir kargo Anda disimpan aman di database akun RUMA.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/login?next=/cart"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#1E3A2B] hover:bg-[#152a1f] text-white font-semibold text-sm transition-all shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk Akun RUMA</span>
              </Link>
              <Link
                href="/catalog"
                className="px-7 py-3.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 font-semibold text-sm transition-colors"
              >
                Jelajahi Katalog
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-[#F6F7F9] rounded-3xl border border-gray-100 p-10 sm:p-16 text-center max-w-xl mx-auto shadow-xs">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-5 text-[#1E3A2B] shadow-xs">
              <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
              Keranjang Belanja Masih Kosong
            </h1>
            <p className="text-sm text-gray-500 mb-8 max-w-sm mx-auto leading-relaxed">
              Anda belum menambahkan furnitur ke dalam keranjang. Jelajahi
              koleksi furnitur multifungsi hemat ruang kami sekarang.
            </p>
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#1E3A2B] hover:bg-[#152a1f] text-white font-semibold text-sm transition-all shadow-sm active:scale-98"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Mulai Belanja</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Cart Table */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-3xl border border-gray-200/80 p-4 sm:p-7 shadow-xs">
                <div className="bg-[#F6F7F9] text-gray-700 font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-2xl border border-gray-100 select-none hidden md:block">
                  <div className="grid grid-cols-12 items-center w-full">
                    <div className="col-span-6 pl-8 text-left">Produk</div>
                    <div className="col-span-2 text-center">Harga</div>
                    <div className="col-span-2 text-center">Jumlah</div>
                    <div className="col-span-2 text-right pr-2">Subtotal</div>
                  </div>
                </div>

                <div className="md:hidden flex items-center justify-between pb-3 border-b border-gray-100 mb-2">
                  <h2 className="font-bold text-gray-900 text-base">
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

                <div className="divide-y divide-gray-100">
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
                            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0 mt-1 sm:mt-0 disabled:opacity-40"
                          >
                            <X className="w-4 h-4" />
                          </button>

                          <Link
                            href={detailHref}
                            className="w-18 h-18 sm:w-22 sm:h-22 shrink-0 bg-[#F6F7F9] rounded-2xl p-2 border border-gray-100 flex items-center justify-center overflow-hidden relative group-hover:bg-[#ECEEF1] transition-colors"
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
                              <h3 className="font-bold text-sm sm:text-base text-gray-900 hover:text-[#1E3A2B] transition-colors truncate">
                                {item.productName}
                              </h3>
                            </Link>

                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gray-100 text-xs text-gray-700 font-medium">
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                                  style={{ backgroundColor: item.colorHex }}
                                />
                                <span>{item.colorName}</span>
                              </span>

                              {item.isSpaceSaver && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#1E3A2B]/10 text-[#1E3A2B] text-[11px] font-bold">
                                  Hemat Ruang
                                </span>
                              )}
                            </div>

                            <div className="text-[11px] text-gray-500 mt-1 font-mono">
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
                              <p className="text-[11px] font-bold text-amber-700 mt-1">
                                Stok tersisa {item.stock} unit — kurangi jumlah
                                terlebih dahulu.
                              </p>
                            ) : item.stock <= 5 ? (
                              <p className="text-[11px] font-semibold text-amber-700 mt-1">
                                Sisa stok {item.stock} unit
                              </p>
                            ) : null}

                            {item.assemblyAvailable && (
                              <div className="mt-2.5 pt-2 border-t border-gray-100/70">
                                <label className="inline-flex items-center gap-2 text-xs text-gray-600 hover:text-gray-900 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    disabled={isMutating}
                                    checked={item.includeAssembly}
                                    onChange={(e) =>
                                      void updateItem(item.variantId, {
                                        includeAssembly: e.target.checked,
                                      })
                                    }
                                    className="w-3.5 h-3.5 rounded border-gray-300 text-[#1E3A2B] focus:ring-[#1E3A2B] cursor-pointer accent-[#1E3A2B]"
                                  />
                                  <span className="flex flex-wrap items-center gap-1">
                                    <Wrench className="w-3 h-3 text-[#1E3A2B]" />
                                    <span>Tambah Jasa Rakit</span>
                                    <span className="font-semibold text-[#1E3A2B]">
                                      (+{formatPrice(item.assemblyFee)}/unit)
                                    </span>
                                  </span>
                                </label>
                              </div>
                            )}

                            <div className="md:hidden mt-2.5 flex items-center justify-between">
                              <span className="text-xs font-semibold text-gray-900">
                                {formatPrice(item.price)}
                              </span>
                              <span className="text-xs font-extrabold text-[#1E3A2B]">
                                Sub: {formatPrice(item.lineSubtotal)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="col-span-2 hidden md:block text-center font-medium text-sm sm:text-base text-gray-900">
                          {formatPrice(item.price)}
                        </div>

                        <div className="col-span-2 flex justify-center items-center">
                          <div className="inline-flex items-center justify-between border border-gray-200 rounded-full h-11 bg-white px-1 shadow-2xs min-w-[104px]">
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
                              className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-9 text-center font-semibold text-gray-900 text-sm select-none">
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
                              className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="col-span-2 hidden md:block text-right pr-2 font-extrabold text-sm sm:text-base text-gray-950">
                          {formatPrice(item.lineSubtotal)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-[#7A907C] shrink-0" />
                  <span>
                    Maksimal 20 unit per varian. Harga produk &amp; biaya rakit
                    tervalidasi langsung dari PostgreSQL.
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => void clearCart()}
                  className="text-gray-500 hover:text-red-600 font-medium text-sm underline cursor-pointer transition-colors self-start sm:self-auto"
                >
                  Kosongkan Keranjang
                </button>
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-4">
              <div className="bg-[#F6F7F9] rounded-3xl p-6 sm:p-7 border border-gray-100 shadow-xs lg:sticky lg:top-24">
                <div className="flex items-center justify-between pb-4 border-b border-gray-200/70">
                  <h2 className="text-lg font-bold text-gray-900">
                    Ringkasan Belanja
                  </h2>
                  <span className="text-xs font-semibold text-[#1E3A2B] bg-[#1E3A2B]/10 px-2.5 py-1 rounded-full">
                    {activeSummary.itemCount} Unit
                  </span>
                </div>

                {/* Volumetric Weight Box */}
                <div className="mt-4 p-3.5 rounded-2xl bg-white border border-gray-200/70 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-gray-900">
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#C27A62]" />
                      <span>Estimasi Berat Kargo</span>
                    </span>
                    <span className="text-[#1E3A2B]">
                      {activeSummary.totalChargeableWeightKg} kg tertagih
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-gray-500">
                    <span>Berat Aktual Total:</span>
                    <span className="font-semibold text-gray-700">
                      {activeSummary.totalActualWeightKg} kg
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-gray-500">
                    <span>Volumetrik (P×L×T/4000):</span>
                    <span className="font-semibold text-gray-700">
                      {activeSummary.totalVolumetricWeightKg} kg
                    </span>
                  </div>
                </div>

                <div className="py-5 space-y-3.5 text-xs sm:text-sm">
                  <div className="flex items-center justify-between text-gray-600">
                    <span>Total Produk</span>
                    <span className="font-semibold text-gray-900">
                      {activeSummary.itemCount} unit ({activeSummary.uniqueCount}{' '}
                      varian)
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-gray-600">
                    <span>Subtotal Harga</span>
                    <span className="font-semibold text-gray-900">
                      {formatPrice(activeSummary.subtotal)}
                    </span>
                  </div>

                  {activeSummary.assemblyTotal > 0 && (
                    <div className="flex items-center justify-between text-gray-600">
                      <span className="flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-[#1E3A2B]" />
                        <span>Jasa Perakitan Teknisi</span>
                      </span>
                      <span className="font-semibold text-[#1E3A2B]">
                        +{formatPrice(activeSummary.assemblyTotal)}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-gray-600">
                    <span>Ongkir Kargo</span>
                    <span className="font-semibold text-gray-700 text-xs">
                      Dihitung di Checkout
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200/70 mb-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-base sm:text-lg font-bold text-gray-900">
                      Estimasi Total
                    </span>
                    <span className="text-xl sm:text-2xl font-extrabold text-[#1E3A2B]">
                      {formatPrice(activeSummary.estimatedTotalBeforeShipping)}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 text-right mt-1">
                    atau cicilan 0% mulai{' '}
                    {formatPrice(
                      calculateMonthlyInstallment(
                        activeSummary.estimatedTotalBeforeShipping,
                        6
                      )
                    )}
                    /bln (6x)
                  </p>
                </div>

                {hasStockIssue ? (
                  <button
                    type="button"
                    disabled
                    id="cart-proceed-checkout-btn"
                    className="w-full py-3.5 px-6 rounded-full bg-gray-300 text-gray-600 font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-not-allowed"
                  >
                    <span>Perbaiki Stok Item Dahulu</span>
                  </button>
                ) : (
                  <Link
                    href="/checkout"
                    id="cart-proceed-checkout-btn"
                    className="w-full py-3.5 px-6 rounded-full bg-[#1E3A2B] hover:bg-[#152a1f] text-white font-bold text-sm sm:text-base transition-all shadow-sm flex items-center justify-center gap-2 group active:scale-98"
                  >
                    <span>Lanjut ke Checkout</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                )}

                <Link
                  href="/catalog"
                  className="w-full mt-2.5 py-2.5 px-4 rounded-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-xs font-semibold transition-all flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Lanjut Belanja</span>
                </Link>

                <div className="mt-6 pt-5 border-t border-gray-200/70 space-y-2 text-[11px] text-gray-500">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#1E3A2B] shrink-0" />
                    <span>Garansi Resmi Ruma 2 Tahun</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#1E3A2B] shrink-0" />
                    <span>Kargo BlindVan Aman &amp; Terlindungi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#1E3A2B] shrink-0" />
                    <span>Pembayaran Midtrans Terenkripsi SSL</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
