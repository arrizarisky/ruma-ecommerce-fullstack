'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  Scale,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { useWishlist } from '@/components/account/WishlistContext';
import { useCompare } from '@/components/catalog/CompareContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatRupiah } from '@/lib/formatters';
import type {
  CatalogProduct,
  CatalogVariant,
  VerifiedProductReview,
} from '@/types/catalog';
import { ARViewerDynamic } from './ARViewerDynamic';
import { DimensionSpecs, DimensionSummaryCard } from './DimensionSpecs';
import { ProductGallery, type ProductGallerySlide } from './ProductGallery';
import { VariantSelector } from './VariantSelector';
import { VerifiedReviews } from './VerifiedReviews';

interface ProductDetailViewProps {
  product: CatalogProduct;
  reviews: VerifiedProductReview[];
  relatedProducts: CatalogProduct[];
  initialVariant: CatalogVariant;
  initialOpenAR?: boolean;
}

function formatUsd(idr: number): string {
  return `$${(idr / 15000).toFixed(2)}`;
}

export function ProductDetailView({
  product,
  reviews,
  relatedProducts,
  initialVariant,
  initialOpenAR = false,
}: ProductDetailViewProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isCompared, toggleCompare } = useCompare();

  const [selectedVariant, setSelectedVariant] =
    useState<CatalogVariant>(initialVariant);
  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR');
  const [quantity, setQuantity] = useState<number>(1);
  const [includeAssembly, setIncludeAssembly] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<
    'description' | 'additional' | 'review'
  >('description');
  const [isAROpen, setIsAROpen] = useState<boolean>(initialOpenAR);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync variant selection when user navigates between products
  const [prevProductId, setPrevProductId] = useState(product.id);
  if (prevProductId !== product.id) {
    setPrevProductId(product.id);
    setSelectedVariant(initialVariant);
    setQuantity(1);
    setIncludeAssembly(false);
  }

  const gallerySlides = useMemo<ProductGallerySlide[]>(() => {
    const items: ProductGallerySlide[] = [];

    for (const v of product.variants) {
      items.push({
        id: `var-${v.id}`,
        url: v.imageUrl,
        label: `${v.colorName} (${v.materialName})`,
        variant: v,
      });
    }

    for (const [idx, img] of product.gallery.entries()) {
      if (!items.some((s) => s.url === img.url)) {
        items.push({
          id: `img-${idx}`,
          url: img.url,
          label: img.caption || `Sudut ${idx + 1}`,
        });
      }
    }

    if (items.length > 0 && items.length < 4) {
      const origLen = items.length;
      for (let i = origLen; i < 4; i++) {
        const src = items[i % origLen];
        items.push({
          id: `copy-${i}`,
          url: src.url,
          label: src.label,
          variant: src.variant,
        });
      }
    }

    return items.slice(0, 4);
  }, [product]);

  const initialSlideIndex = useMemo(() => {
    const idx = gallerySlides.findIndex(
      (s) => s.variant?.id === initialVariant.id
    );
    return idx >= 0 ? idx : 0;
  }, [gallerySlides, initialVariant.id]);

  const [activeImageIndex, setActiveImageIndex] =
    useState<number>(initialSlideIndex);

  const relatedCarouselRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const syncVariantUrl = (sku: string) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('variant', sku);
    window.history.replaceState(null, '', url.toString());
  };

  const handleSelectVariant = (variant: CatalogVariant) => {
    setSelectedVariant(variant);
    const maxAllowed = Math.min(20, Math.max(1, variant.stock));
    if (quantity > maxAllowed) {
      setQuantity(maxAllowed);
    }
    const foundIdx = gallerySlides.findIndex(
      (s) => s.variant?.id === variant.id || s.url === variant.imageUrl
    );
    if (foundIdx >= 0) {
      setActiveImageIndex(foundIdx);
    }
    syncVariantUrl(variant.sku);
  };

  const handleSelectSlide = (index: number) => {
    setActiveImageIndex(index);
    const slide = gallerySlides[index];
    if (slide?.variant && slide.variant.id !== selectedVariant.id) {
      setSelectedVariant(slide.variant);
      syncVariantUrl(slide.variant.sku);
    }
  };

  const scrollRelated = (direction: 'left' | 'right') => {
    relatedCarouselRef.current?.scrollBy({
      left: direction === 'left' ? -320 : 320,
      behavior: 'smooth',
    });
  };

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return product.rating;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }, [reviews, product.rating]);

  const compared = isCompared(product.id);
  const wishlisted = isWishlisted(product.id);

  return (
    <div className="bg-white min-h-screen">
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-[#18181B] text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2.5 max-w-sm animate-in fade-in slide-in-from-top-3">
          <div className="w-5 h-5 rounded-full bg-[#1E3A2B] flex items-center justify-center text-white shrink-0">
            <Check className="w-3 h-3 stroke-3" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Breadcrumb Bar */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-gray-500 overflow-x-auto py-0.5">
            <Link
              href="/catalog"
              id="back-to-catalog-btn"
              className="flex items-center gap-1.5 font-bold text-gray-900 hover:text-[#1E3A2B] transition-colors py-1 px-2.5 rounded-lg hover:bg-gray-100 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Katalog</span>
            </Link>
            <span className="text-gray-300">/</span>
            <Link
              href={`/catalog?category=${encodeURIComponent(
                product.categorySlug
              )}`}
              className="shrink-0 hover:text-[#1E3A2B] transition-colors"
            >
              {product.categoryName}
            </Link>
            <span className="text-gray-300">/</span>
            <span className="font-semibold text-gray-900 truncate max-w-[200px] sm:max-w-xs">
              {product.name}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center bg-gray-100 p-0.5 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setCurrency('IDR')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  currency === 'IDR'
                    ? 'bg-white text-gray-900 shadow-xs font-bold'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                IDR (Rp)
              </button>
              <button
                type="button"
                onClick={() => setCurrency('USD')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  currency === 'USD'
                    ? 'bg-white text-gray-900 shadow-xs font-bold'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                USD ($)
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleCompare(product)}
              id="toggle-compare-header-btn"
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                compared
                  ? 'border-[#1E3A2B] bg-[#1E3A2B]/10 text-[#1E3A2B]'
                  : 'border-gray-200 bg-white text-gray-600 hover:text-[#1E3A2B]'
              }`}
              title={compared ? 'Hapus dari Komparasi' : 'Bandingkan Produk'}
              aria-label="Bandingkan Produk"
            >
              <Scale className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Product Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="lg:col-span-6 space-y-6">
            <ProductGallery
              productName={product.name}
              slides={gallerySlides}
              activeIndex={activeImageIndex}
              onSelectSlide={handleSelectSlide}
              onOpenAR={() => setIsAROpen(true)}
            />

            <DimensionSummaryCard
              product={product}
              variant={selectedVariant}
              quantity={quantity}
            />
          </div>

          <div className="lg:col-span-6">
            <VariantSelector
              product={product}
              selectedVariant={selectedVariant}
              currency={currency}
              quantity={quantity}
              includeAssembly={includeAssembly}
              isWishlisted={wishlisted}
              reviewCount={reviews.length}
              averageRating={averageRating}
              onSelectVariant={handleSelectVariant}
              onChangeQuantity={setQuantity}
              onToggleAssembly={setIncludeAssembly}
              onToggleWishlist={() => void toggleWishlist(product)}
              onScrollToReviews={() => {
                setActiveTab('review');
                document
                  .getElementById('product-tabs-section')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              onPhaseNotice={showToast}
            />
          </div>
        </div>

        {/* Product Tabs */}
        <div
          id="product-tabs-section"
          className="mt-16 pt-8 border-t border-gray-100 scroll-mt-24"
        >
          <div className="flex items-center justify-center gap-6 sm:gap-14 md:gap-20 border-b border-gray-200/80 mb-8 sm:mb-10 overflow-x-auto">
            {(
              [
                { id: 'description', label: 'Description' },
                { id: 'additional', label: 'Additional Information' },
                { id: 'review', label: `Review (${reviews.length})` },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  id={`tab-btn-${tab.id}`}
                  className={`relative pb-3.5 sm:pb-4 text-sm sm:text-lg transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-[#1E3A2B] font-bold'
                      : 'text-gray-400 hover:text-gray-700 font-semibold'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1E3A2B] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>

          {activeTab === 'description' && (
            <DimensionSpecs
              product={product}
              variant={selectedVariant}
              quantity={quantity}
              activeTab="description"
            />
          )}

          {activeTab === 'additional' && (
            <DimensionSpecs
              product={product}
              variant={selectedVariant}
              quantity={quantity}
              activeTab="additional"
            />
          )}

          {activeTab === 'review' && <VerifiedReviews reviews={reviews} />}
        </div>

        {/* Related Products Carousel */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 sm:mt-20 pt-12 sm:pt-16 border-t border-gray-100">
            <div className="flex flex-col items-center justify-center text-center mb-8 sm:mb-10">
              <div className="inline-flex items-center gap-2 mb-2.5">
                <span className="w-5 h-0.5 bg-[#F6A925] rounded-full inline-block" />
                <span className="text-xs sm:text-sm font-medium text-gray-700 tracking-wide">
                  Related Products
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                Explore <span className="text-[#1E3A2B]">Related Products</span>
              </h2>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => scrollRelated('left')}
                aria-label="Geser produk terkait ke kiri"
                className="hidden sm:flex absolute -left-4 top-1/3 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white shadow-md border border-gray-200 items-center justify-center hover:border-[#1E3A2B] text-gray-800 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => scrollRelated('right')}
                aria-label="Geser produk terkait ke kanan"
                className="hidden sm:flex absolute -right-4 top-1/3 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white shadow-md border border-gray-200 items-center justify-center hover:border-[#1E3A2B] text-gray-800 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div
                ref={relatedCarouselRef}
                className="flex gap-5 sm:gap-6 overflow-x-auto scroll-smooth pb-6 pt-2 px-1 snap-x snap-mandatory"
              >
                {relatedProducts.map((rel) => {
                  const priceIdr = rel.defaultVariant.price;
                  const discountPercent =
                    rel.originalPrice && rel.originalPrice > priceIdr
                      ? Math.round(
                          ((rel.originalPrice - priceIdr) / rel.originalPrice) *
                            100
                        )
                      : 0;
                  const relWishlisted = isWishlisted(rel.id);
                  const relHref = `/products/${rel.slug}?variant=${encodeURIComponent(
                    rel.defaultVariant.sku
                  )}`;

                  return (
                    <div
                      key={rel.id}
                      className="w-[250px] sm:w-[275px] shrink-0 snap-start flex flex-col group/card"
                    >
                      <div className="relative rounded-3xl bg-[#F4F5F7] p-5 aspect-square flex items-center justify-center overflow-hidden transition-colors group-hover/card:bg-[#EEF0F3]">
                        {discountPercent > 0 && (
                          <span className="absolute top-3.5 left-3.5 bg-[#1E3A2B] text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-xs z-10 pointer-events-none">
                            {discountPercent}% off
                          </span>
                        )}

                        <div className="absolute top-3.5 right-3.5 flex flex-col gap-1.5 z-10">
                          <button
                            type="button"
                            onClick={() => void toggleWishlist(rel)}
                            title={
                              relWishlisted
                                ? 'Hapus dari Wishlist'
                                : 'Simpan ke Wishlist'
                            }
                            aria-label={`Simpan ${rel.name} ke Wishlist`}
                            className="w-8 h-8 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center transition-all cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 transition-colors ${
                                relWishlisted
                                  ? 'fill-red-500 text-red-500'
                                  : 'text-gray-700 hover:text-red-500'
                              }`}
                            />
                          </button>

                          <Link
                            href={relHref}
                            title="Lihat Detail Produk"
                            aria-label={`Lihat detail ${rel.name}`}
                            className="w-8 h-8 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-gray-700 hover:text-[#1E3A2B] transition-all"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </Link>

                          <button
                            type="button"
                            onClick={() =>
                              showToast(
                                `Keranjang belanja untuk "${rel.name}" aktif di Fase 3.`
                              )
                            }
                            title="Tambah ke Keranjang"
                            aria-label={`Tambah ${rel.name} ke Keranjang`}
                            className="w-8 h-8 rounded-full bg-white shadow-xs hover:shadow-md flex items-center justify-center text-gray-700 hover:text-[#1E3A2B] transition-all cursor-pointer"
                          >
                            <ShoppingBag className="w-4 h-4" />
                          </button>
                        </div>

                        <Link href={relHref} className="block w-full h-full">
                          <ImageWithSkeleton
                            src={rel.defaultVariant.imageUrl}
                            alt={rel.name}
                            objectFit="cover"
                            sizes="275px"
                            className="group-hover/card:scale-105 transition-transform duration-300 rounded-2xl"
                            containerClassName="rounded-2xl"
                          />
                        </Link>
                      </div>

                      <div className="mt-3.5 space-y-1">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="text-gray-400 font-normal">
                            {rel.categoryName}
                          </span>
                          <div className="flex items-center gap-1 font-bold text-gray-900">
                            <Star className="w-3.5 h-3.5 fill-[#F6A925] text-[#F6A925]" />
                            <span>
                              {rel.rating !== null && rel.reviewCount > 0
                                ? rel.rating.toFixed(1)
                                : 'Baru'}
                            </span>
                          </div>
                        </div>

                        <Link href={relHref}>
                          <h3 className="font-bold text-sm sm:text-base text-gray-900 line-clamp-1 group-hover/card:text-[#1E3A2B] transition-colors">
                            {rel.name}
                          </h3>
                        </Link>

                        <div className="flex items-baseline gap-2 pt-0.5">
                          <span className="font-bold text-sm sm:text-base text-gray-900">
                            {currency === 'USD'
                              ? formatUsd(priceIdr)
                              : formatRupiah(priceIdr)}
                          </span>
                          {rel.originalPrice && rel.originalPrice > priceIdr && (
                            <span className="text-xs sm:text-sm text-gray-400 line-through font-normal">
                              {currency === 'USD'
                                ? formatUsd(rel.originalPrice)
                                : formatRupiah(rel.originalPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* AR Viewer Modal (Client-only dynamic ssr: false) */}
      <ARViewerDynamic
        product={product}
        initialVariant={selectedVariant}
        isOpen={isAROpen}
        onClose={() => setIsAROpen(false)}
        onFeedback={showToast}
      />
    </div>
  );
}
