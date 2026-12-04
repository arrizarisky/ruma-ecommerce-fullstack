'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Loader2,
  Lock,
  LogIn,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDimensions, formatRupiah } from '@/lib/formatters';
import type { CartItemWithDetails, CartSummary } from '@/types/cart';

interface CartSummaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  items: CartItemWithDetails[];
  summary: CartSummary;
  mutatingVariantIds: string[];
  onUpdateQuantity: (variantId: string, quantity: number) => void;
  onRemoveItem: (variantId: string) => void;
}

export function CartSummaryDrawer({
  isOpen,
  onClose,
  isAuthenticated,
  isLoading,
  items,
  summary,
  mutatingVariantIds,
  onUpdateQuantity,
  onRemoveItem,
}: CartSummaryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Ringkasan Keranjang Belanja"
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden border-l border-[#EAEAEA]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#EAEAEA] flex items-center justify-between bg-[#FAFAFA]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1E3A2B] text-white flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-[#FAB836]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#18181B]">
                Keranjang Belanja
              </h2>
              <p className="text-xs text-[#71717A]">
                {isAuthenticated
                  ? `${summary.itemCount} unit (${summary.uniqueCount} varian)`
                  : 'Masuk untuk menyimpan keranjang Anda'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup ringkasan keranjang"
            className="p-1.5 rounded-lg text-[#71717A] hover:bg-[#EAEAEA] hover:text-[#18181B] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {!isAuthenticated ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#F6F7F9] text-[#1E3A2B] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-7 h-7 stroke-[1.5]" />
              </div>
              <div className="text-sm font-bold text-[#18181B]">
                Masuk untuk Mengakses Keranjang
              </div>
              <p className="text-xs text-[#71717A] max-w-xs mx-auto leading-relaxed">
                Keranjang belanja Anda disimpan aman di database akun RUMA agar
                tetap sinkron di semua perangkat.
              </p>
              <div className="pt-2 flex items-center justify-center gap-2.5">
                <Link
                  href="/login?next=/cart"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1E3A2B] text-white text-xs font-bold hover:bg-[#284E3A] transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Masuk Akun</span>
                </Link>
                <Link
                  href="/catalog"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full border border-[#E4E4E7] text-xs font-semibold text-[#18181B] hover:bg-[#F4F4F5] transition-colors"
                >
                  Jelajahi Katalog
                </Link>
              </div>
            </div>
          ) : isLoading && items.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-[#71717A]">
              <Loader2 className="w-6 h-6 animate-spin text-[#1E3A2B]" />
              <span>Memuat keranjang belanja...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#F6F7F9] text-[#7A907C] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-7 h-7 stroke-[1.5]" />
              </div>
              <div className="text-sm font-bold text-[#18181B]">
                Keranjang Masih Kosong
              </div>
              <p className="text-xs text-[#71717A] max-w-xs mx-auto leading-relaxed">
                Pilih furnitur multifungsi favorit Anda di katalog atau Shop by
                Room untuk mulai berbelanja.
              </p>
              <Link
                href="/catalog"
                onClick={onClose}
                className="inline-block px-5 py-2.5 rounded-full bg-[#1E3A2B] text-white text-xs font-semibold hover:bg-[#284E3A] transition-colors"
              >
                Mulai Belanja
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const isMutating = mutatingVariantIds.includes(item.variantId);
              const maxAllowed = Math.min(20, Math.max(1, item.stock));
              const detailHref = `/products/${item.productSlug}?variant=${encodeURIComponent(
                item.sku
              )}`;

              return (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl border border-[#EAEAEA] bg-white hover:border-[#D4D4D8] transition-colors flex gap-3"
                >
                  <Link
                    href={detailHref}
                    onClick={onClose}
                    className="w-16 h-16 rounded-xl bg-[#F6F7F9] border border-gray-100 shrink-0 relative overflow-hidden"
                  >
                    <ImageWithSkeleton
                      src={item.imageUrl}
                      alt={item.productName}
                      objectFit="cover"
                      sizes="64px"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={detailHref}
                        onClick={onClose}
                        className="font-bold text-xs text-[#18181B] hover:text-[#1E3A2B] line-clamp-1"
                      >
                        {item.productName}
                      </Link>

                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => onRemoveItem(item.variantId)}
                        className="p-1 rounded-lg text-[#A1A1AA] hover:text-[#DC2626] hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-40 shrink-0"
                        title="Hapus item"
                        aria-label={`Hapus ${item.productName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-[11px] text-[#71717A] flex flex-wrap items-center gap-1.5">
                      <span>{item.colorName}</span>
                      <span>•</span>
                      <span className="font-mono">
                        {formatDimensions({
                          length: item.lengthCm,
                          width: item.widthCm,
                          height: item.heightCm,
                        })}
                      </span>
                    </div>

                    {item.includeAssembly && (
                      <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1E3A2B] bg-[#1E3A2B]/8 px-2 py-0.5 rounded-full">
                        <Wrench className="w-3 h-3" />
                        <span>
                          + Jasa Rakit ({formatRupiah(item.lineAssemblyFee)})
                        </span>
                      </div>
                    )}

                    <div className="pt-1 flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#1E3A2B]">
                        {formatRupiah(item.lineSubtotal)}
                      </span>

                      <div className="inline-flex items-center border border-gray-200 rounded-full h-7 bg-[#FAFAFA] px-0.5">
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => {
                            if (item.quantity > 1) {
                              onUpdateQuantity(
                                item.variantId,
                                item.quantity - 1
                              );
                            } else {
                              onRemoveItem(item.variantId);
                            }
                          }}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-white transition-colors cursor-pointer disabled:opacity-40"
                          aria-label="Kurangi jumlah"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-[#18181B]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isMutating || item.quantity >= maxAllowed}
                          onClick={() =>
                            onUpdateQuantity(
                              item.variantId,
                              Math.min(maxAllowed, item.quantity + 1)
                            )
                          }
                          className="w-6 h-6 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-white transition-colors cursor-pointer disabled:opacity-40"
                          aria-label="Tambah jumlah"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary & Navigation to /cart or /checkout */}
        {isAuthenticated && items.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-[#EAEAEA] bg-[#F8F9FA] space-y-3.5">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[#52525B]">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#1E3A2B]" />
                  <span>Estimasi Berat Tagih Kargo</span>
                </span>
                <span className="font-bold text-[#18181B]">
                  {summary.totalChargeableWeightKg} kg
                </span>
              </div>

              <div className="flex items-center justify-between text-[#52525B]">
                <span>Subtotal Produk</span>
                <span className="font-semibold text-[#18181B]">
                  {formatRupiah(summary.subtotal)}
                </span>
              </div>

              {summary.assemblyTotal > 0 && (
                <div className="flex items-center justify-between text-[#1E3A2B]">
                  <span>Jasa Perakitan Teknisi</span>
                  <span className="font-semibold">
                    +{formatRupiah(summary.assemblyTotal)}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-[#EAEAEA] flex items-baseline justify-between">
                <span className="font-bold text-sm text-[#18181B]">
                  Estimasi Total
                </span>
                <span className="font-extrabold text-base text-[#1E3A2B]">
                  {formatRupiah(summary.estimatedTotalBeforeShipping)}
                </span>
              </div>
              <p className="text-[11px] text-[#71717A] flex items-center gap-1">
                <Lock className="w-3 h-3 text-[#7A907C] shrink-0" />
                <span>
                  Ongkir kargo volumetrik &amp; pembayaran Midtrans dihitung
                  aman di halaman Checkout.
                </span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={onClose}
                className="py-2.5 px-3 rounded-full border border-[#1E3A2B] text-[#1E3A2B] hover:bg-[#1E3A2B]/5 font-bold text-xs text-center transition-colors"
              >
                Lihat Keranjang
              </Link>
              <Link
                href="/checkout"
                onClick={onClose}
                className="py-2.5 px-3 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
