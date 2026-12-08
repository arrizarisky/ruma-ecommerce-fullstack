'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertInfoIcon,
  CheckIcon,
  EditPenIcon,
  ExternalLinkIcon,
  PackageBoxIcon,
  PlusIcon,
  SearchIcon,
  SparkleBadgeIcon,
  SpinnerIcon,
  StarRatingIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatRupiah } from '@/lib/formatters';
import type {
  AdminCategoryOption,
  AdminProductDTO,
  AdminVariantDTO,
} from '@/types/admin-products';
import { ProductFormModal, type ProductModalState } from './ProductFormModal';

interface ProductManagerViewProps {
  initialProducts: AdminProductDTO[];
  categories: AdminCategoryOption[];
}

type StatusFilter = 'all' | 'active' | 'inactive' | 'low_stock';

export function ProductManagerView({
  initialProducts,
  categories,
}: ProductManagerViewProps) {
  const router = useRouter();
  const products = initialProducts;

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [modalState, setModalState] = useState<ProductModalState | null>(null);

  const [variantDrafts, setVariantDrafts] = useState<
    Record<string, { price: string; stock: string }>
  >({});
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  const showToast = (
    message: string,
    variant: 'success' | 'error' = 'success'
  ) => {
    setToast({ message, variant });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  };

  const handleSuccessAndRefresh = (message: string) => {
    showToast(message, 'success');
    router.refresh();
  };

  const handleToggleProductFlag = async (
    product: AdminProductDTO,
    field: 'is_active' | 'is_space_saver' | 'is_best_seller'
  ) => {
    const busyKey = `prod-${product.id}-${field}`;
    if (savingIds[busyKey]) return;

    setSavingIds((prev) => ({ ...prev, [busyKey]: true }));
    try {
      const res = await fetch('/api/admin/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_product',
          product_id: product.id,
          [field]: !product[field],
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(body.error ?? 'Gagal memperbarui status produk.', 'error');
        return;
      }
      handleSuccessAndRefresh(
        `Status produk "${product.name}" berhasil diperbarui.`
      );
    } catch {
      showToast('Gagal menghubungi server.', 'error');
    } finally {
      setSavingIds((prev) => ({ ...prev, [busyKey]: false }));
    }
  };

  const getDraft = (variant: AdminVariantDTO) =>
    variantDrafts[variant.id] ?? {
      price: String(variant.price),
      stock: String(variant.stock),
    };

  const handleSaveQuickVariant = async (variant: AdminVariantDTO) => {
    const draft = getDraft(variant);
    const nextPrice = Number(draft.price);
    const nextStock = Number(draft.stock);

    if (
      !Number.isInteger(nextPrice) ||
      nextPrice < 1000 ||
      !Number.isInteger(nextStock) ||
      nextStock < 0
    ) {
      showToast('Harga minimal Rp 1.000 dan stok minimal 0.', 'error');
      return;
    }

    const busyKey = `var-${variant.id}`;
    setSavingIds((prev) => ({ ...prev, [busyKey]: true }));
    try {
      const res = await fetch('/api/admin/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_variant',
          variant_id: variant.id,
          price: nextPrice,
          stock: nextStock,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(body.error ?? 'Gagal memperbarui harga & stok SKU.', 'error');
        return;
      }
      setVariantDrafts((prev) => {
        const next = { ...prev };
        delete next[variant.id];
        return next;
      });
      handleSuccessAndRefresh(
        `SKU ${variant.sku} diperbarui (${formatRupiah(nextPrice)} • Stok ${nextStock}).`
      );
    } catch {
      showToast('Gagal menghubungi server.', 'error');
    } finally {
      setSavingIds((prev) => ({ ...prev, [busyKey]: false }));
    }
  };

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.is_active).length;
  const allVariants = products.flatMap((p) => p.variants);
  const lowStockCount = allVariants.filter((v) => v.stock <= 3).length;

  const filteredProducts = products.filter((product) => {
    if (categoryFilter !== 'all' && product.category_id !== categoryFilter) {
      return false;
    }
    if (statusFilter === 'active' && !product.is_active) return false;
    if (statusFilter === 'inactive' && product.is_active) return false;
    if (
      statusFilter === 'low_stock' &&
      !product.variants.some((v) => v.stock <= 3)
    ) {
      return false;
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hit =
        product.name.toLowerCase().includes(q) ||
        product.slug.toLowerCase().includes(q) ||
        product.variants.some(
          (v) =>
            v.sku.toLowerCase().includes(q) ||
            v.color_name.toLowerCase().includes(q)
        );
      if (!hit) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
            Manajemen Katalog Produk &amp; SKU
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
            Kelola produk furnitur, edit cepat harga &amp; stok varian SKU,
            toggle visibilitas katalog, dan unggah foto ke{' '}
            <code>product-media</code>.
          </p>
        </div>

        <button
          type="button"
          id="admin-create-product-btn"
          onClick={() => setModalState({ mode: 'create_product' })}
          className="px-5 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer shadow-2xs"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Tambah Produk Baru</span>
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center gap-2.5 animate-in fade-in duration-200 ${
            toast.variant === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-[#ECFDF5] border-[#D1FAE5] text-[#047857]'
          }`}
        >
          {toast.variant === 'error' ? (
            <AlertInfoIcon className="w-4 h-4 text-rose-600 shrink-0" />
          ) : (
            <CheckIcon className="w-4 h-4 text-[#047857] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Total Produk</p>
          <p className="text-2xl font-extrabold text-[#1A241E] mt-1">
            {totalProducts}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Produk Aktif</p>
          <p className="text-2xl font-extrabold text-[#047857] mt-1">
            {activeProducts}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Total Varian SKU</p>
          <p className="text-2xl font-extrabold text-[#1A241E] mt-1">
            {allVariants.length}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">
            SKU Stok Menipis (≤ 3)
          </p>
          <p className="text-2xl font-extrabold text-[#DB9558] mt-1">
            {lowStockCount}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all', label: `Semua (${totalProducts})` },
            { key: 'active', label: 'Aktif' },
            { key: 'inactive', label: 'Nonaktif' },
            { key: 'low_stock', label: 'Stok Menipis' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key as StatusFilter)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-[#1A241E] text-white'
                  : 'bg-[#FCFBF8] text-[#4B5563] hover:bg-[#F3F4F6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <select
            aria-label="Filter kategori produk"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#1A241E]"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-64">
            <SearchIcon className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari produk atau SKU..."
              className="w-full pl-9 pr-3.5 py-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#1A241E]"
            />
          </div>
        </div>
      </div>

      {/* Products List */}
      {filteredProducts.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-3xl border border-dashed border-[#E5E7EB] bg-white space-y-2">
          <PackageBoxIcon className="w-10 h-10 text-[#D1D5DB] mx-auto" />
          <p className="text-sm font-bold text-[#1A241E]">
            Tidak ada produk yang cocok
          </p>
          <p className="text-xs text-[#6B7280]">
            Coba ubah filter kategori, status, atau kata kunci pencarian.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredProducts.map((product) => {
            const thumb =
              product.variants[0]?.image_url ??
              product.gallery[0]?.url ??
              '/images/banner-wood-chair.webp';

            return (
              <section
                key={product.id}
                className="rounded-3xl bg-white border border-[#F3F4F6] shadow-xs overflow-hidden"
              >
                {/* Product Header */}
                <div className="p-5 sm:px-7 bg-[#FCFBF8] border-b border-[#F3F4F6] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-16 h-16 rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] overflow-hidden relative shrink-0">
                      <ImageWithSkeleton
                        src={thumb}
                        alt={product.name}
                        objectFit="cover"
                        sizes="64px"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base sm:text-lg font-extrabold text-[#1A241E] truncate">
                          {product.name}
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-[#E5E7EB] text-[#4B5563]">
                          {product.category_name}
                        </span>
                        <span className="text-xs text-[#6B7280] font-medium">
                          {product.review_count} ulasan
                        </span>
                      </div>
                      <p className="text-xs text-[#6B7280] font-mono truncate">
                        /{product.slug} • Harga dasar:{' '}
                        {formatRupiah(product.base_price)}
                      </p>
                    </div>
                  </div>

                  {/* Quick Toggles & Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={Boolean(
                        savingIds[`prod-${product.id}-is_active`]
                      )}
                      onClick={() =>
                        void handleToggleProductFlag(product, 'is_active')
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                        product.is_active
                          ? 'bg-[#ECFDF5] border-[#D1FAE5] text-[#047857]'
                          : 'bg-[#F3F4F6] border-[#E5E7EB] text-[#6B7280]'
                      }`}
                    >
                      {product.is_active ? 'Aktif' : 'Nonaktif'}
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(
                        savingIds[`prod-${product.id}-is_space_saver`]
                      )}
                      onClick={() =>
                        void handleToggleProductFlag(product, 'is_space_saver')
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        product.is_space_saver
                          ? 'bg-[#ECFDF5] border-[#D1FAE5] text-[#047857]'
                          : 'bg-white border-[#E5E7EB] text-[#6B7280]'
                      }`}
                    >
                      <SparkleBadgeIcon className="w-3 h-3" />
                      <span>Space Saver</span>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(
                        savingIds[`prod-${product.id}-is_best_seller`]
                      )}
                      onClick={() =>
                        void handleToggleProductFlag(product, 'is_best_seller')
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        product.is_best_seller
                          ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                          : 'bg-white border-[#E5E7EB] text-[#6B7280]'
                      }`}
                    >
                      <StarRatingIcon filled className="w-3 h-3" />
                      <span>Best Seller</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setModalState({ mode: 'edit_product', product })
                      }
                      className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-xs font-semibold text-[#1A241E] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <EditPenIcon className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setModalState({ mode: 'create_variant', product })
                      }
                      className="px-3.5 py-1.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <PlusIcon className="w-3.5 h-3.5" />
                      <span>SKU</span>
                    </button>

                    {product.is_active && (
                      <Link
                        href={`/products/${encodeURIComponent(product.slug)}`}
                        target="_blank"
                        aria-label={`Lihat ${product.name} di toko`}
                        className="p-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-[#4B5563]"
                      >
                        <ExternalLinkIcon className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Variants SKU Table */}
                <div className="p-4 sm:px-7 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-[#6B7280] border-b border-[#F3F4F6]">
                        <th className="py-2 pr-3 font-semibold">SKU &amp; Varian</th>
                        <th className="py-2 px-3 font-semibold">Dimensi</th>
                        <th className="py-2 px-3 font-semibold">Harga (Rp)</th>
                        <th className="py-2 px-3 font-semibold">Stok</th>
                        <th className="py-2 pl-3 text-right font-semibold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3F4F6]">
                      {product.variants.map((variant) => {
                        const draft = getDraft(variant);
                        const isDirty =
                          Number(draft.price) !== variant.price ||
                          Number(draft.stock) !== variant.stock;
                        const isSavingVar = Boolean(
                          savingIds[`var-${variant.id}`]
                        );

                        return (
                          <tr key={variant.id}>
                            <td className="py-3 pr-3">
                              <div className="flex items-center gap-2.5">
                                <span
                                  className="w-4 h-4 rounded-full border border-[#D1D5DB] shrink-0"
                                  style={{ backgroundColor: variant.color_hex }}
                                />
                                <div>
                                  <p className="font-mono font-bold text-[#1A241E]">
                                    {variant.sku}
                                  </p>
                                  <p className="text-[11px] text-[#6B7280]">
                                    {variant.color_name} • {variant.material_name}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-3 text-[#4B5563] whitespace-nowrap">
                              {variant.length_cm}×{variant.width_cm}×
                              {variant.height_cm} cm (
                              {(variant.weight_gram / 1000).toFixed(1)} kg)
                            </td>

                            <td className="py-3 px-3">
                              <input
                                type="number"
                                aria-label={`Harga SKU ${variant.sku}`}
                                min={1000}
                                value={draft.price}
                                onChange={(e) =>
                                  setVariantDrafts((prev) => ({
                                    ...prev,
                                    [variant.id]: {
                                      ...draft,
                                      price: e.target.value,
                                    },
                                  }))
                                }
                                className="w-28 px-2.5 py-1.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] focus:bg-white focus:border-[#1A241E] font-semibold text-[#1A241E]"
                              />
                            </td>

                            <td className="py-3 px-3">
                              <input
                                type="number"
                                aria-label={`Stok SKU ${variant.sku}`}
                                min={0}
                                value={draft.stock}
                                onChange={(e) =>
                                  setVariantDrafts((prev) => ({
                                    ...prev,
                                    [variant.id]: {
                                      ...draft,
                                      stock: e.target.value,
                                    },
                                  }))
                                }
                                className={`w-20 px-2.5 py-1.5 rounded-xl border font-bold focus:bg-white focus:border-[#1A241E] ${
                                  Number(draft.stock) <= 3
                                    ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                                    : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E]'
                                }`}
                              />
                            </td>

                            <td className="py-3 pl-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={!isDirty || isSavingVar}
                                  onClick={() =>
                                    void handleSaveQuickVariant(variant)
                                  }
                                  className="px-3 py-1.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                                >
                                  {isSavingVar && (
                                    <SpinnerIcon className="w-3 h-3 animate-spin" />
                                  )}
                                  <span>Simpan</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setModalState({
                                      mode: 'edit_variant',
                                      product,
                                      variant,
                                    })
                                  }
                                  className="px-2.5 py-1.5 rounded-full border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#4B5563] text-[11px] font-semibold cursor-pointer"
                                >
                                  Detail
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}

      <ProductFormModal
        key={
          modalState
            ? `${modalState.mode}-${'variant' in modalState ? modalState.variant.id : 'product' in modalState ? modalState.product.id : 'new'}`
            : 'closed'
        }
        modalState={modalState}
        categories={categories}
        onClose={() => setModalState(null)}
        onSuccess={handleSuccessAndRefresh}
      />
    </div>
  );
}
