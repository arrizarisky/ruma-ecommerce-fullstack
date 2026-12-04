'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  Ruler,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { useWishlist } from '@/components/account/WishlistContext';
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
  const [activeFilterTab, setActiveFilterTab] = useState<
    'all' | 'compact' | 'bestseller' | 'office'
  >('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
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

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  return (
    <section
      id="rekomendasi-cerdas-section"
      className="py-16 sm:py-24 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto border-b border-gray-100 scroll-mt-20"
    >
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-gray-900 text-white text-xs sm:text-sm font-bold px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2.5 animate-in fade-in slide-in-from-top-2 duration-200 max-w-sm">
          <div className="w-5 h-5 rounded-full bg-[#1E3A2B] flex items-center justify-center text-white shrink-0">
            <Check className="w-3 h-3 stroke-3" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
        <div className="space-y-3 max-w-2xl">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight">
            Furnitur Pelengkap{' '}
            <span className="text-[#1E3A2B]">Pilihan Cerdas</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
            Kurasi cerdas dari katalog PostgreSQL RUMA berdasarkan keselarasan
            ruangan, fungsi ganda, dan proporsi dimensi untuk hunian kompak.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-gray-100 border border-gray-200 text-xs sm:text-sm font-bold text-gray-900 shadow-xs transition-all"
          >
            <span>Jelajahi Semua Furnitur</span>
            <ArrowRight className="w-4 h-4 text-[#1E3A2B]" />
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-2 mb-8">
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
              className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-gray-900 text-white shadow-xs'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {currentItems.length === 0 ? (
        <div className="bg-gray-50 rounded-3xl p-12 text-center border border-gray-100 space-y-4 max-w-md mx-auto my-8">
          <Sparkles className="w-10 h-10 text-[#F6A925] mx-auto" />
          <h3 className="text-base font-bold text-gray-900">
            Belum Ada Rekomendasi di Tab Ini
          </h3>
          <button
            type="button"
            onClick={() => {
              setActiveFilterTab('all');
              setCurrentPage(1);
            }}
            className="px-5 py-2.5 rounded-full bg-[#1E3A2B] text-white text-xs font-bold hover:bg-[#152a1f] transition-colors cursor-pointer shadow-xs"
          >
            Lihat Semua Rekomendasi
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {currentItems.map(({ product, matchPercent, reason }) => {
            const detailHref = `/products/${product.slug}`;
            const currentPrice = product.defaultVariant.price;
            const wishlisted = isWishlisted(product.id);

            return (
              <div
                key={`smart-rec-${product.id}`}
                className="group bg-[#F6F7F9] rounded-3xl p-4 sm:p-5 border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all duration-300 flex flex-col justify-between relative"
              >
                {/* Upper Image Box */}
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-white flex items-center justify-center p-3 mb-3.5 shadow-xs">
                  <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 pointer-events-none">
                    <span className="px-2.5 py-1 rounded-full bg-[#1E3A2B] text-white text-[11px] font-bold tracking-tight shadow-xs flex items-center gap-1 whitespace-nowrap">
                      <Sparkles className="w-3 h-3 text-[#F6A925] fill-[#F6A925]" />
                      <span>{matchPercent}% Cocok</span>
                    </span>
                  </div>

                  {/* Top Right Action Stack */}
                  <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
                    <button
                      type="button"
                      onClick={() => void toggleWishlist(product)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs border hover:scale-105 ${
                        wishlisted
                          ? 'bg-red-50 text-red-500 border-red-200'
                          : 'bg-white text-gray-900 hover:text-red-500 border-gray-100'
                      }`}
                      title={wishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
                      aria-label={wishlisted ? `Hapus ${product.name}` : `Simpan ${product.name}`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                    </button>

                    <Link
                      href={detailHref}
                      className="w-8 h-8 rounded-full bg-white text-gray-900 hover:text-[#1E3A2B] hover:scale-105 flex items-center justify-center transition-all shadow-xs border border-gray-100"
                      title="Lihat Detail Produk"
                      aria-label={`Detail ${product.name}`}
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() =>
                        showToast(
                          `Keranjang belanja terintegrasi aktif di Fase 3.`
                        )
                      }
                      className="w-8 h-8 rounded-full bg-white text-gray-900 hover:text-[#F6A925] hover:scale-105 flex items-center justify-center transition-all cursor-pointer shadow-xs border border-gray-100"
                      title="Tambah ke Keranjang"
                      aria-label={`Tambah ${product.name} ke keranjang`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <Link href={detailHref} className="block w-full h-full">
                    <ImageWithSkeleton
                      src={product.defaultVariant.imageUrl}
                      alt={product.name}
                      objectFit="cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="group-hover:scale-105 transition-transform duration-500"
                      containerClassName="rounded-xl"
                    />
                  </Link>
                </div>

                {/* Reason Banner */}
                <div className="mb-3 px-2.5 py-1.5 rounded-xl bg-white/90 border border-gray-200/70 text-[11px] text-gray-600 flex items-start gap-1.5 leading-snug">
                  <span className="text-[#F6A925] font-bold shrink-0">
                    <Sparkles className="w-3.5 h-3.5 mt-0.5" />
                  </span>
                  <span className="line-clamp-2">{reason}</span>
                </div>

                {/* Product Metadata & Title */}
                <div className="space-y-1.5 px-0.5">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="font-semibold truncate">
                      {product.categoryName} •{' '}
                      {product.roomType ?? 'Ruang Fleksibel'}
                    </span>
                    <div className="flex items-center gap-1 text-gray-900 font-bold shrink-0">
                      <Star className="w-3.5 h-3.5 fill-[#F6A925] text-[#F6A925]" />
                      <span>
                        {product.rating !== null && product.reviewCount > 0
                          ? product.rating.toFixed(1)
                          : 'Baru'}
                      </span>
                    </div>
                  </div>

                  <Link href={detailHref}>
                    <h3 className="font-black text-sm sm:text-base text-gray-900 tracking-tight group-hover:text-[#1E3A2B] transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="inline-flex items-center gap-1 text-[11px] text-gray-500 font-mono">
                    <Ruler className="w-3 h-3 text-[#1E3A2B]" />
                    <span>
                      {product.dimensions.length}×{product.dimensions.width}×
                      {product.dimensions.height} cm
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between pt-1 border-t border-gray-200/60">
                    <span className="font-black text-sm sm:text-base text-gray-900">
                      {formatRupiah(currentPrice)}
                    </span>
                    {product.originalPrice &&
                      product.originalPrice > currentPrice && (
                        <span className="text-[11px] text-gray-400 line-through">
                          {formatRupiah(product.originalPrice)}
                        </span>
                      )}
                  </div>
                </div>

                {/* Bottom Action Button */}
                <div className="pt-3 mt-3 border-t border-gray-200/60">
                  <Link
                    href={detailHref}
                    className="w-full py-2.5 rounded-full bg-white hover:bg-[#1E3A2B] text-gray-900 hover:text-white border border-gray-200 hover:border-[#1E3A2B] text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <span>Lihat Spesifikasi</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pt-10 sm:pt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-100 mt-10">
          <div className="text-xs text-gray-500 font-medium">
            Menampilkan{' '}
            <strong className="text-gray-900">
              {startIndex + 1} -{' '}
              {Math.min(startIndex + itemsPerPage, totalItems)}
            </strong>{' '}
            dari <strong className="text-gray-900">{totalItems}</strong> produk
            rekomendasi cerdas
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                currentPage === 1
                  ? 'text-gray-300 bg-gray-100 cursor-not-allowed'
                  : 'text-gray-900 bg-white border border-gray-200 hover:bg-gray-100 shadow-xs cursor-pointer'
              }`}
              aria-label="Halaman Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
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
                      ? 'bg-[#F6A925] text-gray-950 font-black shadow-xs ring-2 ring-[#F6A925]/30'
                      : 'text-gray-600 bg-white border border-gray-200 hover:text-gray-900 hover:bg-gray-50'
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
                  ? 'text-gray-300 bg-gray-100 cursor-not-allowed'
                  : 'text-gray-900 bg-white border border-gray-200 hover:bg-gray-100 shadow-xs cursor-pointer'
              }`}
              aria-label="Halaman Selanjutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
