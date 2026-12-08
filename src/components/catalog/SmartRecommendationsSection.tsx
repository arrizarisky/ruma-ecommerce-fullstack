'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRightIcon,
  CartBagIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  MaximizeIcon,
  RulerDimensionIcon,
  SparkleBadgeIcon,
  StarRatingIcon,
} from '@/components/ui/RumaIcons';
import { useWishlist } from '@/components/account/WishlistContext';
import { useCart } from '@/components/checkout/CartContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatRupiah } from '@/lib/formatters';
import type { ScoredRecommendation } from '@/types/catalog';

interface SmartRecommendationsSectionProps {
  recommendations: ScoredRecommendation[];
}

export function SmartRecommendationsSection({
  recommendations,
}: SmartRecommendationsSectionProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addItem, mutatingVariantIds } = useCart();
  const [activeFilterTab, setActiveFilterTab] = useState<
    'all' | 'compact' | 'bestseller' | 'office'
  >('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const filteredRecommendations = useMemo(() => {
    if (activeFilterTab === 'compact') {
      return recommendations.filter((r) => r.product.isSpaceSaver);
    }
    if (activeFilterTab === 'bestseller') {
      return recommendations.filter((r) => r.product.isBestSeller);
    }
    if (activeFilterTab === 'office') {
      return recommendations.filter(
        (r) =>
          r.product.roomType === 'Office' ||
          r.product.roomType === 'Living Room'
      );
    }
    return recommendations;
  }, [recommendations, activeFilterTab]);

  const totalItems = filteredRecommendations.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredRecommendations.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  return (
    <section
      id="rekomendasi-cerdas-section"
      className="py-7 sm:py-12 md:py-24 px-3 sm:px-6 md:px-8 lg:px-12 max-w-7xl mx-auto bg-white border-b border-[#F3F4F6] scroll-mt-20"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 md:gap-6 mb-4 md:mb-10">
        <div className="space-y-1.5 md:space-y-3 max-w-2xl">
          <h2 className="text-lg sm:text-2xl md:text-4xl lg:text-5xl font-black text-[#1A241E] tracking-tight">
            Furnitur Pelengkap{' '}
            <span className="text-[#DB9558]">Pilihan Cerdas</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed line-clamp-2 md:line-clamp-none">
            Kurasi cerdas dari koleksi RUMA berdasarkan keselarasan ruangan,
            fungsi ganda, dan proporsi dimensi untuk hunian kompak.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/catalog"
            className="inline-flex items-center gap-1.5 md:gap-2 px-3.5 py-2 md:px-5 md:py-2.5 rounded-full bg-white hover:bg-[#FCFBF8] border border-[#E5E7EB] text-xs md:text-sm font-bold text-[#1A241E] shadow-xs transition-all"
          >
            <span>Jelajahi Semua Furnitur</span>
            <ArrowRightIcon className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#DB9558]" />
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 md:gap-3 overflow-x-auto pb-2 mb-5 md:mb-8 no-scrollbar">
        {[
          { id: 'all', label: 'Semua Rekomendasi' },
          { id: 'compact', label: 'Khusus Hemat Ruang' },
          { id: 'bestseller', label: 'Terlaris Pilihan' },
          { id: 'office', label: 'Harmoni Studio & Kerja' },
        ].map((tab) => {
          const isActive = activeFilterTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveFilterTab(
                  tab.id as 'all' | 'compact' | 'bestseller' | 'office'
                );
                setCurrentPage(1);
              }}
              className={`px-3.5 py-2 md:px-5 md:py-2.5 rounded-full text-xs md:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-[#1A241E] text-white shadow-xs'
                  : 'bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#4B5563] hover:text-[#1A241E]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {currentItems.length === 0 ? (
        <div className="bg-[#FCFBF8] rounded-3xl p-8 md:p-12 text-center border border-[#F3F4F6] space-y-4 max-w-md mx-auto my-8">
          <SparkleBadgeIcon className="w-10 h-10 text-[#DB9558] mx-auto" />
          <h3 className="text-base font-bold text-[#1A241E]">
            Belum Ada Rekomendasi di Tab Ini
          </h3>
          <button
            type="button"
            onClick={() => {
              setActiveFilterTab('all');
              setCurrentPage(1);
            }}
            className="px-5 py-2.5 rounded-full bg-[#1A241E] text-white text-xs font-bold hover:bg-[#1A241E]/90 transition-colors cursor-pointer shadow-xs"
          >
            Lihat Semua Rekomendasi
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:gap-7 lg:grid-cols-3">
          {currentItems.map(({ product, matchPercent, reason }) => {
            const detailHref = `/products/${product.slug}`;
            const currentPrice = product.defaultVariant.price;
            const wishlisted = isWishlisted(product.id);

            return (
              <div
                key={`smart-rec-${product.id}`}
                className="group bg-[#FCFBF8] rounded-2xl md:rounded-3xl p-2.5 sm:p-4 md:p-5 border border-[#F3F4F6] hover:border-[#E5E7EB] hover:shadow-md transition-all duration-300 flex flex-col justify-between relative"
              >
                {/* Upper Image Box */}
                <div className="relative aspect-square md:aspect-[4/3] rounded-xl md:rounded-2xl overflow-hidden bg-white flex items-center justify-center p-1.5 md:p-3 mb-2 md:mb-3.5 shadow-xs">
                  <div className="absolute top-2 left-2 md:top-2.5 md:left-2.5 z-10 flex flex-col gap-1 pointer-events-none">
                    <span className="px-2 py-0.5 md:px-2.5 md:py-1 rounded-full bg-[#1A241E] text-white text-[10px] md:text-[11px] font-bold tracking-tight shadow-xs flex items-center gap-1 whitespace-nowrap">
                      <SparkleBadgeIcon className="w-2.5 h-2.5 md:w-3 md:h-3 text-[#DB9558]" />
                      <span>{matchPercent}% Cocok</span>
                    </span>
                  </div>

                  {/* Top Right Action Stack */}
                  <div className="absolute top-2 right-2 md:top-2.5 md:right-2.5 flex flex-col gap-1 md:gap-1.5 z-10">
                    <button
                      type="button"
                      onClick={() => void toggleWishlist(product)}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs border hover:scale-105 ${
                        wishlisted
                          ? 'bg-red-50 text-red-500 border-red-200'
                          : 'bg-white text-[#1A241E] hover:text-red-500 border-[#F3F4F6]'
                      }`}
                      title={wishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
                      aria-label={wishlisted ? `Hapus ${product.name}` : `Simpan ${product.name}`}
                    >
                      <HeartIcon filled={wishlisted} className={`w-3.5 h-3.5 ${wishlisted ? 'text-red-500' : ''}`} />
                    </button>

                    <Link
                      href={detailHref}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#1A241E] hover:text-[#DB9558] hover:scale-105 flex items-center justify-center transition-all shadow-xs border border-[#F3F4F6]"
                      title="Lihat Detail Produk"
                      aria-label={`Detail ${product.name}`}
                    >
                      <MaximizeIcon className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      disabled={
                        product.defaultVariant.stock <= 0 ||
                        mutatingVariantIds.includes(product.defaultVariant.id)
                      }
                      onClick={() =>
                        void addItem({
                          variantId: product.defaultVariant.id,
                          quantity: 1,
                          includeAssembly: false,
                          productName: product.name,
                        })
                      }
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#1A241E] hover:text-[#DB9558] hover:scale-105 flex items-center justify-center transition-all cursor-pointer shadow-xs border border-[#F3F4F6] disabled:opacity-45 disabled:cursor-not-allowed"
                      title="Tambah ke Keranjang"
                      aria-label={`Tambah ${product.name} ke keranjang`}
                    >
                      <CartBagIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <Link href={detailHref} className="block w-full h-full">
                    <ImageWithSkeleton
                      src={product.defaultVariant.imageUrl}
                      alt={product.name}
                      objectFit="cover"
                      sizes="(max-width: 640px) 48vw, (max-width: 1024px) 50vw, 33vw"
                      className="group-hover:scale-105 transition-transform duration-500"
                      containerClassName="rounded-lg md:rounded-xl"
                    />
                  </Link>
                </div>

                {/* Reason Banner */}
                <div className="mb-2 md:mb-3 px-2 py-1 md:px-2.5 md:py-1.5 rounded-lg md:rounded-xl bg-white/90 border border-[#F3F4F6] text-[10px] md:text-[11px] text-[#4B5563] flex items-start gap-1 md:gap-1.5 leading-snug">
                  <span className="text-[#DB9558] font-bold shrink-0">
                    <SparkleBadgeIcon className="w-3 h-3 md:w-3.5 md:h-3.5 mt-0.5" />
                  </span>
                  <span className="line-clamp-2">{reason}</span>
                </div>

                {/* Product Metadata & Title */}
                <div className="space-y-1 md:space-y-1.5 px-0.5">
                  <div className="flex items-center justify-between gap-1 text-[10px] md:text-xs text-[#6B7280]">
                    <span className="font-semibold truncate">
                      {product.categoryName}
                      <span className="hidden sm:inline">
                        {' '}
                        • {product.roomType ?? 'Ruang Fleksibel'}
                      </span>
                    </span>
                    <div className="flex items-center gap-0.5 md:gap-1 text-[#1A241E] font-bold shrink-0">
                      <StarRatingIcon filled className="w-3 h-3 md:w-3.5 md:h-3.5 text-[#F59E0B]" />
                      <span>
                        {product.rating !== null && product.reviewCount > 0
                          ? product.rating.toFixed(1)
                          : 'Baru'}
                      </span>
                    </div>
                  </div>

                  <Link href={detailHref}>
                    <h3 className="font-black text-xs sm:text-sm md:text-base text-[#1A241E] tracking-tight group-hover:text-[#DB9558] transition-colors line-clamp-2 md:line-clamp-1 leading-snug">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="inline-flex items-center gap-1 text-[10px] md:text-[11px] text-[#6B7280] font-mono">
                    <RulerDimensionIcon className="w-2.5 h-2.5 md:w-3 md:h-3 text-[#97A87A] shrink-0" />
                    <span>
                      {product.dimensions.length}×{product.dimensions.width}×
                      {product.dimensions.height} cm
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-1 pt-1 border-t border-[#F3F4F6] flex-wrap">
                    <span className="font-black text-sm sm:text-base text-[#1A241E]">
                      {formatRupiah(currentPrice)}
                    </span>
                    {product.originalPrice &&
                      product.originalPrice > currentPrice && (
                        <span className="text-[10px] md:text-[11px] text-[#9CA3AF] line-through">
                          {formatRupiah(product.originalPrice)}
                        </span>
                      )}
                  </div>
                </div>

                {/* Bottom Action Button */}
                <div className="pt-2 mt-2 md:pt-3 md:mt-3 border-t border-[#F3F4F6]">
                  <Link
                    href={detailHref}
                    className="w-full py-1.5 md:py-2.5 rounded-full bg-white hover:bg-[#1A241E] text-[#1A241E] hover:text-white border border-[#E5E7EB] hover:border-[#1A241E] text-[11px] md:text-xs font-bold transition-all flex items-center justify-center gap-1 md:gap-1.5 shadow-xs"
                  >
                    <span>Lihat Spesifikasi</span>
                    <ArrowRightIcon className="w-3 h-3 md:w-3.5 md:h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pt-6 md:pt-12 flex flex-col sm:flex-row items-center justify-between gap-3 md:gap-4 border-t border-[#F3F4F6] mt-6 md:mt-10">
          <div className="text-xs text-[#6B7280] font-medium">
            Menampilkan{' '}
            <strong className="text-[#1A241E]">
              {startIndex + 1} -{' '}
              {Math.min(startIndex + itemsPerPage, totalItems)}
            </strong>{' '}
            dari <strong className="text-[#1A241E]">{totalItems}</strong> produk
            rekomendasi cerdas
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                currentPage === 1
                  ? 'text-[#D1D5DB] bg-[#F3F4F6] cursor-not-allowed'
                  : 'text-[#1A241E] bg-white border border-[#E5E7EB] hover:bg-[#FCFBF8] shadow-xs cursor-pointer'
              }`}
              aria-label="Halaman Sebelumnya"
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }).map((_, index) => {
              const pageNum = index + 1;
              const isActive = currentPage === pageNum;
              return (
                <button
                  key={`page-rec-${pageNum}`}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1A241E] text-white font-black shadow-xs ring-2 ring-[#DB9558]/40'
                      : 'text-[#4B5563] bg-white border border-[#E5E7EB] hover:text-[#1A241E] hover:bg-[#FCFBF8]'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                currentPage === totalPages
                  ? 'text-[#D1D5DB] bg-[#F3F4F6] cursor-not-allowed'
                  : 'text-[#1A241E] bg-white border border-[#E5E7EB] hover:bg-[#FCFBF8] shadow-xs cursor-pointer'
              }`}
              aria-label="Halaman Selanjutnya"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
