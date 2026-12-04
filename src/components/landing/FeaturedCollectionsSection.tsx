'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Heart, Maximize2, ShoppingBag, Star } from 'lucide-react';
import { useWishlist } from '@/components/account/WishlistContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatRupiah } from '@/lib/formatters';
import type { CatalogProduct } from '@/types/catalog';

interface FeaturedCollectionsSectionProps {
  products: CatalogProduct[];
}

export function FeaturedCollectionsSection({
  products,
}: FeaturedCollectionsSectionProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [activeTab, setActiveTab] = useState<
    'all' | 'latest' | 'best-sellers' | 'featured'
  >('latest');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState({
    days: 5,
    hours: 12,
    minutes: 30,
    seconds: 25,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0)
          return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0)
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0)
          return {
            ...prev,
            days: prev.days - 1,
            hours: 23,
            minutes: 59,
            seconds: 59,
          };
        return { days: 5, hours: 12, minutes: 30, seconds: 25 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const displayItems = useMemo(() => {
    if (activeTab === 'best-sellers') {
      const best = products.filter((p) => p.isBestSeller);
      return (best.length >= 4 ? best : products).slice(0, 4);
    }
    if (activeTab === 'featured') {
      const savers = products.filter((p) => p.isSpaceSaver);
      return (savers.length >= 4 ? savers : products).slice(0, 4);
    }
    if (activeTab === 'latest') {
      const newest = products.filter((p) => p.isNew || p.originalPrice);
      return (newest.length >= 4 ? newest : products).slice(0, 4);
    }
    return products.slice(0, 4);
  }, [activeTab, products]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto border-b border-gray-100">
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-[#18181B] text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2.5 max-w-sm">
          <div className="w-5 h-5 rounded-full bg-[#1E3A2B] flex items-center justify-center text-white shrink-0">
            <Check className="w-3 h-3 stroke-3" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
        <div className="inline-flex items-center justify-center gap-2 mb-2.5 text-xs sm:text-sm font-bold text-gray-900 tracking-wide">
          <span className="w-5 h-[2.5px] bg-[#F6A925] rounded-full inline-block" />
          <span>Our Products</span>
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight">
          Our <span className="text-[#1E3A2B]">Products Collections</span>
        </h2>

        {/* Filter Tabs */}
        <div className="flex items-center justify-center gap-2.5 sm:gap-4 mt-7 sm:mt-9 overflow-x-auto pb-2">
          {[
            { id: 'all', label: 'All Products' },
            { id: 'latest', label: 'Latest Products' },
            { id: 'best-sellers', label: 'Best Sellers' },
            { id: 'featured', label: 'Featured Products' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setActiveTab(
                    tab.id as 'all' | 'latest' | 'best-sellers' | 'featured'
                  )
                }
                className={`px-6 sm:px-8 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#1E3A2B] text-white shadow-xs'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Column Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
        {displayItems.map((product, index) => {
          const priceIdr = product.defaultVariant.price;
          const discountPercent =
            product.originalPrice && product.originalPrice > priceIdr
              ? Math.round(
                  ((product.originalPrice - priceIdr) / product.originalPrice) *
                    100
                )
              : null;
          const detailHref = `/products/${product.slug}`;
          const showCountdown = index === 0;
          const wishlisted = isWishlisted(product.id);

          return (
            <div key={product.id} className="flex flex-col group">
              <div className="bg-[#F6F7F9] rounded-3xl p-5 sm:p-6 border border-gray-100 relative overflow-hidden aspect-[4/4.2] flex items-center justify-center transition-all duration-300 group-hover:shadow-md group-hover:border-gray-200">
                {discountPercent !== null && (
                  <span className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full bg-[#1E3A2B] text-white text-[11px] sm:text-xs font-bold shadow-xs pointer-events-none">
                    {discountPercent}% off
                  </span>
                )}

                <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                  <button
                    type="button"
                    title={wishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
                    aria-label={wishlisted ? `Hapus ${product.name} dari Wishlist` : `Simpan ${product.name} ke Wishlist`}
                    onClick={() => void toggleWishlist(product)}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full shadow-xs hover:shadow-md flex items-center justify-center transition-transform hover:scale-110 cursor-pointer border ${
                      wishlisted
                        ? 'bg-red-50 text-red-500 border-red-200'
                        : 'bg-white text-gray-900 hover:text-red-500 border-gray-100'
                    }`}
                  >
                    <Heart className={`w-4 h-4 sm:w-4.5 sm:h-4.5 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                  </button>

                  <Link
                    href={detailHref}
                    title="Lihat Detail Produk"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-gray-900 hover:text-[#1E3A2B] transition-transform hover:scale-110 border border-gray-100"
                  >
                    <Maximize2 className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                  </Link>

                  <button
                    type="button"
                    title="Tambah ke Keranjang"
                    onClick={() =>
                      showToast('Keranjang belanja aktif di Fase 3.')
                    }
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-gray-900 hover:text-[#1E3A2B] transition-transform hover:scale-110 cursor-pointer border border-gray-100"
                  >
                    <ShoppingBag className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                  </button>
                </div>

                <Link href={detailHref} className="block w-full h-full">
                  <ImageWithSkeleton
                    src={product.defaultVariant.imageUrl}
                    alt={product.name}
                    objectFit="cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="transition-transform duration-500 group-hover:scale-105"
                    containerClassName="rounded-2xl"
                  />
                </Link>

                {showCountdown && (
                  <div className="absolute bottom-0 inset-x-0 bg-[#F6A925] text-gray-950 py-2 px-3 flex items-center justify-around font-black z-10 select-none shadow-xs">
                    <div className="text-center leading-tight">
                      <span className="block text-xs sm:text-sm font-black tracking-tight">
                        {String(countdown.days).padStart(2, '0')}
                      </span>
                      <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-gray-950/80">
                        Days
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-gray-950/70 pb-2.5">
                      :
                    </span>
                    <div className="text-center leading-tight">
                      <span className="block text-xs sm:text-sm font-black tracking-tight">
                        {String(countdown.hours).padStart(2, '0')}
                      </span>
                      <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-gray-950/80">
                        Hours
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-gray-950/70 pb-2.5">
                      :
                    </span>
                    <div className="text-center leading-tight">
                      <span className="block text-xs sm:text-sm font-black tracking-tight">
                        {String(countdown.minutes).padStart(2, '0')}
                      </span>
                      <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-gray-950/80">
                        Mins
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-gray-950/70 pb-2.5">
                      :
                    </span>
                    <div className="text-center leading-tight">
                      <span className="block text-xs sm:text-sm font-black tracking-tight">
                        {String(countdown.seconds).padStart(2, '0')}
                      </span>
                      <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-gray-950/80">
                        Sec
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3.5 space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-gray-500 font-medium">
                    {product.categoryName}
                  </span>
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-[#F6A925] text-[#F6A925]" />
                    <span className="font-extrabold text-gray-900">
                      {product.rating !== null && product.reviewCount > 0
                        ? product.rating.toFixed(1)
                        : 'Baru'}
                    </span>
                  </div>
                </div>

                <Link href={detailHref}>
                  <h3 className="font-extrabold text-gray-900 text-base sm:text-lg tracking-tight group-hover:text-[#1E3A2B] transition-colors truncate">
                    {product.name}
                  </h3>
                </Link>

                <div className="flex items-baseline gap-2 pt-0.5">
                  <span className="font-black text-gray-900 text-base sm:text-lg">
                    {formatRupiah(priceIdr)}
                  </span>
                  {product.originalPrice && product.originalPrice > priceIdr && (
                    <span className="text-xs sm:text-sm font-medium text-gray-400 line-through">
                      {formatRupiah(product.originalPrice)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
