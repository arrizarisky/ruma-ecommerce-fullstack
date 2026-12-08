'use client';

import type { DragEvent } from 'react';
import { CloseIcon, PlusIcon, SearchIcon } from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatRupiah } from '@/lib/formatters';
import type { CatalogProduct } from '@/types/catalog';

interface MoodboardCatalogContentProps {
  products: CatalogProduct[];
  categories: string[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onDragStartProduct: (
    e: DragEvent<HTMLDivElement>,
    product: CatalogProduct
  ) => void;
  onDragEndProduct: () => void;
  onAddProduct: (product: CatalogProduct) => void;
  addButtonLabel?: string;
  listMaxHeightClass?: string;
}

/**
 * Shared furniture catalog list used by both the desktop static sidebar
 * and the mobile/fullscreen slide-over drawer.
 */
export function MoodboardCatalogContent({
  products,
  categories,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  onDragStartProduct,
  onDragEndProduct,
  onAddProduct,
  addButtonLabel,
  listMaxHeightClass = 'max-h-[480px]',
}: MoodboardCatalogContentProps) {
  return (
    <div className="flex flex-col gap-3 min-h-0 flex-1">
      <div className="space-y-2.5 shrink-0">
        <div className="relative">
          <SearchIcon className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder="Cari meja, kursi, sofa bed..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Cari produk furnitur"
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] focus:border-[#97A87A] focus:bg-white focus:outline-none transition-all text-[#1A241E] placeholder:text-[#9CA3AF]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#1A241E] text-white'
                  : 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className={`space-y-2.5 overflow-y-auto pr-1 ${listMaxHeightClass}`}>
        {products.map((p) => (
          <div
            key={p.id}
            draggable
            onDragStart={(e) => onDragStartProduct(e, p)}
            onDragEnd={onDragEndProduct}
            className="p-2.5 sm:p-3 rounded-2xl border border-[#F3F4F6] hover:border-[#97A87A] hover:shadow-sm bg-white flex items-center justify-between gap-2.5 text-xs transition-all cursor-grab active:cursor-grabbing group select-none"
          >
            <div className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-[#F3F4F6] shrink-0 border border-[#F3F4F6]">
              <ImageWithSkeleton
                src={p.defaultVariant.imageUrl}
                alt={p.name}
                objectFit="cover"
                sizes="56px"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="font-bold text-xs text-[#1A241E] truncate group-hover:text-[#DB9558] transition-colors">
                {p.name}
              </div>
              <div className="text-[11px] text-[#6B7280] font-mono mt-0.5">
                {p.defaultVariant.lengthCm}×{p.defaultVariant.widthCm}×
                {p.defaultVariant.heightCm} cm
              </div>
              <div className="text-xs font-bold text-[#DB9558] mt-0.5">
                {formatRupiah(p.defaultVariant.price)}
              </div>
            </div>

            {addButtonLabel ? (
              <button
                type="button"
                onClick={() => onAddProduct(p)}
                className="px-2.5 py-2 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 active:scale-95 text-white text-[11px] font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 whitespace-nowrap shadow-2xs"
                title={`Muat ${p.name} ke Kanvas`}
                aria-label={`Muat ${p.name} ke Kanvas`}
              >
                <PlusIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                <span>{addButtonLabel}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onAddProduct(p)}
                className="p-2 rounded-xl bg-[#F3F4F6] hover:bg-[#1A241E] hover:text-white text-[#1A241E] transition-colors cursor-pointer shrink-0"
                title="Tambah ke Kanvas"
                aria-label={`Tambah ${p.name} ke Kanvas`}
              >
                <PlusIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}

        {products.length === 0 && (
          <div className="text-center py-8 text-xs text-[#9CA3AF]">
            Tidak ada furnitur yang cocok dengan pencarian.
          </div>
        )}
      </div>
    </div>
  );
}

interface MoodboardCatalogDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  products: CatalogProduct[];
  categories: string[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onDragStartProduct: (
    e: DragEvent<HTMLDivElement>,
    product: CatalogProduct
  ) => void;
  onDragEndProduct: () => void;
  onAddProduct: (product: CatalogProduct) => void;
  canvasCount: number;
  maxItems: number;
  isDraggingProduct?: boolean;
}

/**
 * Slide-over furniture catalog drawer for fullscreen studio & mobile (< 1024px) viewports.
 * Uses z-[45] so it stays above the z-40 fullscreen canvas and below z-50/z-60 modals and toasts.
 */
export function MoodboardCatalogDrawer({
  isOpen,
  onClose,
  products,
  categories,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  onDragStartProduct,
  onDragEndProduct,
  onAddProduct,
  canvasCount,
  maxItems,
  isDraggingProduct = false,
}: MoodboardCatalogDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-[45] flex overflow-hidden ${
        isDraggingProduct ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Koleksi Furnitur Moodboard"
    >
      {/* Subtle Dark Backdrop */}
      <div
        className={`fixed inset-0 transition-all ${
          isDraggingProduct
            ? 'bg-black/15 pointer-events-none'
            : 'bg-black/45 backdrop-blur-[1px]'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-Over Panel from Left */}
      <aside className="pointer-events-auto relative z-10 w-[88%] max-w-[380px] h-full bg-white shadow-2xl border-r border-[#F3F4F6] flex flex-col animate-in slide-in-from-left duration-200">
        {/* Drawer Header */}
        <div className="px-4 py-3.5 border-b border-[#F3F4F6] bg-[#FCFBF8] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-sm sm:text-base text-[#1A241E] truncate">
                Koleksi Furnitur
              </h2>
              <span className="text-[10px] font-bold text-[#047857] bg-[#ECFDF5] border border-[#D1FAE5] px-2 py-0.5 rounded-full shrink-0">
                {products.length} Produk
              </span>
            </div>
            <p className="text-[11px] text-[#6B7280] mt-0.5 truncate">
              Tap <strong>+ Muat ke Kanvas</strong> atau seret ke bidang denah (
              {canvasCount}/{maxItems})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Koleksi Furnitur"
            className="p-2 rounded-xl bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#1A241E] hover:bg-[#F3F4F6] transition-colors cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Catalog Body */}
        <div className="p-3.5 sm:p-4 flex-1 min-h-0 flex flex-col">
          <MoodboardCatalogContent
            products={products}
            categories={categories}
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            selectedCategory={selectedCategory}
            onSelectCategory={onSelectCategory}
            onDragStartProduct={onDragStartProduct}
            onDragEndProduct={onDragEndProduct}
            onAddProduct={onAddProduct}
            addButtonLabel="Muat ke Kanvas"
            listMaxHeightClass="flex-1 min-h-0"
          />
        </div>
      </aside>
    </div>
  );
}
