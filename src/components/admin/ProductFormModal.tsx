'use client';

import { useRef, useState } from 'react';
import {
  AlertInfoIcon,
  CloseIcon,
  SpinnerIcon,
  UploadIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import type {
  AdminCategoryOption,
  AdminProductDTO,
  AdminVariantDTO,
} from '@/types/admin-products';

export type ProductModalState =
  | { mode: 'create_product' }
  | { mode: 'edit_product'; product: AdminProductDTO }
  | { mode: 'create_variant'; product: AdminProductDTO }
  | { mode: 'edit_variant'; product: AdminProductDTO; variant: AdminVariantDTO };

interface ProductFormModalProps {
  modalState: ProductModalState | null;
  categories: AdminCategoryOption[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

function slugifyName(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

export function ProductFormModal({
  modalState,
  categories,
  onClose,
  onSuccess,
}: ProductFormModalProps) {
  const isProductMode =
    modalState?.mode === 'create_product' || modalState?.mode === 'edit_product';
  const existingProduct =
    modalState && 'product' in modalState ? modalState.product : null;
  const existingVariant =
    modalState?.mode === 'edit_variant' ? modalState.variant : null;

  // Product fields
  const [categoryId, setCategoryId] = useState<string>(
    existingProduct?.category_id ?? categories[0]?.id ?? ''
  );
  const [name, setName] = useState<string>(existingProduct?.name ?? '');
  const [slug, setSlug] = useState<string>(existingProduct?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState<boolean>(
    Boolean(existingProduct)
  );
  const [tagline, setTagline] = useState<string>(existingProduct?.tagline ?? '');
  const [description, setDescription] = useState<string>(
    existingProduct?.description ?? ''
  );
  const [basePrice, setBasePrice] = useState<string>(
    String(existingProduct?.base_price ?? 899000)
  );
  const [originalPrice, setOriginalPrice] = useState<string>(
    existingProduct?.original_price ? String(existingProduct.original_price) : ''
  );
  const [roomType, setRoomType] = useState<string>(
    existingProduct?.room_type ?? categories[0]?.room_type ?? 'Living Room'
  );
  const [assemblyAvailable, setAssemblyAvailable] = useState<boolean>(
    existingProduct?.assembly_available ?? true
  );
  const [assemblyFee, setAssemblyFee] = useState<string>(
    String(existingProduct?.assembly_fee ?? 65000)
  );
  const [isSpaceSaver, setIsSpaceSaver] = useState<boolean>(
    existingProduct?.is_space_saver ?? true
  );
  const [isBestSeller, setIsBestSeller] = useState<boolean>(
    existingProduct?.is_best_seller ?? false
  );
  const [isActive, setIsActive] = useState<boolean>(
    existingProduct?.is_active ?? true
  );

  // Variant fields (for create_product initial_variant, create_variant, edit_variant)
  const [sku, setSku] = useState<string>(existingVariant?.sku ?? '');
  const [colorName, setColorName] = useState<string>(
    existingVariant?.color_name ?? 'Natural Oak'
  );
  const [colorHex, setColorHex] = useState<string>(
    existingVariant?.color_hex ?? '#C8A97E'
  );
  const [materialName, setMaterialName] = useState<string>(
    existingVariant?.material_name ?? 'Kayu Solid & HPL'
  );
  const [lengthCm, setLengthCm] = useState<string>(
    String(existingVariant?.length_cm ?? 90)
  );
  const [widthCm, setWidthCm] = useState<string>(
    String(existingVariant?.width_cm ?? 45)
  );
  const [heightCm, setHeightCm] = useState<string>(
    String(existingVariant?.height_cm ?? 75)
  );
  const [weightGram, setWeightGram] = useState<string>(
    String(existingVariant?.weight_gram ?? 8500)
  );
  const [variantPrice, setVariantPrice] = useState<string>(
    String(existingVariant?.price ?? existingProduct?.base_price ?? 899000)
  );
  const [stock, setStock] = useState<string>(
    String(existingVariant?.stock ?? 10)
  );
  const [imageUrl, setImageUrl] = useState<string>(
    existingVariant?.image_url ?? '/images/banner-wood-chair.webp'
  );

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!modalState) return null;

  const handleNameChange = (val: string) => {
    setName(val);
    if (modalState.mode === 'create_product' && !slugTouched) {
      setSlug(slugifyName(val));
    }
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMessage(null);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())) {
      setErrorMessage('Foto produk wajib berformat JPEG, PNG, atau WebP.');
      return;
    }
    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      setErrorMessage('Ukuran foto produk maksimal 5 MB.');
      return;
    }

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', slug || existingProduct?.slug || 'catalog');

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        body: formData,
      });
      const body = (await res.json().catch(() => ({}))) as {
        data?: { publicUrl: string };
        error?: string;
      };
      if (!res.ok || !body.data?.publicUrl) {
        setErrorMessage(body.error ?? 'Gagal mengunggah foto ke bucket product-media.');
        return;
      }
      setImageUrl(body.data.publicUrl);
    } catch {
      setErrorMessage('Gagal menghubungi server untuk unggah gambar.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isUploadingImage) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      let method: 'POST' | 'PATCH' = 'POST';
      let payload: Record<string, unknown>;

      if (modalState.mode === 'create_product') {
        method = 'POST';
        payload = {
          action: 'create_product',
          category_id: categoryId,
          name: name.trim(),
          slug: slug.trim().toLowerCase(),
          tagline: tagline.trim() || null,
          description: description.trim(),
          base_price: Number(basePrice),
          original_price: originalPrice.trim() ? Number(originalPrice) : null,
          room_type: roomType.trim() || null,
          assembly_available: assemblyAvailable,
          assembly_fee: assemblyAvailable ? Number(assemblyFee || '0') : 0,
          is_space_saver: isSpaceSaver,
          is_best_seller: isBestSeller,
          is_active: isActive,
          initial_variant: {
            sku: sku.trim().toUpperCase(),
            color_name: colorName.trim(),
            color_hex: colorHex.trim(),
            material_name: materialName.trim(),
            length_cm: Number(lengthCm),
            width_cm: Number(widthCm),
            height_cm: Number(heightCm),
            weight_gram: Number(weightGram),
            price: Number(variantPrice),
            stock: Number(stock),
            image_url: imageUrl.trim(),
          },
        };
      } else if (modalState.mode === 'edit_product') {
        method = 'PATCH';
        payload = {
          action: 'update_product',
          product_id: modalState.product.id,
          category_id: categoryId,
          name: name.trim(),
          slug: slug.trim().toLowerCase(),
          tagline: tagline.trim() || null,
          description: description.trim(),
          base_price: Number(basePrice),
          original_price: originalPrice.trim() ? Number(originalPrice) : null,
          room_type: roomType.trim() || null,
          assembly_available: assemblyAvailable,
          assembly_fee: assemblyAvailable ? Number(assemblyFee || '0') : 0,
          is_space_saver: isSpaceSaver,
          is_best_seller: isBestSeller,
          is_active: isActive,
        };
      } else if (modalState.mode === 'create_variant') {
        method = 'POST';
        payload = {
          action: 'create_variant',
          product_id: modalState.product.id,
          sku: sku.trim().toUpperCase(),
          color_name: colorName.trim(),
          color_hex: colorHex.trim(),
          material_name: materialName.trim(),
          length_cm: Number(lengthCm),
          width_cm: Number(widthCm),
          height_cm: Number(heightCm),
          weight_gram: Number(weightGram),
          price: Number(variantPrice),
          stock: Number(stock),
          image_url: imageUrl.trim(),
        };
      } else {
        method = 'PATCH';
        payload = {
          action: 'update_variant',
          variant_id: modalState.variant.id,
          sku: sku.trim().toUpperCase(),
          color_name: colorName.trim(),
          color_hex: colorHex.trim(),
          material_name: materialName.trim(),
          length_cm: Number(lengthCm),
          width_cm: Number(widthCm),
          height_cm: Number(heightCm),
          weight_gram: Number(weightGram),
          price: Number(variantPrice),
          stock: Number(stock),
          image_url: imageUrl.trim(),
        };
      }

      const res = await fetch('/api/admin/products', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMessage(body.error ?? 'Gagal menyimpan perubahan katalog.');
        return;
      }

      const msgMap: Record<ProductModalState['mode'], string> = {
        create_product: `Produk "${name.trim()}" berhasil ditambahkan ke katalog.`,
        edit_product: `Data produk "${name.trim()}" berhasil diperbarui.`,
        create_variant: `Varian SKU "${sku.trim().toUpperCase()}" berhasil ditambahkan.`,
        edit_variant: `Varian SKU "${sku.trim().toUpperCase()}" berhasil diperbarui.`,
      };

      onSuccess(msgMap[modalState.mode]);
      onClose();
    } catch {
      setErrorMessage('Gagal menghubungi server. Coba beberapa saat lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const titleByMode: Record<ProductModalState['mode'], string> = {
    create_product: 'Tambah Produk & Varian Baru',
    edit_product: `Edit Produk: ${existingProduct?.name ?? ''}`,
    create_variant: `Tambah Varian SKU: ${existingProduct?.name ?? ''}`,
    edit_variant: `Edit Varian ${existingVariant?.sku ?? ''}`,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={titleByMode[modalState.mode]}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-[#F3F4F6] max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#1A241E] text-white p-5 sm:px-7 flex items-center justify-between gap-4">
          <h3 className="font-bold text-base sm:text-lg truncate">
            {titleByMode[modalState.mode]}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal produk"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="p-5 sm:p-7 overflow-y-auto space-y-5 text-xs sm:text-sm"
        >
          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2"
            >
              <AlertInfoIcon className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {isProductMode && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Kategori
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs sm:text-sm"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} ({cat.room_type})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Tipe Ruangan
                  </label>
                  <input
                    type="text"
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                    placeholder="Living Room / Office / Bedroom"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Nama Produk *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Slug URL *
                  </label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-[#1A241E] text-xs">
                  Tagline Singkat
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-[#1A241E] text-xs">
                  Deskripsi Produk * (min. 10 karakter)
                </label>
                <textarea
                  required
                  rows={3}
                  minLength={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs sm:text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Harga Dasar (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Harga Coret (Opsional)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-1 col-span-2 sm:col-span-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Biaya Jasa Rakit (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={!assemblyAvailable}
                    value={assemblyFee}
                    onChange={(e) => setAssemblyFee(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs sm:text-sm disabled:bg-[#F3F4F6]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-[#4B5563]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-[#1A241E] w-4 h-4"
                  />
                  <span>Tampilkan di Katalog (Aktif)</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSpaceSaver}
                    onChange={(e) => setIsSpaceSaver(e.target.checked)}
                    className="accent-[#1A241E] w-4 h-4"
                  />
                  <span>Space Saver</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBestSeller}
                    onChange={(e) => setIsBestSeller(e.target.checked)}
                    className="accent-[#1A241E] w-4 h-4"
                  />
                  <span>Best Seller</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={assemblyAvailable}
                    onChange={(e) => setAssemblyAvailable(e.target.checked)}
                    className="accent-[#1A241E] w-4 h-4"
                  />
                  <span>Jasa Rakit Tersedia</span>
                </label>
              </div>
            </div>
          )}

          {modalState.mode !== 'edit_product' && (
            <div className="space-y-4 pt-2 border-t border-[#F3F4F6]">
              <h4 className="font-bold text-[#1A241E] text-xs uppercase tracking-wider">
                {modalState.mode === 'create_product'
                  ? 'Varian SKU Pertama'
                  : 'Detail Varian SKU'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Kode SKU *
                  </label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value.toUpperCase())}
                    placeholder="RK-NEW-OAK-01"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Warna *
                  </label>
                  <input
                    type="text"
                    required
                    value={colorName}
                    onChange={(e) => setColorName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Hex Warna *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9A-Fa-f]{6}$/.test(colorHex) ? colorHex : '#C8A97E'}
                      onChange={(e) => setColorHex(e.target.value.toUpperCase())}
                      className="w-10 h-10 rounded-lg border border-[#E5E7EB] cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      required
                      value={colorHex}
                      onChange={(e) => setColorHex(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Material *
                  </label>
                  <input
                    type="text"
                    required
                    value={materialName}
                    onChange={(e) => setMaterialName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Harga SKU (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={variantPrice}
                    onChange={(e) => setVariantPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Stok *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Panjang (cm)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={500}
                    value={lengthCm}
                    onChange={(e) => setLengthCm(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Lebar (cm)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={500}
                    value={widthCm}
                    onChange={(e) => setWidthCm(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Tinggi (cm)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={500}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-bold text-[#1A241E] text-xs">
                    Berat (gram)
                  </label>
                  <input
                    type="number"
                    required
                    min={50}
                    max={500000}
                    value={weightGram}
                    onChange={(e) => setWeightGram(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-xs"
                  />
                </div>
              </div>

              {/* Photo Upload to `product-media` */}
              <div className="space-y-2">
                <label className="block font-bold text-[#1A241E] text-xs">
                  Foto Varian (Bucket <code>product-media</code> / Path Lokal) *
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-16 h-16 rounded-xl border border-[#E5E7EB] bg-[#F3F4F6] overflow-hidden relative shrink-0">
                    {imageUrl && (
                      <ImageWithSkeleton
                        src={imageUrl}
                        alt="Pratinjau foto varian"
                        objectFit="cover"
                        sizes="64px"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-[200px] space-y-2">
                    <input
                      type="text"
                      required
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] font-mono text-[11px]"
                    />
                    <button
                      type="button"
                      disabled={isUploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-[#FCFBF8] hover:bg-white text-xs font-semibold text-[#1A241E] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isUploadingImage ? (
                        <SpinnerIcon className="w-3.5 h-3.5 animate-spin text-[#DB9558]" />
                      ) : (
                        <UploadIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                      )}
                      <span>
                        {isUploadingImage
                          ? 'Mengunggah ke product-media...'
                          : 'Unggah Foto Baru (JPEG/PNG/WebP ≤ 5 MB)'}
                      </span>
                    </button>
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleUploadImage(e)}
                  className="hidden"
                />
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[#F3F4F6] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#4B5563] font-semibold text-xs cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploadingImage}
              className="px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting && <SpinnerIcon className="w-4 h-4 animate-spin" />}
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
