'use client';

import { useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CameraARIcon,
  CheckIcon,
  EyeQuickViewIcon,
  HeartIcon,
  ShoppingCartIcon,
  StarRatingIcon,
} from '@/components/ui/RumaIcons';
import { useWishlist } from '@/components/account/WishlistContext';
import { useCart } from '@/components/checkout/CartContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import {
  calculateMonthlyInstallment,
  formatDimensions,
  formatRupiah,
} from '@/lib/formatters';
import type { CatalogProduct, CatalogVariant } from '@/types/catalog';
import { useCompare } from './CompareContext';

interface ProductCardProps {
  product: CatalogProduct;
  currency?: 'IDR' | 'USD';
  onQuickView?: (product: CatalogProduct, variant: CatalogVariant) => void;
  onOpenAR?: (product: CatalogProduct, variant: CatalogVariant) => void;
}

function formatUsd(idr: number): string {
  return `$${Math.round(idr / 15000).toFixed(2)}`;
}

export function ProductCard({
  product,
  currency = 'IDR',
  onQuickView,
  onOpenAR,
}: ProductCardProps) {
  const router = useRouter();
  const { isCompared, toggleCompare } = useCompare();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addItem, mutatingVariantIds } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<CatalogVariant>(
    product.defaultVariant
  );
  const [justCheckedAction, setJustCheckedAction] = useState(false);

  const isAddingToCart = mutatingVariantIds.includes(selectedVariant.id);
  const isOutOfStock = selectedVariant.stock <= 0;

  const compared = isCompared(product.id);
  const wishlisted = isWishlisted(product.id);
  const currentPrice = selectedVariant.price;
  const monthlyPayLater = calculateMonthlyInstallment(currentPrice, 6);
  const discountPercent =
    product.originalPrice && product.originalPrice > currentPrice
      ? Math.round(
          ((product.originalPrice - currentPrice) / product.originalPrice) * 100
        )
      : null;

  const detailHref = `/products/${product.slug}?variant=${encodeURIComponent(
    selectedVariant.sku
  )}`;

  const handleAddToCart = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || isAddingToCart) return;

    const result = await addItem({
      variantId: selectedVariant.id,
      quantity: 1,
      includeAssembly: false,
      productName: product.name,
    });
    if (result.ok) {
      setJustCheckedAction(true);
      setTimeout(() => setJustCheckedAction(false), 1400);
    }
  };

  return (
    <article className="group bg-white rounded-2xl md:rounded-3xl p-2.5 sm:p-4 md:p-6 border border-[#F3F4F6] hover:border-[#E5E7EB] hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative">
      {/* Top Media Container */}
      <div className="relative aspect-square sm:aspect-[16/11] rounded-xl md:rounded-2xl overflow-hidden bg-[#F3F4F6] mb-2.5 sm:mb-4 md:mb-5">
        <Link href={detailHref} className="block w-full h-full">
          <ImageWithSkeleton
            src={selectedVariant.imageUrl}
            alt={`${product.name} - ${selectedVariant.colorName}`}
            objectFit="cover"
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 50vw, 33vw"
            className="group-hover:scale-104 transition-transform duration-500 ease-out"
            containerClassName="rounded-xl md:rounded-2xl"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-2 left-2 md:top-3 md:left-3 flex flex-col gap-1 md:gap-1.5 z-10 pointer-events-none">
          {product.isSpaceSaver && (
            <span className="px-1.5 py-0.5 md:px-2.5 md:py-1 rounded-md md:rounded-lg bg-[#1A241E] text-white text-[9px] md:text-[11px] font-bold backdrop-blur-xs tracking-tight whitespace-nowrap shadow-xs">
              HEMAT RUANG
            </span>
          )}
          {discountPercent !== null && (
            <span className="px-1.5 py-0.5 md:px-2.5 md:py-1 rounded-md md:rounded-lg bg-[#DB9558] text-white text-[9px] md:text-[11px] font-black shadow-xs whitespace-nowrap">
              HEMAT {discountPercent}%
            </span>
          )}
        </div>

        {/* Top Right Action Icons */}
        <div className="absolute top-2 right-2 md:top-3 md:right-3 flex flex-col gap-1.5 md:gap-2 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              void toggleWishlist(product);
            }}
            className={`w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full shadow-xs flex items-center justify-center transition-all cursor-pointer ${
              wishlisted
                ? 'bg-red-50 text-red-500 ring-1 ring-red-200'
                : 'bg-white/95 text-[#6B7280] hover:text-red-500 hover:bg-white'
            }`}
            title={wishlisted ? 'Hapus dari Wishlist' : 'Tambah ke Wishlist'}
            aria-label={
              wishlisted
                ? `Hapus ${product.name} dari Wishlist`
                : `Simpan ${product.name} ke Wishlist`
            }
          >
            <HeartIcon
              filled={wishlisted}
              className={`w-3.5 h-3.5 md:w-4.5 md:h-4.5 ${wishlisted ? 'text-red-500' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (onOpenAR) {
                onOpenAR(product, selectedVariant);
              } else {
                router.push(
                  `/products/${product.slug}?variant=${encodeURIComponent(
                    selectedVariant.sku
                  )}&ar=1`
                );
              }
            }}
            className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-full bg-white/95 text-[#6B7280] hover:text-[#DB9558] hover:bg-white shadow-xs flex items-center justify-center transition-all cursor-pointer"
            title="Lihat AR di Ruanganmu"
            aria-label={`Pratinjau AR ${product.name}`}
          >
            <CameraARIcon className="w-3.5 h-3.5 md:w-4.5 md:h-4.5" />
          </button>
        </div>

        {/* Floating Quick Action Bar on Hover (Desktop) */}
        <div className="hidden md:flex absolute inset-x-3 bottom-3 z-10 gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {onQuickView ? (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product, selectedVariant);
              }}
              className="flex-1 py-2.5 px-3 rounded-xl bg-white/95 text-[#1A241E] text-xs font-bold shadow-md hover:bg-white flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <EyeQuickViewIcon className="w-4 h-4 text-[#DB9558]" />
              <span>Quick View</span>
            </button>
          ) : (
            <Link
              href={detailHref}
              className="flex-1 py-2.5 px-4 rounded-xl bg-white/95 text-[#1A241E] text-xs sm:text-sm font-bold shadow-md hover:bg-white flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <EyeQuickViewIcon className="w-4 h-4 text-[#DB9558]" />
              <span>Lihat Detail Lengkap</span>
            </Link>
          )}
        </div>
      </div>

      {/* Product Content Details */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Dimension pill & honest rating */}
          <div className="flex items-center justify-between gap-1 md:gap-2 mb-1.5 md:mb-2.5">
            <span className="inline-flex items-center px-1.5 py-0.5 md:px-2.5 md:py-1 rounded-md md:rounded-lg bg-[#FCFBF8] border border-[#F3F4F6] text-[#4B5563] text-[10px] md:text-xs font-semibold font-mono truncate max-w-[64%]">
              {formatDimensions({
                length: selectedVariant.lengthCm,
                width: selectedVariant.widthCm,
                height: selectedVariant.heightCm,
              })}
            </span>

            <div className="flex items-center gap-0.5 md:gap-1.5 text-[10px] md:text-sm text-[#1A241E] shrink-0 whitespace-nowrap font-medium">
              <StarRatingIcon filled className="w-3 h-3 md:w-4 md:h-4 text-[#F59E0B]" />
              {product.rating !== null && product.reviewCount > 0 ? (
                <>
                  <span className="font-black">{product.rating.toFixed(1)}</span>
                  <span className="text-[#9CA3AF] text-[10px] md:text-xs">
                    ({product.reviewCount})
                  </span>
                </>
              ) : (
                <span className="text-[9px] md:text-[11px] font-bold text-[#97A87A] bg-[#ECFDF5] px-1.5 md:px-2 py-0.5 rounded-full">
                  Baru
                </span>
              )}
            </div>
          </div>

          <Link href={detailHref}>
            <h3 className="font-black text-xs sm:text-sm md:text-lg text-[#1A241E] line-clamp-2 md:line-clamp-1 group-hover:text-[#DB9558] transition-colors mb-1 md:mb-1.5 leading-snug">
              {product.name}
            </h3>
          </Link>

          <p className="hidden sm:block text-xs sm:text-sm text-[#6B7280] line-clamp-2 leading-relaxed mb-3 md:mb-4 min-h-[36px] sm:min-h-[40px]">
            {product.tagline}
          </p>

          {/* Variant Swatches */}
          <div className="flex items-center justify-between gap-1.5 md:gap-2 mb-2.5 md:mb-4 py-0.5 md:py-1">
            <div className="flex items-center gap-1 md:gap-1.5 min-w-0">
              <span className="hidden sm:inline text-xs text-[#6B7280] whitespace-nowrap font-medium">
                Warna:
              </span>
              <span className="text-[10px] md:text-xs font-bold text-[#1A241E] truncate">
                {selectedVariant.colorName}
              </span>
            </div>

            <div className="flex items-center gap-1.5 md:gap-2 p-0.5 md:p-1 shrink-0">
              {product.variants.map((v) => {
                const isSelected = selectedVariant.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`w-4 h-4 md:w-6 md:h-6 rounded-full flex items-center justify-center p-[1.5px] md:p-[2px] transition-all shrink-0 cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-[#1A241E] ring-offset-1 md:ring-offset-2 ring-offset-white shadow-xs scale-105'
                        : 'ring-1 ring-black/15 hover:ring-black/40 hover:scale-110'
                    }`}
                    title={`${v.colorName} (${v.materialName})`}
                    aria-label={`Pilih varian ${v.colorName}`}
                  >
                    <span
                      className="w-full h-full rounded-full block border border-black/10 shadow-inner"
                      style={{ backgroundColor: v.colorHex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pricing & PayLater Section */}
        <div>
          <div className="pt-2 md:pt-3.5 border-t border-[#F3F4F6]">
            <div className="flex items-baseline gap-1.5 md:gap-2.5 flex-wrap">
              <span className="text-sm sm:text-base md:text-xl font-black text-[#1A241E] whitespace-nowrap">
                {currency === 'IDR'
                  ? formatRupiah(currentPrice)
                  : formatUsd(currentPrice)}
              </span>
              {product.originalPrice && product.originalPrice > currentPrice && (
                <span className="text-[10px] sm:text-xs md:text-sm text-[#9CA3AF] line-through whitespace-nowrap">
                  {currency === 'IDR'
                    ? formatRupiah(product.originalPrice)
                    : formatUsd(product.originalPrice)}
                </span>
              )}
            </div>
            <div className="text-[10px] md:text-xs text-[#6B7280] mt-1 md:mt-1.5 flex items-center gap-1 md:gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
              <span className="font-medium">Cicilan 0%:</span>
              <span className="font-bold text-[#1A241E] truncate">
                {formatRupiah(monthlyPayLater)}/bln
              </span>
            </div>
          </div>

          {/* Bottom Actions: Compare Checkbox & Cart Notice */}
          <div className="mt-2.5 md:mt-4 pt-2.5 md:pt-3.5 flex items-center justify-between gap-2 md:gap-3 border-t border-[#F3F4F6]">
            <label className="flex items-center gap-1.5 md:gap-2 text-[11px] md:text-xs text-[#6B7280] hover:text-[#1A241E] cursor-pointer select-none whitespace-nowrap truncate font-medium">
              <input
                type="checkbox"
                checked={compared}
                onChange={() => toggleCompare(product)}
                className="w-3.5 h-3.5 md:w-4 md:h-4 rounded text-[#1A241E] accent-[#1A241E] cursor-pointer"
              />
              <span className="truncate">Bandingkan</span>
            </label>

            <button
              type="button"
              disabled={isOutOfStock || isAddingToCart}
              onClick={(e) => void handleAddToCart(e)}
              className={`w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl transition-all flex items-center justify-center shadow-xs shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                justCheckedAction
                  ? 'bg-[#DB9558] text-white shadow-sm'
                  : 'bg-[#1A241E] hover:bg-[#1A241E]/90 text-white hover:scale-105 active:scale-95'
              }`}
              title={isOutOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
              aria-label={`Tambah ${product.name} ke Keranjang`}
            >
              {justCheckedAction ? (
                <CheckIcon className="w-3.5 h-3.5 md:w-4.5 md:h-4.5" />
              ) : (
                <ShoppingCartIcon className="w-3.5 h-3.5 md:w-4.5 md:h-4.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
