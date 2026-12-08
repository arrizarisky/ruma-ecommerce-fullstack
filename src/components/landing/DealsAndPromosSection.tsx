'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRightIcon,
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
    <section className="py-7 sm:py-12 md:py-24 px-3 sm:px-6 md:px-8 lg:px-12 max-w-7xl mx-auto bg-white border-b border-[#F3F4F6]">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2.5 md:gap-6 mb-5 sm:mb-8 md:mb-12">
        <div className="space-y-1 md:space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs md:text-sm font-bold text-[#DB9558] tracking-wide">
            <span className="w-4 md:w-5 h-[2.5px] bg-[#DB9558] rounded-full inline-block" />
            <span>Today Deals</span>
          </div>

          <h2 className="text-lg sm:text-2xl md:text-4xl lg:text-5xl font-black text-[#1A241E] tracking-tight">
            <span className="text-[#1A241E]">Deals</span> of the Day
          </h2>
        </div>

        <p className="text-xs md:text-sm text-[#6B7280] max-w-md leading-relaxed lg:text-right line-clamp-2 md:line-clamp-none">
          Temukan diskon spesial hari ini untuk furnitur multifungsi dan
          koleksi kursi berkualitas dengan material pilihan dan garansi resmi.
        </p>
      </div>

      {/* Row 1: Horizontal Snap-Scroll Deal Cards on Mobile, 2-Col Grid on Desktop */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-3 px-3 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 md:overflow-visible md:grid md:grid-cols-1 lg:grid-cols-2 md:gap-8 mb-5 sm:mb-8 md:mb-10 no-scrollbar">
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
              className="w-[78vw] sm:w-[320px] md:w-auto shrink-0 snap-start bg-[#FCFBF8] border border-[#F3F4F6] rounded-2xl md:rounded-3xl p-3 sm:p-5 md:p-6 flex flex-col sm:flex-row items-center gap-3 md:gap-6 shadow-xs hover:shadow-md transition-all duration-300 group"
            >
              <div className="w-full sm:w-[44%] md:w-[48%] bg-[#F3F4F6] rounded-xl md:rounded-2xl p-2 md:p-4 relative aspect-[4/3] sm:aspect-square flex items-center justify-center shrink-0 overflow-hidden">
                {discountPercent !== null && (
                  <span className="absolute top-2 left-2 md:top-3.5 md:left-3.5 z-10 px-2 py-0.5 md:px-3 md:py-1 rounded-full bg-[#1A241E] text-white text-[10px] md:text-xs font-bold shadow-xs pointer-events-none">
                    {discountPercent}% off
                  </span>
                )}

                <div className="absolute top-2 right-2 md:top-3.5 md:right-3.5 z-10 flex flex-col gap-1.5 md:gap-2">
                  <button
                    type="button"
                    title={wishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
                    aria-label={wishlisted ? `Hapus ${product.name} dari Wishlist` : `Simpan ${product.name} ke Wishlist`}
                    onClick={() => void toggleWishlist(product)}
                    className={`w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full shadow-xs hover:shadow-md flex items-center justify-center transition-transform hover:scale-110 cursor-pointer border ${
                      wishlisted
                        ? 'bg-red-50 text-red-500 border-red-200'
                        : 'bg-white text-[#1A241E] hover:text-red-500 border-[#F3F4F6]'
                    }`}
                  >
                    <HeartIcon filled={wishlisted} className={`w-3.5 h-3.5 md:w-4 md:h-4 ${wishlisted ? 'text-red-500' : ''}`} />
                  </button>
                  <Link
                    href={detailHref}
                    title="Lihat Detail"
                    className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-[#1A241E] hover:text-[#DB9558] transition-transform hover:scale-110 border border-[#F3F4F6]"
                  >
                    <MaximizeIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />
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
                    className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-[#1A241E] hover:text-[#DB9558] transition-transform hover:scale-110 cursor-pointer border border-[#F3F4F6] disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <CartBagIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                  </button>
                </div>

                <Link href={detailHref} className="block w-full h-full">
                  <ImageWithSkeleton
                    src={product.defaultVariant.imageUrl}
                    alt={product.name}
                    objectFit="cover"
                    sizes="(max-width: 640px) 75vw, 260px"
                    className="group-hover:scale-105 transition-transform duration-500"
                    containerClassName="rounded-lg md:rounded-xl"
                  />
                </Link>
              </div>

              <div className="flex-1 flex flex-col justify-between h-full space-y-1.5 md:space-y-2.5 w-full min-w-0">
                <div>
                  <span className="text-[10px] md:text-xs text-[#6B7280] font-medium tracking-wide">
                    {product.categoryName}
                  </span>
                  <Link href={detailHref}>
                    <h3 className="text-sm md:text-xl font-black text-[#1A241E] tracking-tight group-hover:text-[#DB9558] transition-colors mt-0.5 line-clamp-2">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="flex items-center gap-1.5 md:gap-2 mt-1 md:mt-1.5 flex-wrap">
                    <span className="text-sm sm:text-base md:text-lg font-black text-[#1A241E]">
                      {formatRupiah(priceIdr)}
                    </span>
                    {product.originalPrice &&
                      product.originalPrice > priceIdr && (
                        <span className="text-[11px] md:text-sm font-medium text-[#9CA3AF] line-through">
                          {formatRupiah(product.originalPrice)}
                        </span>
                      )}
                  </div>

                  <div className="flex items-center gap-1 md:gap-1.5 mt-1 md:mt-2">
                    <StarRatingIcon filled className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#F59E0B]" />
                    <span className="text-[11px] md:text-sm font-black text-[#1A241E]">
                      {product.rating !== null && product.reviewCount > 0
                        ? product.rating.toFixed(1)
                        : 'Produk Unggulan'}
                    </span>
                  </div>

                  <p className="text-[11px] md:text-xs text-[#6B7280] line-clamp-2 md:line-clamp-3 leading-relaxed mt-1 md:mt-2">
                    {product.tagline}
                  </p>
                </div>

                <div className="pt-1 md:pt-2">
                  <Link
                    href={detailHref}
                    className="inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-[#1A241E] hover:text-[#DB9558] group-hover:underline"
                  >
                    <span>Shop Now</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 text-[#DB9558] group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Horizontal Snap-Scroll Promo Banners on Mobile, 2-Col Grid on Desktop */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-3 px-3 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 md:overflow-visible md:grid md:grid-cols-2 md:gap-8 no-scrollbar">
        <div className="w-[78vw] sm:w-[320px] md:w-auto shrink-0 snap-start bg-[#FCF9EA] border border-[#FDE68A]/70 rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-10 relative overflow-hidden flex flex-col justify-between min-h-[200px] sm:min-h-[240px] md:min-h-[360px] shadow-xs group">
          <div className="relative z-10 max-w-[60%] md:max-w-xs space-y-1.5 md:space-y-2.5">
            <span className="inline-block text-[11px] md:text-sm font-bold text-[#DB9558] tracking-wide">
              Flat 20% Discount
            </span>
            <h3 className="text-lg sm:text-xl md:text-3xl lg:text-4xl font-black text-[#1A241E] tracking-tight leading-tight">
              Latest Gaming Chairs
            </h3>
            <p className="text-[11px] md:text-sm text-[#4B5563] leading-relaxed pt-0.5 md:pt-1 line-clamp-3 md:line-clamp-none">
              Kursi ergonomis dengan lumbar support 3D yang sejuk untuk marathon
              kerja atau gaming tanpa pegal.
            </p>
            <div className="pt-2 md:pt-3">
              <Link
                href="/catalog?category=kursi"
                className="inline-flex items-center gap-1.5 md:gap-2 px-4 py-2 md:px-7 md:py-3 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs md:text-sm transition-all shadow-xs hover:shadow-md group/btn"
              >
                <span>Shop Now</span>
                <ArrowRightIcon className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#DB9558] group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="absolute -right-2 md:-right-4 lg:right-2 -bottom-2 md:-bottom-4 w-32 sm:w-36 md:w-60 lg:w-72 h-[82%] md:h-[88%] pointer-events-none">
            <Image
              src="/images/banner-gaming-chair.webp"
              alt="Latest Gaming Chairs"
              fill
              sizes="(max-width: 768px) 160px, 288px"
              className="object-contain object-bottom drop-shadow-[0_15px_25px_rgba(0,0,0,0.18)] transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>

        <div className="w-[78vw] sm:w-[320px] md:w-auto shrink-0 snap-start bg-[#ECFDF5] border border-[#D1FAE5] rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-10 relative overflow-hidden flex flex-col justify-between min-h-[200px] sm:min-h-[240px] md:min-h-[360px] shadow-xs group">
          <div className="relative z-10 max-w-[60%] md:max-w-xs space-y-1.5 md:space-y-2.5">
            <span className="inline-block text-[11px] md:text-sm font-bold text-[#97A87A] tracking-wide">
              Flat 15% Discount
            </span>
            <h3 className="text-lg sm:text-xl md:text-3xl lg:text-4xl font-black text-[#1A241E] tracking-tight leading-tight">
              Wood Chair Collection
            </h3>
            <p className="text-[11px] md:text-sm text-[#4B5563] leading-relaxed pt-0.5 md:pt-1 line-clamp-3 md:line-clamp-none">
              Koleksi kursi kayu solid mahoni &amp; ash berserat alami dengan
              dudukan fabric bertekstur hangat Japandi.
            </p>
            <div className="pt-2 md:pt-3">
              <Link
                href="/catalog?category=kursi"
                className="inline-flex items-center gap-1.5 md:gap-2 px-4 py-2 md:px-7 md:py-3 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs md:text-sm transition-all shadow-xs hover:shadow-md group/btn"
              >
                <span>Shop Now</span>
                <ArrowRightIcon className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#97A87A] group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="absolute -right-2 md:-right-4 lg:right-3 -bottom-2 md:-bottom-4 w-28 sm:w-32 md:w-56 lg:w-68 h-[82%] md:h-[88%] pointer-events-none">
            <Image
              src="/images/banner-wood-chair.webp"
              alt="Wood Chair Collection"
              fill
              sizes="(max-width: 768px) 150px, 272px"
              className="object-contain object-bottom drop-shadow-[0_15px_25px_rgba(0,0,0,0.22)] transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
