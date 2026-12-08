'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CalculatorIcon,
  CheckIcon,
  HeartIcon,
  MinusIcon,
  MoodboardIcon,
  PlusIcon,
  ShareIcon,
  StarRatingIcon,
  WrenchAssemblyIcon,
} from '@/components/ui/RumaIcons';
import { useCart } from '@/components/checkout/CartContext';
import { InstallmentPreviewModal } from '@/components/checkout/InstallmentPreviewModal';
import {
  calculateInstallmentPerMonth,
  formatRupiah,
  INSTALLMENT_MIN_AMOUNT,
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
  const [isInstallmentModalOpen, setIsInstallmentModalOpen] = useState(false);

  const isMutating = mutatingVariantIds.includes(selectedVariant.id);

  const currentPrice = selectedVariant.price;
  const maxOrderQty = Math.min(20, Math.max(1, selectedVariant.stock));
  const isOutOfStock = selectedVariant.stock <= 0;
  const configuredTotal =
    currentPrice * quantity +
    (product.assemblyAvailable && includeAssembly
      ? product.assemblyFee * quantity
      : 0);
  const monthlyInstallment = calculateInstallmentPerMonth(configuredTotal, 12);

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
        <span className="text-sm font-medium text-[#6B7280] tracking-wide block mb-1">
          {product.categoryName}
          {product.roomType ? ` • ${product.roomType}` : ''}
        </span>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A241E] tracking-tight">
            {product.name}
          </h1>
          {isOutOfStock ? (
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
              Stok Habis
            </span>
          ) : selectedVariant.stock <= 5 ? (
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]">
              Stok Menipis ({selectedVariant.stock} unit)
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold bg-[#ECFDF5] text-[#047857] border border-[#D1FAE5]">
              In Stock ({selectedVariant.stock} unit)
            </span>
          )}
        </div>
      </div>

      {/* Rating & Review Count */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <div className="flex items-center text-[#F59E0B]">
          {Array.from({ length: 5 }).map((_, i) => {
            const filled =
              averageRating !== null && i < Math.round(averageRating);
            return (
              <StarRatingIcon
                key={i}
                filled={filled}
                className={`w-4 h-4 ${
                  filled ? 'text-[#F59E0B]' : 'text-[#D1D5DB]'
                }`}
              />
            );
          })}
        </div>
        <button
          type="button"
          onClick={onScrollToReviews}
          className="text-sm font-semibold text-[#1A241E] hover:text-[#DB9558] transition-colors cursor-pointer"
        >
          {averageRating !== null && reviewCount > 0
            ? `${averageRating.toFixed(1)} (${reviewCount} Ulasan Terverifikasi)`
            : 'Produk Baru • Belum ada ulasan'}
        </button>
      </div>

      {/* Pricing & 0% Installment */}
      <div className="space-y-1.5">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-2xl sm:text-3xl font-bold text-[#1A241E]">
            {currency === 'USD'
              ? formatUsd(currentPrice)
              : formatRupiah(currentPrice)}
          </span>
          {product.originalPrice && product.originalPrice > currentPrice && (
            <>
              <span className="text-base sm:text-lg text-[#9CA3AF] line-through font-normal">
                {currency === 'USD'
                  ? formatUsd(product.originalPrice)
                  : formatRupiah(product.originalPrice)}
              </span>
              {discountPercent !== null && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#DB9558] text-white text-xs font-black">
                  HEMAT {discountPercent}%
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
          <span>Cicilan 0%:</span>
          <button
            type="button"
            id="product-installment-preview-btn"
            onClick={() => setIsInstallmentModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FCF9EA] hover:bg-[#FEF3C7] border border-[#FDE68A] text-[#1A241E] font-bold transition-colors cursor-pointer"
          >
            <CalculatorIcon className="w-3.5 h-3.5 text-[#DB9558] shrink-0" />
            <span>
              {configuredTotal >= INSTALLMENT_MIN_AMOUNT
                ? `Mulai ${formatRupiah(monthlyInstallment)}/bln (3x / 6x / 12x)`
                : 'Simulasi Cicilan 0% (Min. Rp 500.000)'}
            </span>
          </button>
        </div>
      </div>

      {/* Short Description */}
      <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-xl">
        {product.tagline || product.description}
      </p>

      {/* Variant Color & Material Selector */}
      <div className="space-y-3">
        <div className="text-sm text-[#1A241E] font-semibold flex flex-wrap items-center gap-1.5">
          <span>Finishing &amp; Warna:</span>
          <span className="font-normal text-[#4B5563]">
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
                    ? 'border-[#DB9558] bg-[#FCF9EA] text-[#1A241E] ring-1 ring-[#DB9558]'
                    : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:border-[#D1D5DB]'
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
        <div className="flex items-center border border-[#E5E7EB] rounded-full h-12 bg-white px-1 shadow-2xs">
          <button
            type="button"
            onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            id="qty-minus-btn"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#1A241E] hover:bg-[#F3F4F6] disabled:opacity-30 transition-colors cursor-pointer"
            aria-label="Kurangi jumlah"
          >
            <MinusIcon className="w-3.5 h-3.5" />
          </button>
          <span
            id="qty-value-display"
            className="w-10 text-center font-semibold text-[#1A241E] text-sm select-none"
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
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#1A241E] hover:bg-[#F3F4F6] disabled:opacity-30 transition-colors cursor-pointer"
            aria-label="Tambah jumlah"
          >
            <PlusIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => void handleAddToCartClick()}
          disabled={isOutOfStock || isMutating}
          id="add-to-cart-cta-btn"
          className={`px-7 sm:px-8 h-12 rounded-full font-semibold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            addedSuccess
              ? 'bg-[#1A241E] text-white ring-2 ring-[#97A87A]'
              : 'bg-[#1A241E] hover:bg-[#1A241E]/90 text-white active:scale-98'
          }`}
        >
          {addedSuccess ? (
            <>
              <CheckIcon className="w-4 h-4 text-[#DB9558]" />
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
          className="px-7 sm:px-8 h-12 rounded-full font-semibold text-sm bg-[#DB9558] hover:bg-[#DB9558]/90 text-white transition-all shadow-sm flex items-center justify-center active:scale-98 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
              : 'border-[#E5E7EB] bg-white hover:bg-[#FCFBF8] text-[#4B5563] hover:text-red-500'
          }`}
          aria-label={isWishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
          title={isWishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
        >
          <HeartIcon filled={isWishlisted} className={`w-5 h-5 ${isWishlisted ? 'text-red-500' : ''}`} />
        </button>
      </div>

      {/* Assembly Add-On */}
      {product.assemblyAvailable && (
        <div className="p-3.5 rounded-2xl border border-[#F3F4F6] bg-[#FCFBF8] hover:border-[#97A87A] transition-colors">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeAssembly}
              onChange={(e) => onToggleAssembly(e.target.checked)}
              id="include-assembly-checkbox"
              className="mt-0.5 w-4 h-4 text-[#1A241E] accent-[#1A241E] rounded border-[#D1D5DB] cursor-pointer"
            />
            <div className="flex-1 space-y-0.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#1A241E] flex items-center gap-1.5">
                  <WrenchAssemblyIcon className="w-3.5 h-3.5 text-[#97A87A]" />
                  <span>Tambah Jasa Perakitan Teknisi Ruma</span>
                </span>
                <span className="font-extrabold text-[#DB9558]">
                  +
                  {currency === 'USD'
                    ? formatUsd(product.assemblyFee)
                    : formatRupiah(product.assemblyFee)}
                </span>
              </div>
              <p className="text-[#6B7280] text-[11px] leading-relaxed">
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
      <div className="border-t border-[#F3F4F6] pt-5 space-y-2.5 text-sm text-[#4B5563]">
        <div>
          <span className="font-bold text-[#1A241E]">SKU : </span>
          <span className="font-mono text-[#4B5563]">{selectedVariant.sku}</span>
        </div>
        <div>
          <span className="font-bold text-[#1A241E]">Tags : </span>
          <span className="text-[#4B5563]">{tagsList}</span>
        </div>
        <div className="flex items-center gap-2.5 pt-1">
          <span className="font-bold text-[#1A241E] mr-1">Share : </span>
          <button
            type="button"
            onClick={handleCopyShareLink}
            id="share-copy-link-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A241E] text-white text-xs font-semibold hover:bg-[#DB9558] transition-colors cursor-pointer"
          >
            <ShareIcon className="w-3.5 h-3.5" />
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
        className="w-full py-2.5 px-4 rounded-2xl border border-[#E5E7EB] hover:border-[#DB9558] bg-white hover:bg-[#FCF9EA] text-[#4B5563] hover:text-[#1A241E] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
      >
        <MoodboardIcon className="w-3.5 h-3.5 text-[#DB9558]" />
        <span>Coba Simulasi Tata Letak di Kanvas Moodboard Ruma</span>
      </Link>

      <InstallmentPreviewModal
        totalAmount={configuredTotal}
        isOpen={isInstallmentModalOpen}
        onClose={() => setIsInstallmentModalOpen(false)}
        contextLabel={`${product.name} (${selectedVariant.colorName})${
          quantity > 1 ? ` × ${quantity}` : ''
        }${
          product.assemblyAvailable && includeAssembly ? ' + Jasa Rakit' : ''
        }`}
      />
    </div>
  );
}
