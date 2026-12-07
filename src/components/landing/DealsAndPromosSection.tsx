'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Heart, Maximize2, ShoppingBag, Star } from 'lucide-react';
import { useWishlist } from '@/components/account/WishlistContext';
import { useCart } from '@/components/checkout/CartContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatRupiah } from '@/lib/formatters';
import type { CatalogProduct } from '@/types/catalog';

interface DealsAndPromosSectionProps {
  products: CatalogProduct[];
}

export function DealsAndPromosSection({ products }: DealsAndPromosSectionProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addItem, mutatingVariantIds } = useCart();

  const dealProducts = products
    .filter((p) => p.originalPrice && p.originalPrice > p.defaultVariant.price)
    .slice(0, 2);
  const cardsToRender =
    dealProducts.length >= 2 ? dealProducts : products.slice(0, 2);

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto bg-white border-b border-[#F3F4F6]">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#DB9558] tracking-wide">
            <span className="w-5 h-[2.5px] bg-[#DB9558] rounded-full inline-block" />
            <span>Today Deals</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#1A241E] tracking-tight">
            <span className="text-[#1A241E]">Deals</span> of the Day
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-[#6B7280] max-w-md leading-relaxed lg:text-right">
          Temukan diskon spesial hari ini untuk furnitur multifungsi dan
          koleksi kursi berkualitas dengan material pilihan dan garansi resmi.
        </p>
      </div>

      {/* Row 1: Two Horizontal Deal Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-10">
        {cardsToRender.map((product) => {
          const priceIdr = product.defaultVariant.price;
          const discountPercent =
            product.originalPrice && product.originalPrice > priceIdr
              ? Math.round(
                  ((product.originalPrice - priceIdr) / product.originalPrice) *
                    100
                )
              : null;
          const detailHref = `/products/${product.slug}`;
          const wishlisted = isWishlisted(product.id);

          return (
            <div
              key={product.id}
              className="bg-[#FCFBF8] border border-[#F3F4F6] rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6 shadow-xs hover:shadow-md transition-all duration-300 group"
            >
              <div className="w-full sm:w-[48%] bg-[#F3F4F6] rounded-2xl p-4 relative aspect-square flex items-center justify-center shrink-0 overflow-hidden">
                {discountPercent !== null && (
                  <span className="absolute top-3.5 left-3.5 z-10 px-3 py-1 rounded-full bg-[#1A241E] text-white text-xs font-bold shadow-xs pointer-events-none">
                    {discountPercent}% off
                  </span>
                )}

                <div className="absolute top-3.5 right-3.5 z-10 flex flex-col gap-2">
                  <button
                    type="button"
                    title={wishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
                    aria-label={wishlisted ? `Hapus ${product.name} dari Wishlist` : `Simpan ${product.name} ke Wishlist`}
                    onClick={() => void toggleWishlist(product)}
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full shadow-xs hover:shadow-md flex items-center justify-center transition-transform hover:scale-110 cursor-pointer border ${
                      wishlisted
                        ? 'bg-red-50 text-red-500 border-red-200'
                        : 'bg-white text-[#1A241E] hover:text-red-500 border-[#F3F4F6]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${wishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                  </button>
                  <Link
                    href={detailHref}
                    title="Lihat Detail"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-[#1A241E] hover:text-[#DB9558] transition-transform hover:scale-110 border border-[#F3F4F6]"
                  >
                    <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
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
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-[#1A241E] hover:text-[#DB9558] transition-transform hover:scale-110 cursor-pointer border border-[#F3F4F6] disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                <Link href={detailHref} className="block w-full h-full">
                  <ImageWithSkeleton
                    src={product.defaultVariant.imageUrl}
                    alt={product.name}
                    objectFit="cover"
                    sizes="(max-width: 640px) 100vw, 260px"
                    className="group-hover:scale-105 transition-transform duration-500"
                    containerClassName="rounded-xl"
                  />
                </Link>
              </div>

              <div className="flex-1 flex flex-col justify-between h-full space-y-2.5 w-full">
                <div>
                  <span className="text-xs text-[#6B7280] font-medium tracking-wide">
                    {product.categoryName}
                  </span>
                  <Link href={detailHref}>
                    <h3 className="text-lg sm:text-xl font-black text-[#1A241E] tracking-tight group-hover:text-[#DB9558] transition-colors mt-0.5 line-clamp-2">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="text-base sm:text-lg font-black text-[#1A241E]">
                      {formatRupiah(priceIdr)}
                    </span>
                    {product.originalPrice &&
                      product.originalPrice > priceIdr && (
                        <span className="text-xs sm:text-sm font-medium text-[#9CA3AF] line-through">
                          {formatRupiah(product.originalPrice)}
                        </span>
                      )}
                  </div>

                  <div className="flex items-center gap-1.5 mt-2">
                    <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="text-xs sm:text-sm font-black text-[#1A241E]">
                      {product.rating !== null && product.reviewCount > 0
                        ? product.rating.toFixed(1)
                        : 'Produk Unggulan'}
                    </span>
                  </div>

                  <p className="text-xs text-[#6B7280] line-clamp-3 leading-relaxed mt-2">
                    {product.tagline}
                  </p>
                </div>

                <div className="pt-2">
                  <Link
                    href={detailHref}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1A241E] hover:text-[#DB9558] group-hover:underline"
                  >
                    <span>Shop Now</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#DB9558] group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Two Large Promo Banners with optimized local .webp */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        <div className="bg-[#FCF9EA] border border-[#FDE68A]/70 rounded-3xl p-7 sm:p-10 relative overflow-hidden flex flex-col justify-between min-h-[320px] sm:min-h-[360px] shadow-xs group">
          <div className="relative z-10 max-w-[240px] sm:max-w-xs space-y-2.5">
            <span className="inline-block text-xs sm:text-sm font-bold text-[#DB9558] tracking-wide">
              Flat 20% Discount
            </span>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1A241E] tracking-tight leading-tight">
              Latest Gaming Chairs
            </h3>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed pt-1">
              Kursi ergonomis dengan lumbar support 3D yang sejuk untuk marathon
              kerja atau gaming tanpa pegal.
            </p>
            <div className="pt-3">
              <Link
                href="/catalog?category=kursi"
                className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs sm:text-sm transition-all shadow-xs hover:shadow-md group/btn"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4 text-[#DB9558] group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="absolute -right-2 sm:-right-4 lg:right-2 -bottom-2 sm:-bottom-4 w-48 sm:w-60 lg:w-72 h-[88%] pointer-events-none">
            <Image
              src="/images/banner-gaming-chair.webp"
              alt="Latest Gaming Chairs"
              fill
              sizes="(max-width: 768px) 220px, 288px"
              className="object-contain object-bottom drop-shadow-[0_15px_25px_rgba(0,0,0,0.18)] transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>

        <div className="bg-[#ECFDF5] border border-[#D1FAE5] rounded-3xl p-7 sm:p-10 relative overflow-hidden flex flex-col justify-between min-h-[320px] sm:min-h-[360px] shadow-xs group">
          <div className="relative z-10 max-w-[240px] sm:max-w-xs space-y-2.5">
            <span className="inline-block text-xs sm:text-sm font-bold text-[#97A87A] tracking-wide">
              Flat 15% Discount
            </span>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1A241E] tracking-tight leading-tight">
              Wood Chair Collection
            </h3>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed pt-1">
              Koleksi kursi kayu solid mahoni &amp; ash berserat alami dengan
              dudukan fabric bertekstur hangat Japandi.
            </p>
            <div className="pt-3">
              <Link
                href="/catalog?category=kursi"
                className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs sm:text-sm transition-all shadow-xs hover:shadow-md group/btn"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4 text-[#97A87A] group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="absolute -right-2 sm:-right-4 lg:right-3 -bottom-2 sm:-bottom-4 w-44 sm:w-56 lg:w-68 h-[88%] pointer-events-none">
            <Image
              src="/images/banner-wood-chair.webp"
              alt="Wood Chair Collection"
              fill
              sizes="(max-width: 768px) 200px, 272px"
              className="object-contain object-bottom drop-shadow-[0_15px_25px_rgba(0,0,0,0.22)] transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
