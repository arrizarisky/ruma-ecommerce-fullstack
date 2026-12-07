'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Heart, Maximize2, ShoppingBag, Star } from 'lucide-react';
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
    <section className="py-16 sm:py-24 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto bg-white border-b border-[#F3F4F6]">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
        <div className="inline-flex items-center justify-center gap-2 mb-2.5 text-xs sm:text-sm font-bold text-[#DB9558] tracking-wide">
          <span className="w-5 h-[2.5px] bg-[#DB9558] rounded-full inline-block" />
          <span>Our Products</span>
        </div>

        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#1A241E] tracking-tight">
          Our <span className="text-[#1A241E]">Products Collections</span>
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
              <div className="bg-[#F3F4F6] rounded-3xl p-5 sm:p-6 border border-[#F3F4F6] relative overflow-hidden aspect-[4/4.2] flex items-center justify-center transition-all duration-300 group-hover:shadow-md group-hover:border-[#E5E7EB]">
                {discountPercent !== null && (
                  <span className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full bg-[#1A241E] text-white text-[11px] sm:text-xs font-bold shadow-xs pointer-events-none">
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
                        : 'bg-white text-[#1A241E] hover:text-red-500 border-[#F3F4F6]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 sm:w-4.5 sm:h-4.5 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                  </button>

                  <Link
                    href={detailHref}
                    title="Lihat Detail Produk"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-[#1A241E] hover:text-[#DB9558] transition-transform hover:scale-110 border border-[#F3F4F6]"
                  >
                    <Maximize2 className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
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
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-[#1A241E] hover:text-[#DB9558] transition-transform hover:scale-110 cursor-pointer border border-[#F3F4F6] disabled:opacity-45 disabled:cursor-not-allowed"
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
                  <div className="absolute bottom-0 inset-x-0 bg-[#DB9558] text-white py-2 px-3 flex items-center justify-around font-black z-10 select-none shadow-xs">
                    <div className="text-center leading-tight">
                      <span className="block text-xs sm:text-sm font-black tracking-tight">
                        {String(countdown.days).padStart(2, '0')}
                      </span>
                      <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-white/85">
                        Days
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-white/75 pb-2.5">
                      :
                    </span>
                    <div className="text-center leading-tight">
                      <span className="block text-xs sm:text-sm font-black tracking-tight">
                        {String(countdown.hours).padStart(2, '0')}
                      </span>
                      <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-white/85">
                        Hours
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-white/75 pb-2.5">
                      :
                    </span>
                    <div className="text-center leading-tight">
                      <span className="block text-xs sm:text-sm font-black tracking-tight">
                        {String(countdown.minutes).padStart(2, '0')}
                      </span>
                      <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-white/85">
                        Mins
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-black text-white/75 pb-2.5">
                      :
                    </span>
                    <div className="text-center leading-tight">
                      <span className="block text-xs sm:text-sm font-black tracking-tight">
                        {String(countdown.seconds).padStart(2, '0')}
                      </span>
                      <span className="block text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-white/85">
                        Sec
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-3.5 space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-[#6B7280] font-medium">
                    {product.categoryName}
                  </span>
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="font-extrabold text-[#1A241E]">
                      {product.rating !== null && product.reviewCount > 0
                        ? product.rating.toFixed(1)
                        : 'Baru'}
                    </span>
                  </div>
                </div>

                <Link href={detailHref}>
                  <h3 className="font-extrabold text-[#1A241E] text-base sm:text-lg tracking-tight group-hover:text-[#DB9558] transition-colors truncate">
                    {product.name}
                  </h3>
                </Link>

                <div className="flex items-baseline gap-2 pt-0.5">
                  <span className="font-black text-[#1A241E] text-base sm:text-lg">
                    {formatRupiah(priceIdr)}
                  </span>
                  {product.originalPrice && product.originalPrice > priceIdr && (
                    <span className="text-xs sm:text-sm font-medium text-[#9CA3AF] line-through">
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
