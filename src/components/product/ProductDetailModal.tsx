'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Camera,
  Check,
  Heart,
  Ruler,
  Scale,
  ShoppingBag,
  Star,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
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
        <div className="px-4 py-3 border-b border-[#EAEAEA] flex items-center justify-between bg-white/95 sticky top-0 z-20">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#F4F4F5] text-[#71717A] shrink-0">
              {product.categoryName}
            </span>
            <h2 className="text-sm font-bold text-[#222222] truncate">
              {product.name}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleCompare(product)}
              className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                compared
                  ? 'bg-[#222222] text-white border-[#222222]'
                  : 'text-[#71717A] border-[#EAEAEA] hover:bg-[#F4F4F5]'
              }`}
              title="Bandingkan Spesifikasi"
            >
              <Scale className="w-4 h-4" />
              <span className="hidden sm:inline">Bandingkan</span>
            </button>

            <button
              type="button"
              onClick={() => void toggleWishlist(product)}
              className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                wishlisted
                  ? 'bg-[#C27A62] text-white border-[#C27A62]'
                  : 'text-[#71717A] border-[#EAEAEA] hover:bg-[#F4F4F5]'
              }`}
              title={wishlisted ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
              aria-label="Wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Quick View"
              className="p-1.5 rounded-lg text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#222222] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 pb-28 sm:pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Visual Gallery & Variant Selector */}
            <div className="space-y-4">
              <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-[#F4F4F5] border border-[#EAEAEA]">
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
                  className="absolute bottom-3 right-3 px-3 py-2 rounded-xl bg-white/95 text-[#222222] hover:bg-white text-xs font-bold shadow-md flex items-center gap-2 transition-transform active:scale-95 border border-[#E4E4E7] cursor-pointer z-10"
                >
                  <Camera className="w-4 h-4 text-[#7A907C]" />
                  <span>Lihat AR</span>
                </button>

                <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-xs text-white px-2.5 py-1 rounded-lg text-[11px] font-mono flex items-center gap-1.5 z-10">
                  <Ruler className="w-3.5 h-3.5 text-[#C27A62]" />
                  <span>
                    {formatDimensions({
                      length: selectedVariant.lengthCm,
                      width: selectedVariant.widthCm,
                      height: selectedVariant.heightCm,
                    })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 p-1 bg-[#F4F4F5] rounded-xl text-xs font-medium text-[#52525B]">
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
                        ? 'bg-white text-[#222222] font-bold shadow-xs'
                        : 'hover:text-[#222222]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {/* Variants */}
              <div className="bg-[#FAFAFA] p-3.5 rounded-xl border border-[#EAEAEA] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#71717A] font-medium">
                    Finishing &amp; Warna:
                  </span>
                  <span className="font-bold text-[#222222]">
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
                            ? 'border-[#7A907C] bg-white ring-1 ring-[#7A907C] shadow-xs'
                            : 'border-[#EAEAEA] bg-[#F8F9FA] hover:bg-white'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full shrink-0 border border-black/15"
                          style={{ backgroundColor: v.colorHex }}
                        />
                        <div className="truncate">
                          <div className="text-xs font-semibold text-[#222222] truncate">
                            {v.colorName}
                          </div>
                          <div className="text-[10px] text-[#71717A]">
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
                    <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="font-bold text-[#222222]">
                      {product.rating !== null && product.reviewCount > 0
                        ? product.rating.toFixed(1)
                        : 'Baru'}
                    </span>
                    <span className="text-[#71717A]">
                      ({product.reviewCount} ulasan)
                    </span>
                  </div>
                  <span className="text-[#D4D4D8]">•</span>
                  <span className="text-[#1E3A2B] font-semibold">
                    {selectedVariant.stock > 0
                      ? `Tersedia (${selectedVariant.stock})`
                      : 'Habis'}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#222222] leading-snug">
                  {product.name}
                </h3>
                <p className="text-xs text-[#71717A] mt-1 leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="bg-[#F8F9FA] p-4 rounded-xl space-y-2 border border-[#F0F0F0]">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-2xl font-extrabold text-[#222222]">
                    {formatRupiah(currentPrice)}
                  </span>
                  {product.originalPrice &&
                    product.originalPrice > currentPrice && (
                      <span className="text-sm text-[#A1A1AA] line-through">
                        {formatRupiah(product.originalPrice)}
                      </span>
                    )}
                </div>

                <div className="pt-2 border-t border-[#EAEAEA] flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#52525B]">Cicilan 0%:</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#7A907C]/15 text-[#1E3A2B] font-bold text-[11px]">
                    {formatRupiah(
                      calculateMonthlyInstallment(currentPrice, 6)
                    )}
                    /bln (6x)
                  </span>
                </div>
              </div>

              {/* Cargo Estimate */}
              <div className="bg-[#F8F9FA] p-3.5 rounded-xl border border-[#EAEAEA] text-xs space-y-1.5">
                <div className="flex items-center justify-between font-bold text-[#222222]">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-[#C27A62]" />
                    <span>Estimasi Kargo Volumetrik</span>
                  </span>
                  <span>Berat tagih: {billedWeightKg} kg</span>
                </div>
                <p className="text-[#52525B] text-[11px] leading-relaxed">
                  Aktual {actualWeightKg} kg vs Volumetrik {volumetricWeightKg}{' '}
                  kg (P×L×T/4000). Dihitung akurat per kota tujuan di halaman
                  Checkout.
                </p>
              </div>

              {/* Assembly Option */}
              {product.assemblyAvailable && (
                <div className="p-3.5 rounded-xl border border-[#7A907C]/30 bg-[#7A907C]/5">
                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeAssembly}
                      onChange={(e) => setIncludeAssembly(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded text-[#7A907C] accent-[#7A907C] cursor-pointer"
                    />
                    <div className="flex-1 text-xs">
                      <div className="flex items-center justify-between font-bold text-[#222222]">
                        <span className="flex items-center gap-1.5">
                          <Wrench className="w-3.5 h-3.5 text-[#7A907C]" />
                          <span>Tambah Jasa Rakit di Tempat</span>
                        </span>
                        <span className="text-[#1E3A2B]">
                          +{formatRupiah(product.assemblyFee)}
                        </span>
                      </div>
                      <p className="text-[#52525B] text-[11px] mt-0.5">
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
                      className="flex items-start gap-1.5 text-xs text-[#52525B]"
                    >
                      <Check className="w-3.5 h-3.5 text-[#7A907C] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Mini Tabs */}
          <div className="pt-4 border-t border-[#EAEAEA]">
            <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-2 text-xs font-semibold">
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
                      ? 'bg-[#222222] text-white'
                      : 'text-[#71717A] hover:text-[#222222]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'specs' && (
              <div className="py-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#FAFAFA] p-3.5 rounded-xl space-y-1.5">
                  <div className="font-bold text-[#71717A] uppercase text-[11px]">
                    Material
                  </div>
                  <p className="text-[#222222] font-medium">
                    {selectedVariant.materialName}
                    {product.materials.length > 0
                      ? ` • ${product.materials.join(', ')}`
                      : ''}
                  </p>
                </div>
                <div className="bg-[#FAFAFA] p-3.5 rounded-xl space-y-1.5">
                  <div className="font-bold text-[#71717A] uppercase text-[11px]">
                    Kapasitas &amp; Perakitan
                  </div>
                  <p className="text-[#222222] font-medium">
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
                      className="p-3 rounded-xl bg-[#FAFAFA] border border-[#EAEAEA] flex items-start gap-2.5 text-xs"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#7A907C] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {s.step}
                      </span>
                      <div>
                        <div className="font-bold text-[#222222]">{s.title}</div>
                        <p className="text-[11px] text-[#71717A] mt-0.5">
                          {s.instruction}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#71717A] col-span-2">
                    Produk siap pakai atau dilengkapi buku panduan di dalam
                    kemasan.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#52525B]">
                <span>
                  {product.reviewCount > 0
                    ? `Produk ini memiliki ${product.reviewCount} ulasan terverifikasi dengan skor ${product.rating?.toFixed(1) ?? '—'}/5.`
                    : 'Belum ada ulasan terverifikasi untuk produk ini.'}
                </span>
                <Link
                  href={detailHref}
                  onClick={onClose}
                  className="font-bold text-[#1E3A2B] hover:underline"
                >
                  Baca Ulasan Lengkap &rarr;
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Bottom Bar */}
        <div className="fixed sm:static bottom-0 left-0 right-0 z-30 bg-white border-t border-[#EAEAEA] p-3 sm:p-4 shadow-lg flex items-center justify-between gap-2.5">
          <div className="flex flex-col min-w-0">
            <div className="text-[10px] sm:text-[11px] text-[#71717A] truncate">
              Varian:{' '}
              <strong className="text-[#222222]">
                {selectedVariant.colorName}
              </strong>
              {includeAssembly && ' + Rakit'}
            </div>
            <div className="text-base sm:text-lg font-bold text-[#222222] whitespace-nowrap">
              {formatRupiah(
                currentPrice + (includeAssembly ? product.assemblyFee : 0)
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={detailHref}
              onClick={onClose}
              className="px-3 sm:px-4 py-2.5 rounded-xl border border-[#222222] text-[#222222] hover:bg-[#F4F4F5] font-semibold text-xs flex items-center gap-1 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 rotate-180 hidden sm:inline" />
              <span>Halaman Detail</span>
            </Link>

            <button
              type="button"
              disabled={isOutOfStock || isMutating}
              onClick={() => void handleAddToCart()}
              className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#1E3A2B] hover:bg-[#152a1f] text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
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
