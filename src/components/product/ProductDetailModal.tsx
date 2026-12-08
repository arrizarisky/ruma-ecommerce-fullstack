'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftIcon,
  CameraARIcon,
  CartBagIcon,
  CheckIcon,
  CloseIcon,
  HeartIcon,
  RulerDimensionIcon,
  ScaleCompareIcon,
  StarRatingIcon,
  TruckDeliveryIcon,
  WrenchAssemblyIcon,
} from '@/components/ui/RumaIcons';
import { useWishlist } from '@/components/account/WishlistContext';
import { useCompare } from '@/components/catalog/CompareContext';
import { useCart } from '@/components/checkout/CartContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import {
  calculateMonthlyInstallment,
  calculateVolumetricWeight,
  formatDimensions,
  formatRupiah,
} from '@/lib/formatters';
import type { CatalogProduct, CatalogVariant } from '@/types/catalog';

interface ProductDetailModalProps {
  product: CatalogProduct | null;
  initialVariant?: CatalogVariant;
  isOpen: boolean;
  onClose: () => void;
  onOpenAR: (product: CatalogProduct, variant: CatalogVariant) => void;
}

export function ProductDetailModal({
  product,
  initialVariant,
  isOpen,
  onClose,
  onOpenAR,
}: ProductDetailModalProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isCompared, toggleCompare } = useCompare();
  const { addItem, mutatingVariantIds } = useCart();

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVariant?.id ?? product?.defaultVariant.id ?? ''
  );
  const [activePhotoType, setActivePhotoType] = useState<
    'studio' | 'lifestyle' | 'detail'
  >('studio');
  const [includeAssembly, setIncludeAssembly] = useState(false);
  const [activeTab, setActiveTab] = useState<'specs' | 'assembly' | 'reviews'>(
    'specs'
  );

  // Sync state when modal opens for a different product/variant
  const [prevKey, setPrevKey] = useState(
    `${product?.id ?? ''}:${initialVariant?.id ?? ''}:${isOpen}`
  );
  const currentKey = `${product?.id ?? ''}:${initialVariant?.id ?? ''}:${isOpen}`;
  if (prevKey !== currentKey) {
    setPrevKey(currentKey);
    if (isOpen && product) {
      setSelectedVariantId(
        initialVariant?.id ?? product.defaultVariant.id
      );
      setActivePhotoType('studio');
      setIncludeAssembly(false);
      setActiveTab('specs');
    }
  }

  const selectedVariant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find((v) => v.id === selectedVariantId) ??
      product.defaultVariant
    );
  }, [product, selectedVariantId]);

  if (!isOpen || !product || !selectedVariant) return null;

  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const currentPrice = selectedVariant.price;
  const actualWeightKg =
    Math.round((selectedVariant.weightGram / 1000) * 10) / 10;
  const volumetricWeightKg = calculateVolumetricWeight(
    selectedVariant.lengthCm,
    selectedVariant.widthCm,
    selectedVariant.heightCm
  );
  const billedWeightKg = Math.ceil(
    Math.max(
      selectedVariant.weightGram / 1000,
      (selectedVariant.lengthCm *
        selectedVariant.widthCm *
        selectedVariant.heightCm) /
        4000
    )
  );

  const activeImage =
    activePhotoType === 'studio'
      ? selectedVariant.imageUrl
      : product.gallery.find((img) => img.type === activePhotoType)?.url ??
        selectedVariant.imageUrl;

  const detailHref = `/products/${product.slug}?variant=${encodeURIComponent(
    selectedVariant.sku
  )}`;

  const isOutOfStock = selectedVariant.stock <= 0;
  const isMutating = mutatingVariantIds.includes(selectedVariant.id);

  const handleAddToCart = async () => {
    if (isOutOfStock || isMutating) return;
    const result = await addItem({
      variantId: selectedVariant.id,
      quantity: 1,
      includeAssembly: product.assemblyAvailable ? includeAssembly : false,
      productName: product.name,
    });
    if (result.ok) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex justify-center items-start sm:items-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Quick View ${product.name}`}
    >
      <div
        className="bg-white w-full max-w-4xl sm:rounded-2xl shadow-2xl overflow-hidden min-h-screen sm:min-h-0 sm:max-h-[90vh] flex flex-col relative animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Sticky Header */}
        <div className="px-4 py-3 border-b border-[#F3F4F6] flex items-center justify-between bg-[#FCFBF8]/95 sticky top-0 z-20">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#FFFBEB] text-[#DB9558] shrink-0">
              {product.categoryName}
            </span>
            <h2 className="text-sm font-bold text-[#1A241E] truncate">
              {product.name}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleCompare(product)}
              className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                compared
                  ? 'bg-[#1A241E] text-white border-[#1A241E]'
                  : 'text-[#4B5563] border-[#E5E7EB] hover:bg-[#F3F4F6]'
              }`}
              title="Bandingkan Spesifikasi"
            >
              <ScaleCompareIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Bandingkan</span>
            </button>

            <button
              type="button"
              onClick={() => void toggleWishlist(product)}
              className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                wishlisted
                  ? 'bg-[#DB9558] text-white border-[#DB9558]'
                  : 'text-[#4B5563] border-[#E5E7EB] hover:bg-[#F3F4F6]'
              }`}
              title={wishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
              aria-label="Wishlist"
            >
              <HeartIcon filled={wishlisted} className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Quick View"
              className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#1A241E] transition-colors cursor-pointer"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 pb-28 sm:pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Visual Gallery & Variant Selector */}
            <div className="space-y-4">
              <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-[#F3F4F6] border border-[#F3F4F6]">
                <ImageWithSkeleton
                  src={activeImage}
                  alt={`${product.name} - ${selectedVariant.colorName}`}
                  objectFit="cover"
                  sizes="(max-width: 768px) 100vw, 420px"
                  containerClassName="rounded-2xl"
                />

                <button
                  type="button"
                  onClick={() => onOpenAR(product, selectedVariant)}
                  className="absolute bottom-3 right-3 px-3 py-2 rounded-xl bg-white/95 text-[#1A241E] hover:bg-white text-xs font-bold shadow-md flex items-center gap-2 transition-transform active:scale-95 border border-[#E5E7EB] cursor-pointer z-10"
                >
                  <CameraARIcon className="w-4 h-4 text-[#DB9558]" />
                  <span>Lihat AR</span>
                </button>

                <div className="absolute top-3 left-3 bg-[#1A241E]/90 backdrop-blur-xs text-white px-2.5 py-1 rounded-lg text-[11px] font-mono flex items-center gap-1.5 z-10">
                  <RulerDimensionIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                  <span>
                    {formatDimensions({
                      length: selectedVariant.lengthCm,
                      width: selectedVariant.widthCm,
                      height: selectedVariant.heightCm,
                    })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 p-1 bg-[#FCFBF8] border border-[#F3F4F6] rounded-xl text-xs font-medium text-[#6B7280]">
                {(
                  [
                    { id: 'studio', label: 'Studio Bersih' },
                    { id: 'lifestyle', label: 'Ruang Nyata' },
                    { id: 'detail', label: 'Material' },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setActivePhotoType(mode.id)}
                    className={`flex-1 py-1.5 px-2 rounded-lg transition-all text-center whitespace-nowrap text-[11px] sm:text-xs cursor-pointer ${
                      activePhotoType === mode.id
                        ? 'bg-white text-[#1A241E] font-bold shadow-xs'
                        : 'hover:text-[#1A241E]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {/* Variants */}
              <div className="bg-[#FCFBF8] p-3.5 rounded-xl border border-[#F3F4F6] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#6B7280] font-medium">
                    Finishing &amp; Warna:
                  </span>
                  <span className="font-bold text-[#1A241E]">
                    {selectedVariant.colorName} • {selectedVariant.sku}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {product.variants.map((v) => {
                    const isSelected = selectedVariant.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(v.id);
                          setActivePhotoType('studio');
                        }}
                        className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#DB9558] bg-[#FCF9EA] ring-1 ring-[#DB9558] shadow-xs'
                            : 'border-[#E5E7EB] bg-white hover:bg-[#FCFBF8]'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full shrink-0 border border-black/15"
                          style={{ backgroundColor: v.colorHex }}
                        />
                        <div className="truncate">
                          <div className="text-xs font-semibold text-[#1A241E] truncate">
                            {v.colorName}
                          </div>
                          <div className="text-[10px] text-[#6B7280]">
                            Stok: {v.stock}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Pricing, Specs, Cargo & Assembly */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-1 text-xs">
                  <div className="flex items-center gap-1">
                    <StarRatingIcon filled className="w-4 h-4 text-[#F59E0B]" />
                    <span className="font-bold text-[#1A241E]">
                      {product.rating !== null && product.reviewCount > 0
                        ? product.rating.toFixed(1)
                        : 'Baru'}
                    </span>
                    <span className="text-[#6B7280]">
                      ({product.reviewCount} ulasan)
                    </span>
                  </div>
                  <span className="text-[#D1D5DB]">•</span>
                  <span className="text-[#97A87A] font-semibold">
                    {selectedVariant.stock > 0
                      ? `Tersedia (${selectedVariant.stock})`
                      : 'Habis'}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#1A241E] leading-snug">
                  {product.name}
                </h3>
                <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="bg-[#FCFBF8] p-4 rounded-xl space-y-2 border border-[#F3F4F6]">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-extrabold text-[#1A241E]">
                    {formatRupiah(currentPrice)}
                  </span>
                  {product.originalPrice &&
                    product.originalPrice > currentPrice && (
                      <span className="text-sm text-[#9CA3AF] line-through">
                        {formatRupiah(product.originalPrice)}
                      </span>
                    )}
                </div>

                <div className="pt-2 border-t border-[#F3F4F6] flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#4B5563]">Cicilan 0%:</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#047857] font-bold text-[11px]">
                    {formatRupiah(
                      calculateMonthlyInstallment(currentPrice, 6)
                    )}
                    /bln (6x)
                  </span>
                </div>
              </div>

              {/* Cargo Estimate */}
              <div className="bg-[#FCFBF8] p-3.5 rounded-xl border border-[#F3F4F6] text-xs space-y-1.5">
                <div className="flex items-center justify-between font-bold text-[#1A241E]">
                  <span className="flex items-center gap-1.5">
                    <TruckDeliveryIcon className="w-4 h-4 text-[#DB9558]" />
                    <span>Estimasi Kargo Volumetrik</span>
                  </span>
                  <span>Berat tagih: {billedWeightKg} kg</span>
                </div>
                <p className="text-[#4B5563] text-[11px] leading-relaxed">
                  Aktual {actualWeightKg} kg vs Volumetrik {volumetricWeightKg}{' '}
                  kg (P×L×T/4000). Dihitung akurat per kota tujuan di halaman
                  Checkout.
                </p>
              </div>

              {/* Assembly Option */}
              {product.assemblyAvailable && (
                <div className="p-3.5 rounded-xl border border-[#D1FAE5] bg-[#ECFDF5]/60">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeAssembly}
                      onChange={(e) => setIncludeAssembly(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded text-[#1A241E] accent-[#1A241E] cursor-pointer"
                    />
                    <div className="flex-1 text-xs">
                      <div className="flex items-center justify-between font-bold text-[#1A241E]">
                        <span className="flex items-center gap-1.5">
                          <WrenchAssemblyIcon className="w-3.5 h-3.5 text-[#97A87A]" />
                          <span>Tambah Jasa Rakit di Tempat</span>
                        </span>
                        <span className="text-[#1A241E]">
                          +{formatRupiah(product.assemblyFee)}
                        </span>
                      </div>
                      <p className="text-[#4B5563] text-[11px] mt-0.5">
                        Teknisi RUMA merakit langsung di kamar Anda.
                      </p>
                    </div>
                  </label>
                </div>
              )}

              {/* Quick Features */}
              {product.features.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {product.features.slice(0, 4).map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-1.5 text-xs text-[#4B5563]"
                    >
                      <CheckIcon className="w-3.5 h-3.5 text-[#97A87A] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Mini Tabs */}
          <div className="pt-4 border-t border-[#F3F4F6]">
            <div className="flex items-center gap-2 border-b border-[#F3F4F6] pb-2 text-xs font-semibold">
              {(
                [
                  { id: 'specs', label: 'Spesifikasi & Material' },
                  { id: 'assembly', label: 'Panduan Rakit' },
                  {
                    id: 'reviews',
                    label: `Info Ulasan (${product.reviewCount})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#1A241E] text-white'
                      : 'text-[#6B7280] hover:text-[#1A241E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'specs' && (
              <div className="py-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#FCFBF8] border border-[#F3F4F6] p-3.5 rounded-xl space-y-1.5">
                  <div className="font-bold text-[#6B7280] uppercase text-[11px]">
                    Material
                  </div>
                  <p className="text-[#1A241E] font-medium">
                    {selectedVariant.materialName}
                    {product.materials.length > 0
                      ? ` • ${product.materials.join(', ')}`
                      : ''}
                  </p>
                </div>
                <div className="bg-[#FCFBF8] border border-[#F3F4F6] p-3.5 rounded-xl space-y-1.5">
                  <div className="font-bold text-[#6B7280] uppercase text-[11px]">
                    Kapasitas &amp; Perakitan
                  </div>
                  <p className="text-[#1A241E] font-medium">
                    Beban maks{' '}
                    {product.weightCapacityKg
                      ? `${product.weightCapacityKg} kg`
                      : '—'}{' '}
                    • {product.assemblyDifficulty ?? 'Mudah'}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'assembly' && (
              <div className="py-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.assemblySteps.length > 0 ? (
                  product.assemblySteps.map((s) => (
                    <div
                      key={s.step}
                      className="p-3 rounded-xl bg-[#FCFBF8] border border-[#F3F4F6] flex items-start gap-2.5 text-xs"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#DB9558] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {s.step}
                      </span>
                      <div>
                        <div className="font-bold text-[#1A241E]">{s.title}</div>
                        <p className="text-[11px] text-[#6B7280] mt-0.5">
                          {s.instruction}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#6B7280] col-span-2">
                    Produk siap pakai atau dilengkapi buku panduan di dalam
                    kemasan.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4B5563]">
                <span>
                  {product.reviewCount > 0
                    ? `Produk ini memiliki ${product.reviewCount} ulasan terverifikasi dengan skor ${product.rating?.toFixed(1) ?? '—'}/5.`
                    : 'Belum ada ulasan terverifikasi untuk produk ini.'}
                </span>
                <Link
                  href={detailHref}
                  onClick={onClose}
                  className="font-bold text-[#DB9558] hover:underline"
                >
                  Baca Ulasan Lengkap &rarr;
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Bottom Bar */}
        <div className="fixed sm:static bottom-0 left-0 right-0 z-30 bg-white border-t border-[#F3F4F6] p-3 sm:p-4 shadow-lg flex items-center justify-between gap-2.5">
          <div className="flex flex-col min-w-0">
            <div className="text-[10px] sm:text-[11px] text-[#6B7280] truncate">
              Varian:{' '}
              <strong className="text-[#1A241E]">
                {selectedVariant.colorName}
              </strong>
              {includeAssembly && ' + Rakit'}
            </div>
            <div className="text-base sm:text-lg font-bold text-[#1A241E] whitespace-nowrap">
              {formatRupiah(
                currentPrice + (includeAssembly ? product.assemblyFee : 0)
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={detailHref}
              onClick={onClose}
              className="px-3 sm:px-4 py-2.5 rounded-xl border border-[#E5E7EB] text-[#1A241E] hover:bg-[#FCFBF8] font-semibold text-xs flex items-center gap-1 whitespace-nowrap"
            >
              <ArrowLeftIcon className="w-3.5 h-3.5 rotate-180 hidden sm:inline" />
              <span>Halaman Detail</span>
            </Link>

            <button
              type="button"
              disabled={isOutOfStock || isMutating}
              onClick={() => void handleAddToCart()}
              className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <CartBagIcon className="w-3.5 h-3.5 text-[#DB9558]" />
              <span>
                {isOutOfStock
                  ? 'Stok Habis'
                  : isMutating
                    ? 'Menyimpan...'
                    : '+ Keranjang'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
