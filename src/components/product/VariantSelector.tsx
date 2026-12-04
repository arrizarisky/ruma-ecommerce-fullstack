'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Heart,
  Layers,
  Minus,
  Plus,
  Share2,
  Star,
  Wrench,
} from 'lucide-react';
import { useCart } from '@/components/checkout/CartContext';
import {
  calculateMonthlyInstallment,
  formatRupiah,
} from '@/lib/formatters';
import type { CatalogProduct, CatalogVariant } from '@/types/catalog';

interface VariantSelectorProps {
  product: CatalogProduct;
  selectedVariant: CatalogVariant;
  currency: 'IDR' | 'USD';
  quantity: number;
  includeAssembly: boolean;
  isWishlisted: boolean;
  reviewCount: number;
  averageRating: number | null;
  onSelectVariant: (variant: CatalogVariant) => void;
  onChangeQuantity: (quantity: number) => void;
  onToggleAssembly: (checked: boolean) => void;
  onToggleWishlist: () => void;
  onScrollToReviews: () => void;
}

function formatUsd(idr: number): string {
  return `$${(idr / 15000).toFixed(2)}`;
}

export function VariantSelector({
  product,
  selectedVariant,
  currency,
  quantity,
  includeAssembly,
  isWishlisted,
  reviewCount,
  averageRating,
  onSelectVariant,
  onChangeQuantity,
  onToggleAssembly,
  onToggleWishlist,
  onScrollToReviews,
}: VariantSelectorProps) {
  const { addItem, buyNow, mutatingVariantIds } = useCart();
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const isMutating = mutatingVariantIds.includes(selectedVariant.id);

  const currentPrice = selectedVariant.price;
  const maxOrderQty = Math.min(20, Math.max(1, selectedVariant.stock));
  const isOutOfStock = selectedVariant.stock <= 0;
  const monthlyInstallment = calculateMonthlyInstallment(currentPrice, 6);

  const discountPercent =
    product.originalPrice && product.originalPrice > currentPrice
      ? Math.round(
          ((product.originalPrice - currentPrice) / product.originalPrice) * 100
        )
      : null;

  const tagsList = [
    'Furniture',
    product.categoryName,
    ...(product.roomType ? [product.roomType] : []),
    ...(product.isSpaceSaver ? ['Hemat Ruang'] : []),
  ].join(', ');

  const handleAddToCartClick = async () => {
    if (isOutOfStock || isMutating) return;
    const result = await addItem({
      variantId: selectedVariant.id,
      quantity,
      includeAssembly: product.assemblyAvailable ? includeAssembly : false,
      productName: product.name,
    });
    if (result.ok) {
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 1800);
    }
  };

  const handleBuyNowClick = async () => {
    if (isOutOfStock || isMutating) return;
    await buyNow({
      variantId: selectedVariant.id,
      quantity,
      includeAssembly: product.assemblyAvailable ? includeAssembly : false,
      productName: product.name,
    });
  };

  const handleCopyShareLink = () => {
    if (typeof window === 'undefined' || !navigator.clipboard) return;
    void navigator.clipboard.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Category, Name & Stock Badge */}
      <div>
        <span className="text-sm font-medium text-gray-400 tracking-wide block mb-1">
          {product.categoryName}
          {product.roomType ? ` • ${product.roomType}` : ''}
        </span>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight">
            {product.name}
          </h1>
          {isOutOfStock ? (
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
              Stok Habis
            </span>
          ) : selectedVariant.stock <= 5 ? (
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
              Stok Menipis ({selectedVariant.stock} unit)
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-[#E8F8F0] text-[#1E3A2B] border border-[#A7E3C4]">
              In Stock ({selectedVariant.stock} unit)
            </span>
          )}
        </div>
      </div>

      {/* Rating & Review Count */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="flex items-center text-[#F6A925]">
          {Array.from({ length: 5 }).map((_, i) => {
            const filled =
              averageRating !== null && i < Math.round(averageRating);
            return (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  filled
                    ? 'fill-[#F6A925] text-[#F6A925]'
                    : 'text-gray-300'
                }`}
              />
            );
          })}
        </div>
        <button
          type="button"
          onClick={onScrollToReviews}
          className="text-sm font-semibold text-gray-800 hover:text-[#1E3A2B] transition-colors cursor-pointer"
        >
          {averageRating !== null && reviewCount > 0
            ? `${averageRating.toFixed(1)} (${reviewCount} Ulasan Terverifikasi)`
            : 'Produk Baru • Belum ada ulasan'}
        </button>
      </div>

      {/* Pricing & 0% Installment */}
      <div className="space-y-1.5">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-2xl sm:text-3xl font-bold text-gray-900">
            {currency === 'USD'
              ? formatUsd(currentPrice)
              : formatRupiah(currentPrice)}
          </span>
          {product.originalPrice && product.originalPrice > currentPrice && (
            <>
              <span className="text-base sm:text-lg text-gray-400 line-through font-normal">
                {currency === 'USD'
                  ? formatUsd(product.originalPrice)
                  : formatRupiah(product.originalPrice)}
              </span>
              {discountPercent !== null && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#F6A925] text-gray-950 text-xs font-black">
                  HEMAT {discountPercent}%
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span>Cicilan 0%:</span>
          <span className="px-2 py-0.5 rounded-md bg-[#7A907C]/15 text-[#1E3A2B] font-bold">
            {formatRupiah(monthlyInstallment)}/bln (6x PayLater / Kartu Kredit)
          </span>
        </div>
      </div>

      {/* Short Description */}
      <p className="text-sm sm:text-base text-gray-500 leading-relaxed max-w-xl">
        {product.tagline || product.description}
      </p>

      {/* Variant Color & Material Selector */}
      <div className="space-y-3">
        <div className="text-sm text-gray-900 font-semibold flex flex-wrap items-center gap-1.5">
          <span>Finishing &amp; Warna:</span>
          <span className="font-normal text-gray-700">
            {selectedVariant.colorName} ({selectedVariant.materialName})
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {product.variants.map((v) => {
            const isSelected = selectedVariant.id === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVariant(v)}
                id={`color-swatch-btn-${v.id}`}
                className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#1E3A2B] bg-[#1E3A2B]/5 text-[#1E3A2B] ring-1 ring-[#1E3A2B]'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
                title={`${v.colorName} — ${v.materialName}`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: v.colorHex }}
                />
                <span>{v.colorName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity Stepper + Add To Cart + Buy Now + Wishlist */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
        <div className="flex items-center border border-gray-200 rounded-full h-12 bg-white px-1 shadow-2xs">
          <button
            type="button"
            onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            id="qty-minus-btn"
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 disabled:opacity-30 transition-colors cursor-pointer"
            aria-label="Kurangi jumlah"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span
            id="qty-value-display"
            className="w-10 text-center font-semibold text-gray-900 text-sm select-none"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() =>
              onChangeQuantity(Math.min(maxOrderQty, quantity + 1))
            }
            disabled={quantity >= maxOrderQty || isOutOfStock}
            id="qty-plus-btn"
            className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 disabled:opacity-30 transition-colors cursor-pointer"
            aria-label="Tambah jumlah"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => void handleAddToCartClick()}
          disabled={isOutOfStock || isMutating}
          id="add-to-cart-cta-btn"
          className={`px-7 sm:px-8 h-12 rounded-full font-semibold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            addedSuccess
              ? 'bg-[#152a1f] text-white ring-2 ring-[#A7E3C4]'
              : 'bg-[#1E3A2B] hover:bg-[#152a1f] text-white active:scale-98'
          }`}
        >
          {addedSuccess ? (
            <>
              <Check className="w-4 h-4 text-[#F6A925]" />
              <span>Ditambahkan!</span>
            </>
          ) : (
            <span>{isMutating ? 'Menyimpan...' : 'Add To Cart'}</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleBuyNowClick()}
          disabled={isOutOfStock || isMutating}
          id="buy-now-cta-btn"
          className="px-7 sm:px-8 h-12 rounded-full font-semibold text-sm bg-[#F6A925] hover:bg-[#e09519] text-gray-950 transition-all shadow-sm flex items-center justify-center active:scale-98 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span>Buy Now</span>
        </button>

        <button
          type="button"
          onClick={onToggleWishlist}
          id="product-detail-wishlist-btn"
          className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all cursor-pointer shadow-2xs ${
            isWishlisted
              ? 'border-red-200 bg-red-50 text-red-500'
              : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:text-red-500'
          }`}
          aria-label={isWishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
          title={isWishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
        >
          <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </div>

      {/* Assembly Add-On */}
      {product.assemblyAvailable && (
        <div className="p-3.5 rounded-2xl border border-gray-200 bg-gray-50/70 hover:border-[#1E3A2B]/40 transition-colors">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeAssembly}
              onChange={(e) => onToggleAssembly(e.target.checked)}
              id="include-assembly-checkbox"
              className="mt-0.5 w-4 h-4 text-[#1E3A2B] accent-[#1E3A2B] rounded border-gray-300 cursor-pointer"
            />
            <div className="flex-1 space-y-0.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-gray-900 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-[#1E3A2B]" />
                  <span>Tambah Jasa Perakitan Teknisi Ruma</span>
                </span>
                <span className="font-extrabold text-[#1E3A2B]">
                  +
                  {currency === 'USD'
                    ? formatUsd(product.assemblyFee)
                    : formatRupiah(product.assemblyFee)}
                </span>
              </div>
              <p className="text-gray-500 text-[11px] leading-relaxed">
                Teknisi bersertifikasi merakit furnitur langsung di kamar Anda
                {quantity > 1
                  ? ` (estimasi ${formatRupiah(product.assemblyFee * quantity)} untuk ${quantity} unit)`
                  : ''}
                .
              </p>
            </div>
          </label>
        </div>
      )}

      {/* Divider */}
      <div className="border-t border-gray-200 pt-5 space-y-2.5 text-sm text-gray-600">
        <div>
          <span className="font-bold text-gray-900">SKU : </span>
          <span className="font-mono text-gray-700">{selectedVariant.sku}</span>
        </div>
        <div>
          <span className="font-bold text-gray-900">Tags : </span>
          <span className="text-gray-700">{tagsList}</span>
        </div>
        <div className="flex items-center gap-2.5 pt-1">
          <span className="font-bold text-gray-900 mr-1">Share : </span>
          <button
            type="button"
            onClick={handleCopyShareLink}
            id="share-copy-link-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-900 text-white text-xs font-semibold hover:bg-[#1E3A2B] transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{shareCopied ? 'Tautan Tersalin!' : 'Salin Tautan Varian'}</span>
          </button>
        </div>
      </div>

      {/* Moodboard 2D Shortcut */}
      <Link
        href={`/moodboard?product=${encodeURIComponent(
          product.slug
        )}&variant=${encodeURIComponent(selectedVariant.sku)}`}
        id="btn-moodboard-simulation"
        className="w-full py-2.5 px-4 rounded-2xl border border-gray-200 hover:border-[#1E3A2B] bg-white text-gray-700 hover:text-gray-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
      >
        <Layers className="w-3.5 h-3.5 text-[#1E3A2B]" />
        <span>Coba Simulasi Tata Letak di Kanvas Moodboard Ruma</span>
      </Link>
    </div>
  );
}
