'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftIcon,
  CartBagIcon,
  CheckIcon,
  CloseIcon,
  HeartIcon,
  LogInIcon,
  MoodboardIcon,
  SparkleBadgeIcon,
} from '@/components/ui/RumaIcons';
import { useCart } from '@/components/checkout/CartContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate, formatDimensions, formatRupiah } from '@/lib/formatters';
import type { WishlistItemWithProduct } from '@/types/catalog';
import { useWishlist } from './WishlistContext';

interface WishlistViewProps {
  initialItems: WishlistItemWithProduct[];
  isAuthenticated: boolean;
}

function formatUsd(idr: number): string {
  return `$${(idr / 15000).toFixed(2)}`;
}

export function WishlistView({
  initialItems,
  isAuthenticated,
}: WishlistViewProps) {
  const {
    wishlistItems,
    hydrateItems,
    removeWishlist,
    clearWishlist,
  } = useWishlist();
  const { addItem, addItemsBatch, mutatingVariantIds } = useCart();

  const [displayCurrency, setDisplayCurrency] = useState<'IDR' | 'USD'>('IDR');
  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      hydrateItems(initialItems);
    }
  }, [hydrateItems, initialItems, isAuthenticated]);

  const items = wishlistItems ?? initialItems;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined' || !navigator.clipboard) return;
    void navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    showToast('Tautan halaman Wishlist berhasil disalin.');
    setTimeout(() => setCopiedLink(false), 2600);
  };

  const handleAddAllToCart = async () => {
    const available = items
      .filter((item) => item.product.defaultVariant.stock > 0)
      .map((item) => ({
        variantId: item.product.defaultVariant.id,
        quantity: 1,
        includeAssembly: false,
        productName: item.product.name,
      }));
    await addItemsBatch(available, {
      label: `${available.length} produk favorit`,
      redirectToCart: true,
    });
  };

  return (
    <div className="w-full bg-[#FAFAF7] min-h-screen">
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-[#1A241E] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs sm:text-sm font-semibold border border-[#1F2937] animate-in fade-in slide-in-from-top-3 max-w-sm">
          <CheckIcon className="w-4 h-4 text-[#97A87A] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 sm:space-y-8">
        {/* Top Breadcrumb & Currency Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/catalog"
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl border border-[#E5E7EB] hover:bg-white text-[#4B5563] font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5" />
              <span>Kembali ke Belanja</span>
            </Link>
            <div className="h-4 w-px bg-[#D1D5DB] hidden sm:block" />
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A241E] tracking-tight flex items-center gap-2">
              <span>Wishlist Saya</span>
              <span className="text-xs font-normal text-[#6B7280] bg-[#F3F4F6] px-2.5 py-0.5 rounded-full">
                {items.length} Barang
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs text-[#6B7280] font-medium">Mata Uang:</span>
            <div className="flex items-center bg-[#F3F4F6] p-1 rounded-xl text-xs font-semibold text-[#4B5563]">
              <button
                type="button"
                onClick={() => setDisplayCurrency('IDR')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  displayCurrency === 'IDR'
                    ? 'bg-white text-[#1A241E] shadow-2xs font-bold'
                    : 'hover:text-[#1A241E]'
                }`}
              >
                IDR (Rp)
              </button>
              <button
                type="button"
                onClick={() => setDisplayCurrency('USD')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  displayCurrency === 'USD'
                    ? 'bg-white text-[#1A241E] shadow-2xs font-bold'
                    : 'hover:text-[#1A241E]'
                }`}
              >
                USD ($)
              </button>
            </div>
          </div>
        </div>

        {/* Unauthenticated Guest State */}
        {!isAuthenticated ? (
          <div className="bg-white rounded-3xl border border-[#F3F4F6] p-10 sm:p-14 text-center space-y-4 shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-[#FFFBEB] text-[#DB9558] flex items-center justify-center mx-auto">
              <HeartIcon filled className="w-7 h-7" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1A241E]">
              Masuk untuk Mengakses Wishlist Tersimpan
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] max-w-md mx-auto leading-relaxed">
              Setiap furnitur yang Anda simpan di Wishlist tersinkronisasi aman
              di akun RUMA Anda. Masuk sekarang untuk melihat atau mengelola daftar
              favorit Anda.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/login?next=/wishlist"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs sm:text-sm transition-colors shadow-xs"
              >
                <LogInIcon className="w-4 h-4" />
                <span>Masuk Akun RUMA</span>
              </Link>
              <Link
                href="/catalog"
                className="px-6 py-3 rounded-full border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#1A241E] font-semibold text-xs sm:text-sm transition-colors"
              >
                Jelajahi Katalog
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#F3F4F6] p-10 sm:p-14 text-center space-y-4 shadow-2xs">
            <HeartIcon className="w-12 h-12 text-[#D1D5DB] mx-auto" />
            <h2 className="text-lg sm:text-xl font-bold text-[#1A241E]">
              Wishlist Anda Masih Kosong
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] max-w-md mx-auto leading-relaxed">
              Simpan furnitur hemat ruang favorit Anda dari katalog atau halaman
              detail produk untuk membandingkan ukuran dan menatanya di Moodboard
              2D.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/catalog"
                className="px-6 py-3 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs sm:text-sm transition-colors shadow-xs"
              >
                Jelajahi Katalog Furnitur
              </Link>
              <Link
                href="/moodboard"
                className="px-6 py-3 rounded-full border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#1A241E] font-semibold text-xs sm:text-sm transition-colors inline-flex items-center gap-1.5"
              >
                <MoodboardIcon className="w-4 h-4 text-[#97A87A]" />
                <span>Coba Moodboard 2D</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Golden Amber Table Header */}
            <div className="bg-[#FCF9EA] border border-[#FDE68A] rounded-xl sm:rounded-2xl px-6 sm:px-8 py-3.5 sm:py-4 shadow-xs">
              <div className="grid grid-cols-12 gap-4 items-center text-xs sm:text-sm font-bold text-[#1A241E]">
                <div className="col-span-12 md:col-span-5 pl-1 sm:pl-8">
                  Product
                </div>
                <div className="hidden md:block md:col-span-2 text-left">
                  Price
                </div>
                <div className="hidden md:block md:col-span-2 text-left">
                  Date Added
                </div>
                <div className="hidden md:block md:col-span-3 text-left pl-2">
                  Stock Status
                </div>
              </div>
            </div>

            {/* Wishlist Rows */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#F3F4F6] shadow-2xs divide-y divide-[#F3F4F6] overflow-hidden">
              {items.map((item) => {
                const product = item.product;
                const variant = product.defaultVariant;
                const priceIdr = variant.price;
                const displayPrice =
                  displayCurrency === 'USD'
                    ? formatUsd(priceIdr)
                    : formatRupiah(priceIdr);
                const detailHref = `/products/${product.slug}?variant=${encodeURIComponent(
                  variant.sku
                )}`;

                const stockBadge =
                  variant.stock <= 0
                    ? { label: 'Habis', color: 'text-red-600' }
                    : variant.stock <= 3
                      ? {
                          label: `Sisa ${variant.stock} Unit`,
                          color: 'text-[#DB9558]',
                        }
                      : { label: 'In Stock', color: 'text-[#047857]' };

                return (
                  <div
                    key={item.productId}
                    className="px-4 sm:px-8 py-5 sm:py-6 transition-colors hover:bg-[#FCFBF8] group"
                  >
                    {/* Desktop Grid */}
                    <div className="hidden md:grid grid-cols-12 gap-4 items-center">
                      <div className="col-span-5 flex items-center gap-3 sm:gap-4 min-w-0">
                        <button
                          type="button"
                          onClick={() => void removeWishlist(product.id)}
                          className="p-1.5 text-[#9CA3AF] hover:text-[#1A241E] hover:bg-[#F3F4F6] rounded-lg transition-colors cursor-pointer shrink-0"
                          title="Hapus dari wishlist"
                          aria-label={`Hapus ${product.name} dari wishlist`}
                        >
                          <CloseIcon className="w-4 h-4 text-[#4B5563]" />
                        </button>

                        <Link
                          href={detailHref}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#F3F4F6] border border-[#F3F4F6] p-2 flex items-center justify-center shrink-0 overflow-hidden relative"
                        >
                          <ImageWithSkeleton
                            src={variant.imageUrl}
                            alt={product.name}
                            objectFit="cover"
                            sizes="80px"
                            className="transition-transform group-hover:scale-105 duration-200 rounded-xl"
                            containerClassName="rounded-xl"
                          />
                        </Link>

                        <div className="min-w-0 pr-2">
                          <Link href={detailHref}>
                            <h2 className="font-bold text-sm sm:text-base text-[#1A241E] truncate hover:text-[#DB9558]">
                              {product.name}
                            </h2>
                          </Link>
                          <p className="text-xs text-[#6B7280] mt-1 font-normal">
                            Color:{' '}
                            <span className="text-[#4B5563]">
                              {variant.colorName}
                            </span>{' '}
                            •{' '}
                            <span className="font-mono">
                              {formatDimensions({
                                length: variant.lengthCm,
                                width: variant.widthCm,
                                height: variant.heightCm,
                              })}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="col-span-2">
                        <span className="font-bold text-sm sm:text-base text-[#1A241E]">
                          {displayPrice}
                        </span>
                      </div>

                      <div className="col-span-2">
                        <span className="text-xs sm:text-sm text-[#4B5563] font-normal">
                          {formatDate(item.createdAt)}
                        </span>
                      </div>

                      <div className="col-span-1 pl-2">
                        <span
                          className={`text-xs sm:text-sm font-semibold ${stockBadge.color}`}
                        >
                          {stockBadge.label}
                        </span>
                      </div>

                      <div className="col-span-2 text-right">
                        <button
                          type="button"
                          disabled={
                            variant.stock <= 0 ||
                            mutatingVariantIds.includes(variant.id)
                          }
                          onClick={() =>
                            void addItem({
                              variantId: variant.id,
                              quantity: 1,
                              includeAssembly: false,
                              productName: product.name,
                            })
                          }
                          className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs sm:text-sm transition-all shadow-xs active:scale-95 cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                          {variant.stock <= 0 ? 'Stok Habis' : 'Add to Cart'}
                        </button>
                      </div>
                    </div>

                    {/* Mobile Layout */}
                    <div className="flex md:hidden flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          href={detailHref}
                          className="flex items-center gap-3 min-w-0"
                        >
                          <div className="w-16 h-16 rounded-xl bg-[#F3F4F6] border border-[#F3F4F6] p-1.5 shrink-0 relative overflow-hidden">
                            <ImageWithSkeleton
                              src={variant.imageUrl}
                              alt={product.name}
                              objectFit="cover"
                              sizes="64px"
                              containerClassName="rounded-lg"
                            />
                          </div>
                          <div className="min-w-0">
                            <h2 className="font-bold text-sm text-[#1A241E] leading-snug line-clamp-2">
                              {product.name}
                            </h2>
                            <p className="text-xs text-[#6B7280] mt-0.5">
                              Color: {variant.colorName}
                            </p>
                            <div className="text-xs font-bold text-[#1A241E] mt-1">
                              {displayPrice}
                            </div>
                          </div>
                        </Link>

                        <button
                          type="button"
                          onClick={() => void removeWishlist(product.id)}
                          className="p-1 text-[#9CA3AF] hover:text-[#1A241E] cursor-pointer shrink-0"
                          title="Hapus"
                          aria-label={`Hapus ${product.name}`}
                        >
                          <CloseIcon className="w-4 h-4 text-[#4B5563]" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#F3F4F6] text-xs">
                        <span className="text-[#6B7280]">
                          Ditambahkan: {formatDate(item.createdAt)}
                        </span>
                        <span className={`font-semibold ${stockBadge.color}`}>
                          {stockBadge.label}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={
                          variant.stock <= 0 ||
                          mutatingVariantIds.includes(variant.id)
                        }
                        onClick={() =>
                          void addItem({
                            variantId: variant.id,
                            quantity: 1,
                            includeAssembly: false,
                            productName: product.name,
                          })
                        }
                        className="w-full py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs transition-all shadow-xs active:scale-95 cursor-pointer text-center disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        {variant.stock <= 0 ? 'Stok Habis' : 'Add to Cart'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Action & Sharing Bar */}
            <div className="pt-2 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="underline font-medium text-xs sm:text-sm text-[#1A241E]">
                  Wishlist link:
                </span>
                <input
                  type="text"
                  readOnly
                  value="/wishlist"
                  aria-label="Tautan Wishlist"
                  className="w-48 sm:w-60 py-2 px-4 rounded-full border border-[#E5E7EB] text-xs sm:text-sm text-[#4B5563] bg-white shadow-2xs focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="py-2.5 px-6 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs sm:text-sm transition-all shadow-xs active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  {copiedLink ? 'Copied!' : 'Copy Link'}
                </button>
              </div>

              <div className="flex items-center gap-6 sm:gap-8 self-end lg:self-auto">
                <button
                  type="button"
                  onClick={() => void clearWishlist()}
                  className="underline font-semibold text-xs sm:text-sm text-[#1A241E] hover:text-red-600 transition-colors cursor-pointer"
                >
                  Clear Wishlist
                </button>

                <button
                  type="button"
                  onClick={() => void handleAddAllToCart()}
                  className="py-2.5 px-7 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs sm:text-sm transition-all shadow-xs active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  Add All to Cart
                </button>
              </div>
            </div>
          </>
        )}

        {/* RUMA Services Callout */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#F3F4F6] p-5 sm:p-6 shadow-2xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#1A241E] flex items-center gap-2">
                <SparkleBadgeIcon className="w-4 h-4 text-[#DB9558]" />
                <span>Simpanan Furnitur Terproteksi &amp; Konsultasi Tata Ruang</span>
              </h3>
              <p className="text-xs text-[#6B7280] max-w-2xl leading-relaxed">
                Produk di wishlist Anda dapat langsung diuji ukuran di ruangan
                melalui fitur AR atau disandingkan di Moodboard 2D Ruma.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                href="/catalog"
                className="py-2 px-4 rounded-xl border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#1A241E] font-semibold text-xs transition-colors"
              >
                Lihat Katalog Lainnya
              </Link>
              <Link
                href="/cart"
                className="py-2 px-4 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
              >
                <CartBagIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                <span>Lihat Keranjang Belanja</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
