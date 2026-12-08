'use client';

import { useCallback, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  FilterSlidersIcon,
  RotateCcwIcon,
  RulerDimensionIcon,
} from '@/components/ui/RumaIcons';
import { ProductGridSkeleton } from '@/components/layout/Skeleton';
import { ARViewerDynamic } from '@/components/product/ARViewerDynamic';
import { ProductDetailModal } from '@/components/product/ProductDetailModal';
import { formatRupiah } from '@/lib/formatters';
import type {
  CatalogAvailabilityOption,
  CatalogCategory,
  CatalogFilterParams,
  CatalogProduct,
  CatalogSortOption,
  CatalogVariant,
} from '@/types/catalog';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  products: CatalogProduct[];
  categories: CatalogCategory[];
  initialFilters: CatalogFilterParams;
  totalResults: number;
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
}

const ROOM_FILTER_OPTIONS = [
  { id: 'all', label: 'All Categories', room: '' },
  { id: 'Bedroom', label: 'Bedroom', room: 'Bedroom' },
  { id: 'Living Room', label: 'Living Room', room: 'Living Room' },
  { id: 'Office', label: 'Office', room: 'Office' },
  { id: 'Lighting', label: 'Lighting', room: 'Lighting' },
  { id: 'Kitchen', label: 'Kitchen', room: 'Kitchen' },
  { id: 'Decor', label: 'Decor', room: 'Decor' },
];

const COLOR_OPTIONS: { name: string; hex: string; border?: boolean }[] = [
  { name: 'Brown', hex: '#8B5A2B' },
  { name: 'Grey', hex: '#9E9E9E' },
  { name: 'Black', hex: '#18181B' },
  { name: 'Green', hex: '#7A907C' },
  { name: 'Orange', hex: '#C27A62' },
  { name: 'White', hex: '#FFFFFF', border: true },
];

const MATERIAL_OPTIONS = ['Metal', 'Wood', 'Upholstered', 'Glass', 'Plastic'];

