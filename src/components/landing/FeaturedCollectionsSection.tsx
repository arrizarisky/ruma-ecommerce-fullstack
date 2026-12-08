'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CartBagIcon,
  HeartIcon,
  MaximizeIcon,
  StarRatingIcon,
} from '@/components/ui/RumaIcons';
import { useWishlist } from '@/components/account/WishlistContext';
import { useCart } from '@/components/checkout/CartContext';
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
  const { addItem, mutatingVariantIds } = useCart();
  const [activeTab, setActiveTab] = useState<
    'all' | 'latest' | 'best-sellers' | 'featured'
  >('latest');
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

  return (
    <section className="py-7 sm:py-12 md:py-24 px-3 sm:px-6 md:px-8 lg:px-12 max-w-7xl mx-auto bg-white border-b border-[#F3F4F6]">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-10 md:mb-14">
        <div className="inline-flex items-center justify-center gap-2 mb-1.5 md:mb-2.5 text-xs md:text-sm font-bold text-[#DB9558] tracking-wide">
          <span className="w-4 md:w-5 h-[2.5px] bg-[#DB9558] rounded-full inline-block" />
          <span>Our Products</span>
        </div>

        <h2 className="text-lg sm:text-2xl md:text-4xl lg:text-5xl font-black text-[#1A241E] tracking-tight">
          Our <span className="text-[#1A241E]">Products Collections</span>
        </h2>

        {/* Filter Tabs */}
        <div className="flex items-center justify-start sm:justify-center gap-2 md:gap-4 mt-4 sm:mt-6 md:mt-9 overflow-x-auto pb-1.5 no-scrollbar">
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
                className={`px-3.5 py-2 md:px-8 md:py-3 rounded-full text-xs md:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#1A241E] text-white shadow-xs'
                    : 'bg-white text-[#4B5563] border border-[#E5E7EB] hover:border-[#D1D5DB] hover:text-[#1A241E]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2-Column Mobile / 4-Column Desktop Product Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-6">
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
              <div className="bg-[#F3F4F6] rounded-2xl md:rounded-3xl p-2.5 sm:p-4 md:p-6 border border-[#F3F4F6] relative overflow-hidden aspect-square md:aspect-[4/4.2] flex items-center justify-center transition-all duration-300 group-hover:shadow-md group-hover:border-[#E5E7EB]">
                {discountPercent !== null && (
                  <span className="absolute top-2 left-2 md:top-4 md:left-4 z-10 px-2 py-0.5 md:px-3 md:py-1.5 rounded-full bg-[#1A241E] text-white text-[10px] md:text-xs font-bold shadow-xs pointer-events-none">
                    {discountPercent}% off
                  </span>
                )}

                <div className="absolute top-2 right-2 md:top-4 md:right-4 z-10 flex flex-col gap-1.5 md:gap-2">
                  <button
                    type="button"
                    title={wishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
                    aria-label={wishlisted ? `Hapus ${product.name} dari Wishlist` : `Simpan ${product.name} ke Wishlist`}
                    onClick={() => void toggleWishlist(product)}
                    className={`w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full shadow-xs hover:shadow-md flex items-center justify-center transition-transform hover:scale-110 cursor-pointer border ${
                      wishlisted
                        ? 'bg-red-50 text-red-500 border-red-200'
                        : 'bg-white text-[#1A241E] hover:text-red-500 border-[#F3F4F6]'
                    }`}
                  >
                    <HeartIcon filled={wishlisted} className={`w-3.5 h-3.5 md:w-4.5 md:h-4.5 ${wishlisted ? 'text-red-500' : ''}`} />
                  </button>

                  <Link
                    href={detailHref}
                    title="Lihat Detail Produk"
                    className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-[#1A241E] hover:text-[#DB9558] transition-transform hover:scale-110 border border-[#F3F4F6]"
                  >
                    <MaximizeIcon className="w-3.5 h-3.5 md:w-4.5 md:h-4.5" />
                  </Link>

                  <button
                    type="button"
                    title="Tambah ke Keranjang"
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
                    className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-[#1A241E] hover:text-[#DB9558] transition-transform hover:scale-110 cursor-pointer border border-[#F3F4F6] disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <CartBagIcon className="w-3.5 h-3.5 md:w-4.5 md:h-4.5" />
                  </button>
                </div>

                <Link href={detailHref} className="block w-full h-full">
                  <ImageWithSkeleton
                    src={product.defaultVariant.imageUrl}
                    alt={product.name}
                    objectFit="cover"
                    sizes="(max-width: 640px) 48vw, (max-width: 1024px) 50vw, 25vw"
                    className="transition-transform duration-500 group-hover:scale-105"
                    containerClassName="rounded-xl md:rounded-2xl"
                  />
                </Link>

                {showCountdown && (
                  <div className="absolute bottom-0 inset-x-0 bg-[#DB9558] text-white py-1 px-1.5 md:py-2 md:px-3 flex items-center justify-around font-black z-10 select-none shadow-xs">
                    <div className="text-center leading-tight">
                      <span className="block text-[10px] md:text-sm font-black tracking-tight">
                        {String(countdown.days).padStart(2, '0')}
                      </span>
                      <span className="block text-[7px] md:text-[9px] font-bold uppercase tracking-wider text-white/85">
                        Days
                      </span>
                    </div>
                    <span className="text-[10px] md:text-sm font-black text-white/75 pb-1.5 md:pb-2.5">
                      :
                    </span>
                    <div className="text-center leading-tight">
                      <span className="block text-[10px] md:text-sm font-black tracking-tight">
                        {String(countdown.hours).padStart(2, '0')}
                      </span>
                      <span className="block text-[7px] md:text-[9px] font-bold uppercase tracking-wider text-white/85">
                        Hours
                      </span>
                    </div>
                    <span className="text-[10px] md:text-sm font-black text-white/75 pb-1.5 md:pb-2.5">
                      :
                    </span>
                    <div className="text-center leading-tight">
                      <span className="block text-[10px] md:text-sm font-black tracking-tight">
                        {String(countdown.minutes).padStart(2, '0')}
                      </span>
                      <span className="block text-[7px] md:text-[9px] font-bold uppercase tracking-wider text-white/85">
                        Mins
                      </span>
                    </div>
                    <span className="text-[10px] md:text-sm font-black text-white/75 pb-1.5 md:pb-2.5">
                      :
                    </span>
                    <div className="text-center leading-tight">
                      <span className="block text-[10px] md:text-sm font-black tracking-tight">
                        {String(countdown.seconds).padStart(2, '0')}
                      </span>
                      <span className="block text-[7px] md:text-[9px] font-bold uppercase tracking-wider text-white/85">
                        Sec
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-2 md:mt-3.5 space-y-0.5 md:space-y-1">
                <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs md:text-sm">
                  <span className="text-[#6B7280] font-medium truncate">
                    {product.categoryName}
                  </span>
                  <div className="flex items-center gap-0.5 md:gap-1 shrink-0">
                    <StarRatingIcon filled className="w-3 h-3 md:w-3.5 md:h-3.5 text-[#F59E0B]" />
                    <span className="font-extrabold text-[#1A241E]">
                      {product.rating !== null && product.reviewCount > 0
                        ? product.rating.toFixed(1)
                        : 'Baru'}
                    </span>
                  </div>
                </div>

                <Link href={detailHref}>
                  <h3 className="font-extrabold text-[#1A241E] text-xs sm:text-sm md:text-lg tracking-tight group-hover:text-[#DB9558] transition-colors line-clamp-2 md:line-clamp-1 leading-snug">
                    {product.name}
                  </h3>
                </Link>

                <div className="flex items-baseline gap-1.5 md:gap-2 pt-0.5 flex-wrap">
                  <span className="font-black text-[#1A241E] text-sm sm:text-base md:text-lg">
                    {formatRupiah(priceIdr)}
                  </span>
                  {product.originalPrice && product.originalPrice > priceIdr && (
                    <span className="text-[10px] sm:text-xs md:text-sm font-medium text-[#9CA3AF] line-through">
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
