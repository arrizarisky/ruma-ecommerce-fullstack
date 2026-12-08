'use client';

import Link from 'next/link';
import {
  ArrowRightIcon,
  CartBagIcon,
  CloseIcon,
  HeartIcon,
  LogInIcon,
  SpinnerIcon,
  TrashDeleteIcon,
} from '@/components/ui/RumaIcons';
import { useCart } from '@/components/checkout/CartContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDimensions, formatRupiah } from '@/lib/formatters';
import type { WishlistItemWithProduct } from '@/types/catalog';

interface WishlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  items: WishlistItemWithProduct[];
  onRemoveWishlist: (productId: string) => void;
}

export function WishlistModal({
  isOpen,
  onClose,
  isAuthenticated,
  isLoading,
  items,
  onRemoveWishlist,
}: WishlistModalProps) {
  const { addItem, mutatingVariantIds } = useCart();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist Produk Favorit"
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl max-h-[85vh] flex flex-col overflow-hidden border border-[#F3F4F6]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#F3F4F6] flex items-center justify-between bg-[#FCFBF8]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FFFBEB] text-[#DB9558] flex items-center justify-center">
              <HeartIcon filled className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A241E]">
                Wishlist Produk Favorit
              </h2>
              <p className="text-xs text-[#6B7280]">
                {isAuthenticated
                  ? `${items.length} furnitur tersimpan di akun Anda`
                  : 'Masuk untuk menyinkronkan wishlist antar perangkat'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal wishlist"
            className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {!isAuthenticated ? (
            <div className="text-center py-10 space-y-3">
              <HeartIcon className="w-12 h-12 text-[#D1D5DB] mx-auto" />
              <div className="text-sm font-bold text-[#1A241E]">
                Simpan Furnitur Favorit ke Akun Anda
              </div>
              <p className="text-xs text-[#6B7280] max-w-sm mx-auto leading-relaxed">
                Wishlist terhubung aman ke akun RUMA agar dapat diakses dari HP
                maupun laptop Anda.
              </p>
              <div className="pt-2 flex items-center justify-center gap-2.5">
                <Link
                  href="/login?next=/wishlist"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1A241E] text-white text-xs font-bold hover:bg-[#1A241E]/90 transition-colors"
                >
                  <LogInIcon className="w-3.5 h-3.5" />
                  <span>Masuk Akun</span>
                </Link>
                <Link
                  href="/catalog"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-[#E5E7EB] text-xs font-semibold text-[#1A241E] hover:bg-[#FCFBF8] transition-colors"
                >
                  Jelajahi Katalog
                </Link>
              </div>
            </div>
          ) : isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-[#6B7280]">
              <SpinnerIcon className="w-6 h-6 animate-spin text-[#DB9558]" />
              <span>Memuat wishlist tersimpan...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <HeartIcon className="w-12 h-12 text-[#D1D5DB] mx-auto" />
              <div className="text-sm font-bold text-[#1A241E]">
                Belum ada produk di Wishlist
              </div>
              <p className="text-xs text-[#6B7280] max-w-xs mx-auto leading-relaxed">
                Klik ikon hati pada produk furnitur hemat ruang yang Anda sukai
                untuk menyimpannya di sini.
              </p>
              <Link
                href="/catalog"
                onClick={onClose}
                className="inline-block px-5 py-2.5 rounded-xl bg-[#97A87A] text-white text-xs font-semibold hover:bg-[#7A8B5E] transition-colors"
              >
                Jelajahi Produk
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const product = item.product;
                const variant = product.defaultVariant;
                const detailHref = `/products/${product.slug}?variant=${encodeURIComponent(
                  variant.sku
                )}`;

                return (
                  <div
                    key={product.id}
                    className="p-3 rounded-xl border border-[#F3F4F6] flex items-center justify-between gap-3 hover:bg-[#FAFAF7] transition-colors"
                  >
                    <Link
                      href={detailHref}
                      onClick={onClose}
                      className="flex items-center gap-3 flex-1 min-w-0"
                    >
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#F3F4F6] shrink-0 relative border border-[#F3F4F6]">
                        <ImageWithSkeleton
                          src={variant.imageUrl}
                          alt={product.name}
                          objectFit="cover"
                          sizes="56px"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-[#1A241E] truncate hover:text-[#DB9558]">
                          {product.name}
                        </div>
                        <div className="text-[10px] text-[#6B7280] font-mono">
                          {formatDimensions({
                            length: variant.lengthCm,
                            width: variant.widthCm,
                            height: variant.heightCm,
                          })}
                        </div>
                        <div className="text-xs font-bold text-[#DB9558] mt-0.5">
                          {formatRupiah(variant.price)}
                        </div>
                      </div>
                    </Link>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={
                          variant.stock <= 0 ||
                          mutatingVariantIds.includes(variant.id)
                        }
                        onClick={async () => {
                          const res = await addItem({
                            variantId: variant.id,
                            quantity: 1,
                            includeAssembly: false,
                            productName: product.name,
                          });
                          if (res.ok || res.redirectedToLogin) {
                            onClose();
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#1A241E] text-white text-xs font-semibold hover:bg-[#1A241E]/90 flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <CartBagIcon className="w-3 h-3 text-[#DB9558]" />
                        <span className="hidden sm:inline">
                          {variant.stock <= 0 ? 'Habis' : 'Beli'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveWishlist(product.id)}
                        className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Hapus dari wishlist"
                        aria-label={`Hapus ${product.name} dari wishlist`}
                      >
                        <TrashDeleteIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#F3F4F6] bg-[#FCFBF8] flex items-center justify-between gap-3">
          <Link
            href="/wishlist"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A241E] hover:underline"
          >
            <span>Lihat Halaman Wishlist Penuh</span>
            <ArrowRightIcon className="w-3.5 h-3.5 text-[#DB9558]" />
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#1A241E] text-white text-xs font-semibold hover:bg-[#1A241E]/90 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