function buildCatalogUrl(filters: CatalogFilterParams): string {
  const sp = new URLSearchParams();
  if (filters.q) sp.set('q', filters.q);
  if (filters.category) sp.set('category', filters.category);
  if (filters.room) sp.set('room', filters.room);
  if (filters.maxLength !== undefined && filters.maxLength < 250) {
    sp.set('maxLength', String(filters.maxLength));
  }
  if (filters.maxWidth !== undefined && filters.maxWidth < 150) {
    sp.set('maxWidth', String(filters.maxWidth));
  }
  if (filters.maxHeight !== undefined && filters.maxHeight < 200) {
    sp.set('maxHeight', String(filters.maxHeight));
  }
  if (filters.minPrice !== undefined && filters.minPrice > 0) {
    sp.set('minPrice', String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined && filters.maxPrice < 5_000_000) {
    sp.set('maxPrice', String(filters.maxPrice));
  }
  if (filters.color) sp.set('color', filters.color);
  if (filters.materials.length > 0) {
    sp.set('materials', filters.materials.join(','));
  }
  if (filters.availability !== 'all') {
    sp.set('availability', filters.availability);
  }
  if (filters.spaceSaver) sp.set('spaceSaver', 'true');
  if (filters.assembly) sp.set('assembly', 'true');
  if (filters.sort !== 'default') sp.set('sort', filters.sort);
  if (filters.page > 1) sp.set('page', String(filters.page));

  const qs = sp.toString();
  return qs ? `/catalog?${qs}` : '/catalog';
}

export function CatalogView({
  products,
  categories,
  initialFilters,
  totalResults,
  currentPage,
  itemsPerPage,
  totalPages,
}: CatalogViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [prevFilterParam, setPrevFilterParam] = useState(initialFilters.filter);
  const [isDimensionOpen, setIsDimensionOpen] = useState(
    initialFilters.filter === 'dimensions' ||
      initialFilters.maxLength !== undefined ||
      initialFilters.maxWidth !== undefined ||
      initialFilters.maxHeight !== undefined
  );

  if (prevFilterParam !== initialFilters.filter) {
    setPrevFilterParam(initialFilters.filter);
    if (initialFilters.filter === 'dimensions') {
      setIsDimensionOpen(true);
    }
  }

  // Transient slider overrides while dragging; falls back to URL filter props once released
  const [draggingSliders, setDraggingSliders] = useState<{
    minPrice?: number;
    maxPrice?: number;
    maxLength?: number;
    maxWidth?: number;
    maxHeight?: number;
  }>({});

  const localMinPrice =
    draggingSliders.minPrice ?? initialFilters.minPrice ?? 0;
  const localMaxPrice =
    draggingSliders.maxPrice ?? initialFilters.maxPrice ?? 5_000_000;
  const localMaxLength =
    draggingSliders.maxLength ?? initialFilters.maxLength ?? 250;
  const localMaxWidth =
    draggingSliders.maxWidth ?? initialFilters.maxWidth ?? 150;
  const localMaxHeight =
    draggingSliders.maxHeight ?? initialFilters.maxHeight ?? 200;

  const [quickViewState, setQuickViewState] = useState<{
    product: CatalogProduct;
    variant: CatalogVariant;
  } | null>(null);
  const [arState, setArState] = useState<{
    product: CatalogProduct;
    variant: CatalogVariant;
  } | null>(null);

  const navigateWithFilters = useCallback(
    (next: CatalogFilterParams) => {
      setDraggingSliders({});
      startTransition(() => {
        router.push(buildCatalogUrl(next), { scroll: false });
      });
    },
    [router]
  );

  const handleResetAll = useCallback(() => {
    navigateWithFilters({
      materials: [],
      availability: 'all',
      sort: 'default',
      page: 1,
    });
  }, [navigateWithFilters]);

  const toggleMaterial = (mat: string) => {
    const exists = initialFilters.materials.includes(mat);
    const nextMaterials = exists
      ? initialFilters.materials.filter((m) => m !== mat)
      : [...initialFilters.materials, mat];
    navigateWithFilters({
      ...initialFilters,
      materials: nextMaterials,
      page: 1,
    });
  };

  const startIndex = (currentPage - 1) * itemsPerPage;

  const activeFilters = useMemo(() => {
    const list: { id: string; label: string; onRemove: () => void }[] = [];

    if (initialFilters.q) {
      list.push({
        id: 'q',
        label: `Cari: "${initialFilters.q}"`,
        onRemove: () =>
          navigateWithFilters({ ...initialFilters, q: undefined, page: 1 }),
      });
    }

    if (initialFilters.room) {
      list.push({
        id: 'room',
        label: `Ruang: ${initialFilters.room}`,
        onRemove: () =>
          navigateWithFilters({ ...initialFilters, room: undefined, page: 1 }),
      });
    }

    if (initialFilters.category) {
      const found = categories.find((c) => c.slug === initialFilters.category);
      list.push({
        id: 'category',
        label: `Kategori: ${found?.name ?? initialFilters.category}`,
        onRemove: () =>
          navigateWithFilters({
            ...initialFilters,
            category: undefined,
            page: 1,
          }),
      });
    }

    if (
      initialFilters.maxLength !== undefined ||
      initialFilters.maxWidth !== undefined ||
      initialFilters.maxHeight !== undefined
    ) {
      list.push({
        id: 'dimensions',
        label: `Maks ${initialFilters.maxLength ?? 250}×${initialFilters.maxWidth ?? 150}×${initialFilters.maxHeight ?? 200} cm`,
        onRemove: () =>
          navigateWithFilters({
            ...initialFilters,
            maxLength: undefined,
            maxWidth: undefined,
            maxHeight: undefined,
            page: 1,
          }),
      });
    }

    if (
      (initialFilters.minPrice !== undefined && initialFilters.minPrice > 0) ||
      (initialFilters.maxPrice !== undefined &&
        initialFilters.maxPrice < 5_000_000)
    ) {
      list.push({
        id: 'price',
        label: `${formatRupiah(initialFilters.minPrice ?? 0)} - ${formatRupiah(initialFilters.maxPrice ?? 5_000_000)}`,
        onRemove: () =>
          navigateWithFilters({
            ...initialFilters,
            minPrice: undefined,
            maxPrice: undefined,
            page: 1,
          }),
      });
    }

    if (initialFilters.color) {
      list.push({
        id: 'color',
        label: `Warna: ${initialFilters.color}`,
        onRemove: () =>
          navigateWithFilters({ ...initialFilters, color: undefined, page: 1 }),
      });
    }

    for (const mat of initialFilters.materials) {
      list.push({
        id: `mat-${mat}`,
        label: mat,
        onRemove: () =>
          navigateWithFilters({
            ...initialFilters,
            materials: initialFilters.materials.filter((m) => m !== mat),
            page: 1,
          }),
      });
    }

    if (initialFilters.availability !== 'all') {
      list.push({
        id: 'availability',
        label:
          initialFilters.availability === 'in-stock'
            ? 'In Stock'
            : 'Out of Stock',
        onRemove: () =>
          navigateWithFilters({
            ...initialFilters,
            availability: 'all',
            page: 1,
          }),
      });
    }

    if (initialFilters.spaceSaver) {
      list.push({
        id: 'spaceSaver',
        label: 'Hemat Ruang',
        onRemove: () =>
          navigateWithFilters({
            ...initialFilters,
            spaceSaver: undefined,
            page: 1,
          }),
      });
    }

    if (initialFilters.assembly) {
      list.push({
        id: 'assembly',
        label: 'Jasa Rakit Tersedia',
        onRemove: () =>
          navigateWithFilters({
            ...initialFilters,
            assembly: undefined,
            page: 1,
          }),
      });
    }

    return list;
  }, [initialFilters, categories, navigateWithFilters]);

  const renderFilterSidebar = () => (
    <div className="space-y-7 sm:space-y-8">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#1A241E]">
          Filter Options
        </h2>
        {activeFilters.length > 0 && (
          <button
            type="button"
            onClick={handleResetAll}
            className="text-xs font-semibold text-[#DB9558] hover:text-[#1A241E] underline cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {/* 1. Room / Category Section */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-[#1A241E] tracking-tight">
          Room &amp; Category
        </h3>
        <div className="space-y-1">
          {ROOM_FILTER_OPTIONS.map((opt) => {
            const isActive =
              opt.id === 'all'
                ? !initialFilters.room && !initialFilters.category
                : initialFilters.room?.toLowerCase() === opt.room.toLowerCase();
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  navigateWithFilters({
                    ...initialFilters,
                    room: opt.room || undefined,
                    category: undefined,
                    page: 1,
                  });
                  if (isMobileFilterOpen) setIsMobileFilterOpen(false);
                }}
                className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-left text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'text-[#1A241E] font-bold bg-[#FCF9EA]'
                    : 'text-[#6B7280] hover:text-[#1A241E] hover:bg-[#FCFBF8]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isActive && (
                  <span className="w-1.5 h-4.5 rounded-full bg-[#DB9558] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Category Pills from DB */}
        {categories.length > 0 && (
          <div className="pt-2 flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const isSelected =
                initialFilters.category?.toLowerCase() === cat.slug.toLowerCase();
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    navigateWithFilters({
                      ...initialFilters,
                      category: isSelected ? undefined : cat.slug,
                      room: undefined,
                      page: 1,
                    });
                    if (isMobileFilterOpen) setIsMobileFilterOpen(false);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1A241E] text-white'
                      : 'bg-[#FCFBF8] text-[#4B5563] border border-[#E5E7EB] hover:bg-[#F3F4F6]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Price Section */}
      <div className="space-y-3.5 pt-2 border-t border-[#F3F4F6]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#1A241E] tracking-tight">
            Price
          </h3>
          <span className="text-[11px] font-semibold font-mono text-[#1A241E]">
            {formatRupiah(localMinPrice)} - {formatRupiah(localMaxPrice)}
          </span>
        </div>

        <div className="space-y-2 pt-1">
          <input
            type="range"
            min={0}
            max={4_000_000}
            step={100_000}
            value={localMinPrice}
            aria-label="Harga Minimum"
            onChange={(e) => {
              const val = Math.min(Number(e.target.value), localMaxPrice - 100_000);
              setDraggingSliders((prev) => ({ ...prev, minPrice: val }));
            }}
            onMouseUp={() =>
              navigateWithFilters({
                ...initialFilters,
                minPrice: localMinPrice > 0 ? localMinPrice : undefined,
                maxPrice: localMaxPrice < 5_000_000 ? localMaxPrice : undefined,
                page: 1,
              })
            }
            onTouchEnd={() =>
              navigateWithFilters({
                ...initialFilters,
                minPrice: localMinPrice > 0 ? localMinPrice : undefined,
                maxPrice: localMaxPrice < 5_000_000 ? localMaxPrice : undefined,
                page: 1,
              })
            }
            className="w-full accent-[#1A241E] cursor-pointer h-1.5 bg-[#E5E7EB] rounded-lg"
          />
          <input
            type="range"
            min={500_000}
            max={5_000_000}
            step={100_000}
            value={localMaxPrice}
            aria-label="Harga Maksimum"
            onChange={(e) => {
              const val = Math.max(Number(e.target.value), localMinPrice + 100_000);
              setDraggingSliders((prev) => ({ ...prev, maxPrice: val }));
            }}
            onMouseUp={() =>
              navigateWithFilters({
                ...initialFilters,
                minPrice: localMinPrice > 0 ? localMinPrice : undefined,
                maxPrice: localMaxPrice < 5_000_000 ? localMaxPrice : undefined,
                page: 1,
              })
            }
            onTouchEnd={() =>
              navigateWithFilters({
                ...initialFilters,
                minPrice: localMinPrice > 0 ? localMinPrice : undefined,
                maxPrice: localMaxPrice < 5_000_000 ? localMaxPrice : undefined,
                page: 1,
              })
            }
            className="w-full accent-[#1A241E] cursor-pointer h-1.5 bg-[#E5E7EB] rounded-lg"
          />
          <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] pt-1">
            <span>Min: Rp 0</span>
            <span>Max: Rp 5 jt</span>
          </div>
        </div>
      </div>

      {/* 3. Color Section */}
      <div className="space-y-3 pt-2 border-t border-[#F3F4F6]">
        <h3 className="text-sm font-bold text-[#1A241E] tracking-tight">
          Color
        </h3>
        <div className="space-y-1.5">
          {COLOR_OPTIONS.map((color) => {
            const isSelected =
              initialFilters.color?.toLowerCase() === color.name.toLowerCase();
            return (
              <button
                key={color.name}
                type="button"
                onClick={() =>
                  navigateWithFilters({
                    ...initialFilters,
                    color: isSelected ? undefined : color.name,
                    page: 1,
                  })
                }
                className={`w-full flex items-center gap-2.5 py-1.5 px-2 rounded-lg text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'text-[#1A241E] font-bold bg-[#FCF9EA]'
                    : 'text-[#6B7280] hover:text-[#1A241E] hover:bg-[#FCFBF8]'
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full shrink-0 shadow-2xs ${
                    color.border ? 'border border-[#D1D5DB]' : ''
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
                <span className="flex-1">{color.name}</span>
                {isSelected && (
                  <CheckIcon className="w-3.5 h-3.5 text-[#DB9558] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Material Section */}
      <div className="space-y-3 pt-2 border-t border-[#F3F4F6]">
        <h3 className="text-sm font-bold text-[#1A241E] tracking-tight">
          Material
        </h3>
        <div className="space-y-2">
          {MATERIAL_OPTIONS.map((mat) => {
            const isChecked = initialFilters.materials.includes(mat);
            return (
              <label
                key={mat}
                className="flex items-center gap-2.5 text-xs sm:text-sm text-[#4B5563] hover:text-[#1A241E] cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleMaterial(mat)}
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#1A241E] focus:ring-[#1A241E] cursor-pointer accent-[#1A241E]"
                />
                <span>{mat}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 5. Availability Section */}
      <div className="space-y-3 pt-2 border-t border-[#F3F4F6]">
        <h3 className="text-sm font-bold text-[#1A241E] tracking-tight">
          Availability
        </h3>
        <div className="space-y-2">
          {(
            [
              { id: 'in-stock', label: 'In Stock' },
              { id: 'out-of-stock', label: 'Out of Stock' },
            ] as { id: CatalogAvailabilityOption; label: string }[]
          ).map((item) => {
            const isChecked = initialFilters.availability === item.id;
            return (
              <label
                key={item.id}
                className="flex items-center gap-2.5 text-xs sm:text-sm text-[#4B5563] hover:text-[#1A241E] cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() =>
                    navigateWithFilters({
                      ...initialFilters,
                      availability: isChecked ? 'all' : item.id,
                      page: 1,
                    })
                  }
                  className="w-4 h-4 rounded border-[#D1D5DB] text-[#1A241E] focus:ring-[#1A241E] cursor-pointer accent-[#1A241E]"
                />
                <span>{item.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 6. Ruma Space Dimension Checker (Collapsible) */}
      <div className="pt-2 border-t border-[#F3F4F6]">
        <button
          type="button"
          onClick={() => setIsDimensionOpen((prev) => !prev)}
          className="w-full flex items-center justify-between py-2 text-left text-xs sm:text-sm font-bold text-[#1A241E] hover:text-[#DB9558] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <RulerDimensionIcon className="w-4 h-4 text-[#97A87A]" />
            <span>Cek Dimensi Ruang</span>
          </div>
          <ChevronDownIcon
            className={`w-4 h-4 text-[#6B7280] transition-transform duration-200 ${
              isDimensionOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isDimensionOpen && (
          <div className="mt-3 space-y-3 bg-[#FCFBF8] p-3.5 rounded-2xl border border-[#F3F4F6] text-xs">
            <p className="text-[11px] text-[#6B7280]">
              Filter perabot sesuai batas maksimum kamar kos atau apartemen Anda:
            </p>
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#4B5563]">Panjang Max:</span>
                  <span className="font-mono font-bold text-[#1A241E]">
                    {localMaxLength} cm
                  </span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={250}
                  step={5}
                  value={localMaxLength}
                  aria-label="Panjang Maksimal cm"
                  onChange={(e) =>
                    setDraggingSliders((prev) => ({
                      ...prev,
                      maxLength: Number(e.target.value),
                    }))
                  }
                  onMouseUp={() =>
                    navigateWithFilters({
                      ...initialFilters,
                      maxLength: localMaxLength < 250 ? localMaxLength : undefined,
                      page: 1,
                    })
                  }
                  onTouchEnd={() =>
                    navigateWithFilters({
                      ...initialFilters,
                      maxLength: localMaxLength < 250 ? localMaxLength : undefined,
                      page: 1,
                    })
                  }
                  className="w-full accent-[#1A241E] h-1 bg-[#E5E7EB] rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#4B5563]">Lebar Max:</span>
                  <span className="font-mono font-bold text-[#1A241E]">
                    {localMaxWidth} cm
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={150}
                  step={5}
                  value={localMaxWidth}
                  aria-label="Lebar Maksimal cm"
                  onChange={(e) =>
                    setDraggingSliders((prev) => ({
                      ...prev,
                      maxWidth: Number(e.target.value),
                    }))
                  }
                  onMouseUp={() =>
                    navigateWithFilters({
                      ...initialFilters,
                      maxWidth: localMaxWidth < 150 ? localMaxWidth : undefined,
                      page: 1,
                    })
                  }
                  onTouchEnd={() =>
                    navigateWithFilters({
                      ...initialFilters,
                      maxWidth: localMaxWidth < 150 ? localMaxWidth : undefined,
                      page: 1,
                    })
                  }
                  className="w-full accent-[#1A241E] h-1 bg-[#E5E7EB] rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#4B5563]">Tinggi Max:</span>
                  <span className="font-mono font-bold text-[#1A241E]">
                    {localMaxHeight} cm
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={200}
                  step={5}
                  value={localMaxHeight}
                  aria-label="Tinggi Maksimal cm"
                  onChange={(e) =>
                    setDraggingSliders((prev) => ({
                      ...prev,
                      maxHeight: Number(e.target.value),
                    }))
                  }
                  onMouseUp={() =>
                    navigateWithFilters({
                      ...initialFilters,
                      maxHeight: localMaxHeight < 200 ? localMaxHeight : undefined,
                      page: 1,
                    })
                  }
                  onTouchEnd={() =>
                    navigateWithFilters({
                      ...initialFilters,
                      maxHeight: localMaxHeight < 200 ? localMaxHeight : undefined,
                      page: 1,
                    })
                  }
                  className="w-full accent-[#1A241E] h-1 bg-[#E5E7EB] rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-[#1A241E]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 lg:gap-10">
          {/* Desktop Sticky Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 pr-2">
            <div className="sticky top-28">{renderFilterSidebar()}</div>
          </aside>

          {/* Main Product Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#F3F4F6]">
              <div className="flex items-center justify-between sm:justify-start gap-3">
                <span className="text-xs sm:text-sm text-[#4B5563] font-medium">
                  Showing{' '}
                  {totalResults === 0
                    ? '0'
                    : `${startIndex + 1}-${Math.min(
                        startIndex + itemsPerPage,
                        totalResults
                      )}`}{' '}
                  of {totalResults} results
                </span>

                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#1A241E] hover:bg-[#FCFBF8] transition-colors cursor-pointer"
                >
                  <FilterSlidersIcon className="w-3.5 h-3.5 text-[#97A87A]" />
                  <span>Filter</span>
                  {activeFilters.length > 0 && (
                    <span className="w-4 h-4 rounded-full bg-[#DB9558] text-white text-[10px] flex items-center justify-center font-bold">
                      {activeFilters.length}
                    </span>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 text-xs sm:text-sm">
                {/* Currency Switcher (Default IDR) */}
                <div className="flex items-center bg-[#FCFBF8] rounded-xl p-0.5 border border-[#E5E7EB]">
                  <button
                    type="button"
                    onClick={() => setCurrency('IDR')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currency === 'IDR'
                        ? 'bg-white text-[#1A241E] shadow-2xs'
                        : 'text-[#6B7280] hover:text-[#1A241E]'
                    }`}
                  >
                    IDR (Rp)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency('USD')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currency === 'USD'
                        ? 'bg-white text-[#1A241E] shadow-2xs'
                        : 'text-[#6B7280] hover:text-[#1A241E]'
                    }`}
                  >
                    USD ($)
                  </button>
                </div>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-[#6B7280] whitespace-nowrap hidden sm:inline">
                    Sort by :
                  </span>
                  <div className="relative">
                    <select
                      aria-label="Urutkan produk"
                      value={initialFilters.sort}
                      onChange={(e) =>
                        navigateWithFilters({
                          ...initialFilters,
                          sort: e.target.value as CatalogSortOption,
                          page: 1,
                        })
                      }
                      className="appearance-none bg-[#F9FAFB] hover:bg-[#F3F4F6] border border-[#E5E7EB] text-[#1A241E] text-xs font-semibold py-1.5 pl-3 pr-8 rounded-xl cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#1A241E] transition-colors"
                    >
                      <option value="default">Default Sorting</option>
                      <option value="price-asc">Harga: Termurah</option>
                      <option value="price-desc">Harga: Termahal</option>
                      <option value="rating">Rating Tertinggi</option>
                      <option value="discount">Diskon Terbesar</option>
                      <option value="newest">Terbaru</option>
                    </select>
                    <ChevronDownIcon className="w-3.5 h-3.5 text-[#6B7280] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Active Filters Row */}
            {activeFilters.length > 0 && (
              <div className="flex items-center flex-wrap gap-2 pt-1 pb-1">
                <span className="text-xs font-bold text-[#1A241E] mr-1">
                  Active Filter
                </span>
                {activeFilters.map((af) => (
                  <button
                    key={af.id}
                    type="button"
                    onClick={af.onRemove}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCF9EA] border border-[#FDE68A] text-[#1A241E] text-xs font-semibold shadow-2xs hover:bg-[#FEF3C7] transition-colors cursor-pointer"
                  >
                    <span>{af.label}</span>
                    <CloseIcon className="w-3 h-3 text-[#DB9558]" />
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleResetAll}
                  className="text-xs font-bold text-[#1A241E] hover:text-[#DB9558] hover:underline cursor-pointer ml-2"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Product Grid */}
            {isPending ? (
              <ProductGridSkeleton
                count={Math.min(Math.max(products.length, 6), 12)}
              />
            ) : products.length === 0 ? (
              <div className="bg-[#FCFBF8] rounded-3xl p-12 sm:p-16 text-center border border-[#F3F4F6] space-y-4 max-w-md mx-auto my-8">
                <div className="w-12 h-12 rounded-full bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center mx-auto text-[#DB9558]">
                  <RotateCcwIcon className="w-6 h-6" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#1A241E]">
                  Tidak Ada Produk yang Cocok
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                  Coba ubah kombinasi batas dimensi (cm), kategori, harga, atau
                  kata kunci untuk melihat pilihan furnitur lainnya.
                </p>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="px-5 py-2.5 rounded-xl bg-[#1A241E] text-white text-xs sm:text-sm font-semibold hover:bg-[#1A241E]/90 transition-colors cursor-pointer"
                >
                  Reset Semua Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:gap-7 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currency={currency}
                    onQuickView={(prod, variant) =>
                      setQuickViewState({ product: prod, variant })
                    }
                    onOpenAR={(prod, variant) =>
                      setArState({ product: prod, variant })
                    }
                  />
                ))}
              </div>
            )}

            {/* Bottom Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-1.5 sm:gap-2 pt-10 pb-4">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    navigateWithFilters({
                      ...initialFilters,
                      page: Math.max(1, currentPage - 1),
                    })
                  }
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    currentPage === 1
                      ? 'text-[#D1D5DB] cursor-not-allowed'
                      : 'text-[#6B7280] hover:text-[#1A241E] hover:bg-[#FCFBF8] cursor-pointer'
                  }`}
                  aria-label="Previous Page"
                >
                  <ChevronLeftIcon className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNumber = idx + 1;
                  const isActive = currentPage === pageNumber;
                  return (
                    <button
                      key={`page-${pageNumber}`}
                      type="button"
                      onClick={() =>
                        navigateWithFilters({
                          ...initialFilters,
                          page: pageNumber,
                        })
                      }
                      className={`w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#1A241E] text-white shadow-xs'
                          : 'text-[#4B5563] hover:text-[#1A241E] hover:bg-[#FCFBF8]'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    navigateWithFilters({
                      ...initialFilters,
                      page: Math.min(totalPages, currentPage + 1),
                    })
                  }
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    currentPage === totalPages
                      ? 'text-[#D1D5DB] cursor-not-allowed'
                      : 'text-[#6B7280] hover:text-[#1A241E] hover:bg-[#FCFBF8] cursor-pointer'
                  }`}
                  aria-label="Next Page"
                >
                  <ChevronRightIcon className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-white h-full shadow-2xl p-5 overflow-y-auto flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E7EB] mb-5">
                <h3 className="font-bold text-base text-[#1A241E]">
                  Filter Furnitur
                </h3>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Tutup Filter Mobile"
                  className="p-1 rounded-lg text-[#6B7280] hover:text-[#1A241E] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>
              {renderFilterSidebar()}
            </div>

            <div className="pt-6 mt-6 border-t border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full py-3 rounded-xl bg-[#1A241E] text-white text-xs font-bold hover:bg-[#1A241E]/90 transition-colors cursor-pointer shadow-xs"
              >
                Lihat {totalResults} Produk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      <ProductDetailModal
        product={quickViewState?.product ?? null}
        initialVariant={quickViewState?.variant}
        isOpen={quickViewState !== null}
        onClose={() => setQuickViewState(null)}
        onOpenAR={(prod, variant) => {
          setQuickViewState(null);
          setArState({ product: prod, variant });
        }}
      />

      {/* AR Viewer Modal (Client-only ssr: false) */}
      <ARViewerDynamic
        product={arState?.product ?? null}
        initialVariant={arState?.variant}
        isOpen={arState !== null}
        onClose={() => setArState(null)}
      />
    </div>
  );
}
