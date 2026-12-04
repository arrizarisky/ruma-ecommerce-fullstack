'use client';

import { useCallback, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  X,
} from 'lucide-react';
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
import { SmartFilterModal } from './SmartFilterModal';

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
  const [isSmartModalOpen, setIsSmartModalOpen] = useState(
    initialFilters.filter === 'dimensions'
  );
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
      setIsSmartModalOpen(true);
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

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quickViewState, setQuickViewState] = useState<{
    product: CatalogProduct;
    variant: CatalogVariant;
  } | null>(null);
  const [arState, setArState] = useState<{
    product: CatalogProduct;
    variant: CatalogVariant;
  } | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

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
      <div className="flex items-center justify-between pb-3 border-b border-[#E4E4E7]">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#18181B]">
          Filter Options
        </h2>
        {activeFilters.length > 0 && (
          <button
            type="button"
            onClick={handleResetAll}
            className="text-xs font-semibold text-[#1E3A2B] hover:text-[#2D6A4F] underline cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {/* Smart Filter Modal Trigger Banner */}
      <button
        type="button"
        id="open-smart-filter-btn"
        onClick={() => setIsSmartModalOpen(true)}
        className="w-full p-3.5 rounded-2xl bg-[#1E3A2B] hover:bg-[#152a1f] text-white flex items-center justify-between gap-2 text-xs font-bold shadow-xs transition-all cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Ruler className="w-4 h-4 text-[#F6A925]" />
          <span>Smart Dimension Filter</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold">
          Preset Ruang
        </span>
      </button>

      {/* 1. Room / Category Section */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-[#18181B] tracking-tight">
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
                    ? 'text-[#18181B] font-bold bg-[#F4F5F6]'
                    : 'text-[#71717A] hover:text-[#18181B] hover:bg-[#F9FAFB]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isActive && (
                  <span className="w-1.5 h-4.5 rounded-full bg-[#1E3A2B] shrink-0" />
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
                      ? 'bg-[#1E3A2B] text-white'
                      : 'bg-[#F4F5F6] text-[#52525B] hover:bg-[#E4E4E7]'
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
      <div className="space-y-3.5 pt-2 border-t border-[#F0F1F2]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#18181B] tracking-tight">
            Price
          </h3>
          <span className="text-[11px] font-semibold font-mono text-[#18181B]">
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
            className="w-full accent-[#1E3A2B] cursor-pointer h-1.5 bg-[#E4E4E7] rounded-lg"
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
            className="w-full accent-[#1E3A2B] cursor-pointer h-1.5 bg-[#E4E4E7] rounded-lg"
          />
          <div className="flex items-center justify-between text-[11px] text-[#A1A1AA] pt-1">
            <span>Min: Rp 0</span>
            <span>Max: Rp 5 jt</span>
          </div>
        </div>
      </div>

      {/* 3. Color Section */}
      <div className="space-y-3 pt-2 border-t border-[#F0F1F2]">
        <h3 className="text-sm font-bold text-[#18181B] tracking-tight">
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
                    ? 'text-[#18181B] font-bold bg-[#F4F5F6]'
                    : 'text-[#71717A] hover:text-[#18181B] hover:bg-[#F9FAFB]'
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full shrink-0 shadow-2xs ${
                    color.border ? 'border border-[#D4D4D8]' : ''
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
                <span className="flex-1">{color.name}</span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-[#1E3A2B] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Material Section */}
      <div className="space-y-3 pt-2 border-t border-[#F0F1F2]">
        <h3 className="text-sm font-bold text-[#18181B] tracking-tight">
          Material
        </h3>
        <div className="space-y-2">
          {MATERIAL_OPTIONS.map((mat) => {
            const isChecked = initialFilters.materials.includes(mat);
            return (
              <label
                key={mat}
                className="flex items-center gap-2.5 text-xs sm:text-sm text-[#52525B] hover:text-[#18181B] cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleMaterial(mat)}
                  className="w-4 h-4 rounded border-[#D4D4D8] text-[#1E3A2B] focus:ring-[#1E3A2B] cursor-pointer accent-[#1E3A2B]"
                />
                <span>{mat}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 5. Availability Section */}
      <div className="space-y-3 pt-2 border-t border-[#F0F1F2]">
        <h3 className="text-sm font-bold text-[#18181B] tracking-tight">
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
                className="flex items-center gap-2.5 text-xs sm:text-sm text-[#52525B] hover:text-[#18181B] cursor-pointer select-none"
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
                  className="w-4 h-4 rounded border-[#D4D4D8] text-[#1E3A2B] focus:ring-[#1E3A2B] cursor-pointer accent-[#1E3A2B]"
                />
                <span>{item.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 6. Ruma Space Dimension Checker (Collapsible) */}
      <div className="pt-2 border-t border-[#F0F1F2]">
        <button
          type="button"
          onClick={() => setIsDimensionOpen((prev) => !prev)}
          className="w-full flex items-center justify-between py-2 text-left text-xs sm:text-sm font-bold text-[#18181B] hover:text-[#1E3A2B] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-[#1E3A2B]" />
            <span>Cek Dimensi Ruang</span>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-[#71717A] transition-transform duration-200 ${
              isDimensionOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isDimensionOpen && (
          <div className="mt-3 space-y-3 bg-[#F8F9FA] p-3.5 rounded-2xl border border-[#E4E4E7] text-xs">
            <p className="text-[11px] text-[#71717A]">
              Filter perabot sesuai batas maksimum kamar kos atau apartemen Anda:
            </p>
            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#52525B]">Panjang Max:</span>
                  <span className="font-mono font-bold text-[#18181B]">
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
                  className="w-full accent-[#1E3A2B] h-1 bg-[#E4E4E7] rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#52525B]">Lebar Max:</span>
                  <span className="font-mono font-bold text-[#18181B]">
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
                  className="w-full accent-[#1E3A2B] h-1 bg-[#E4E4E7] rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#52525B]">Tinggi Max:</span>
                  <span className="font-mono font-bold text-[#18181B]">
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
                  className="w-full accent-[#1E3A2B] h-1 bg-[#E4E4E7] rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-[#18181B]">
      {/* Feedback Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-[#18181B] text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2.5 animate-in fade-in slide-in-from-top-3 duration-200 max-w-sm">
          <div className="w-5 h-5 rounded-full bg-[#1E3A2B] flex items-center justify-center text-white shrink-0">
            <Check className="w-3 h-3 stroke-3" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Desktop Sticky Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 pr-2">
            <div className="sticky top-28">{renderFilterSidebar()}</div>
          </aside>

          {/* Main Product Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#F0F1F2]">
              <div className="flex items-center justify-between sm:justify-start gap-3">
                <span className="text-xs sm:text-sm text-[#52525B] font-medium">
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
                  className="lg:hidden inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#E4E4E7] text-xs font-bold text-[#18181B] hover:bg-[#F4F5F6] transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#1E3A2B]" />
                  <span>Filter</span>
                  {activeFilters.length > 0 && (
                    <span className="w-4 h-4 rounded-full bg-[#F6A925] text-[#18181B] text-[10px] flex items-center justify-center font-bold">
                      {activeFilters.length}
                    </span>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 text-xs sm:text-sm">
                {/* Currency Switcher (Default IDR) */}
                <div className="flex items-center bg-[#F4F5F6] rounded-xl p-0.5 border border-[#E4E4E7]">
                  <button
                    type="button"
                    onClick={() => setCurrency('IDR')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currency === 'IDR'
                        ? 'bg-white text-[#18181B] shadow-2xs'
                        : 'text-[#71717A] hover:text-[#18181B]'
                    }`}
                  >
                    IDR (Rp)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency('USD')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currency === 'USD'
                        ? 'bg-white text-[#18181B] shadow-2xs'
                        : 'text-[#71717A] hover:text-[#18181B]'
                    }`}
                  >
                    USD ($)
                  </button>
                </div>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-[#71717A] whitespace-nowrap hidden sm:inline">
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
                      className="appearance-none bg-[#F4F5F6] hover:bg-[#EBECEF] border border-[#E4E4E7] text-[#18181B] text-xs font-semibold py-1.5 pl-3 pr-8 rounded-xl cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#1E3A2B] transition-colors"
                    >
                      <option value="default">Default Sorting</option>
                      <option value="price-asc">Harga: Termurah</option>
                      <option value="price-desc">Harga: Termahal</option>
                      <option value="rating">Rating Tertinggi</option>
                      <option value="discount">Diskon Terbesar</option>
                      <option value="newest">Terbaru</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[#71717A] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Active Filters Row */}
            {activeFilters.length > 0 && (
              <div className="flex items-center flex-wrap gap-2 pt-1 pb-1">
                <span className="text-xs font-bold text-[#18181B] mr-1">
                  Active Filter
                </span>
                {activeFilters.map((af) => (
                  <button
                    key={af.id}
                    type="button"
                    onClick={af.onRemove}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F6A925] text-[#18181B] text-xs font-semibold shadow-2xs hover:bg-[#E5991A] transition-colors cursor-pointer"
                  >
                    <span>{af.label}</span>
                    <X className="w-3 h-3 stroke-2 text-[#18181B]" />
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleResetAll}
                  className="text-xs font-bold text-[#1E3A2B] hover:underline cursor-pointer ml-2"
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
              <div className="bg-[#F8F9FA] rounded-3xl p-12 sm:p-16 text-center border border-[#E4E4E7] space-y-4 max-w-md mx-auto my-8">
                <div className="w-12 h-12 rounded-full bg-[#E4E4E7] flex items-center justify-center mx-auto text-[#71717A]">
                  <RotateCcw className="w-6 h-6" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#18181B]">
                  Tidak Ada Produk yang Cocok
                </h3>
                <p className="text-xs sm:text-sm text-[#71717A] leading-relaxed">
                  Coba ubah kombinasi batas dimensi (cm), kategori, harga, atau
                  kata kunci untuk melihat pilihan furnitur lainnya.
                </p>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="px-5 py-2.5 rounded-xl bg-[#1E3A2B] text-white text-xs sm:text-sm font-semibold hover:bg-[#2D6A4F] transition-colors cursor-pointer"
                >
                  Reset Semua Filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currency={currency}
                    onFeedback={showToast}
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
                      ? 'text-[#D4D4D8] cursor-not-allowed'
                      : 'text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F5F6] cursor-pointer'
                  }`}
                  aria-label="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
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
                          ? 'bg-[#F6A925] text-[#18181B] shadow-xs'
                          : 'text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F5F6]'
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
                      ? 'text-[#D4D4D8] cursor-not-allowed'
                      : 'text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F5F6] cursor-pointer'
                  }`}
                  aria-label="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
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
              <div className="flex items-center justify-between pb-4 border-b border-[#E4E4E7] mb-5">
                <h3 className="font-bold text-base text-[#18181B]">
                  Filter Furnitur
                </h3>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  aria-label="Tutup Filter Mobile"
                  className="p-1 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F5F6] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderFilterSidebar()}
            </div>

            <div className="pt-6 mt-6 border-t border-[#E4E4E7]">
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full py-3 rounded-xl bg-[#1E3A2B] text-white text-xs font-bold hover:bg-[#2D6A4F] transition-colors cursor-pointer shadow-xs"
              >
                Lihat {totalResults} Produk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Smart Dimension Filter Modal */}
      <SmartFilterModal
        isOpen={isSmartModalOpen}
        onClose={() => setIsSmartModalOpen(false)}
        filters={initialFilters}
        categories={categories}
        onApply={(next) => navigateWithFilters(next)}
        onReset={handleResetAll}
      />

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
        onFeedback={showToast}
      />

      {/* AR Viewer Modal (Client-only ssr: false) */}
      <ARViewerDynamic
        product={arState?.product ?? null}
        initialVariant={arState?.variant}
        isOpen={arState !== null}
        onClose={() => setArState(null)}
        onFeedback={showToast}
      />
    </div>
  );
}
