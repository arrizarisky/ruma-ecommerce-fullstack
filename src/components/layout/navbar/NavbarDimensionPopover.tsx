'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { formatRupiah } from '@/lib/formatters';

export interface NavbarDimensionFilterValues {
  maxLength: number;
  maxWidth: number;
  maxHeight: number;
  category: string;
  maxPrice: number;
  color: string;
  spaceSaver: boolean;
  assembly: boolean;
}

export const DEFAULT_NAVBAR_DIMENSION_FILTERS: NavbarDimensionFilterValues = {
  maxLength: 220,
  maxWidth: 130,
  maxHeight: 180,
  category: '',
  maxPrice: 5_000_000,
  color: '',
  spaceSaver: false,
  assembly: false,
};

const CATEGORY_OPTIONS = [
  { label: 'Semua', slug: '' },
  { label: 'Kursi', slug: 'kursi' },
  { label: 'Meja', slug: 'meja' },
  { label: 'Tempat Tidur', slug: 'tempat-tidur' },
  { label: 'Lampu & Dekorasi', slug: 'lampu-dekorasi' },
  { label: 'Sofa & Duduk', slug: 'sofa-duduk' },
  { label: 'Penyimpanan', slug: 'penyimpanan' },
  { label: 'Multifungsi', slug: 'multifungsi' },
];

const COLOR_OPTIONS = [
  { name: 'Brown', label: 'Kayu Oak & Cokelat', hex: '#D2B48C' },
  { name: 'Grey', label: 'Abu-abu Skandinavia', hex: '#9E9E9E' },
  { name: 'Green', label: 'Muted Sage Green', hex: '#7A907C' },
  { name: 'Orange', label: 'Warm Terracotta', hex: '#C27A62' },
  { name: 'White', label: 'Nordic Pure White', hex: '#F0F0F0' },
  { name: 'Black', label: 'Urban Charcoal Slate', hex: '#333333' },
];

interface NavbarDimensionPopoverProps {
  isOpen: boolean;
  initialValues: NavbarDimensionFilterValues;
  onClose: () => void;
  onApply: (values: NavbarDimensionFilterValues) => void;
  onReset: () => void;
}

export function NavbarDimensionPopover({
  isOpen,
  initialValues,
  onClose,
  onApply,
  onReset,
}: NavbarDimensionPopoverProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <NavbarDimensionPopoverContent
          initialValues={initialValues}
          onClose={onClose}
          onApply={onApply}
          onReset={onReset}
        />
      )}
    </AnimatePresence>
  );
}

function NavbarDimensionPopoverContent({
  initialValues,
  onClose,
  onApply,
  onReset,
}: Omit<NavbarDimensionPopoverProps, 'isOpen'>) {
  const [draft, setDraft] = useState<NavbarDimensionFilterValues>(initialValues);

  const applyRoomPreset = (preset: 'kos' | 'studio' | 'nook') => {
    if (preset === 'kos') {
      setDraft((prev) => ({
        ...prev,
        maxLength: 140,
        maxWidth: 70,
        maxHeight: 100,
        spaceSaver: true,
      }));
    } else if (preset === 'studio') {
      setDraft((prev) => ({
        ...prev,
        maxLength: 160,
        maxWidth: 90,
        maxHeight: 120,
        spaceSaver: false,
      }));
    } else {
      setDraft((prev) => ({
        ...prev,
        maxLength: 90,
        maxWidth: 50,
        maxHeight: 90,
        spaceSaver: true,
      }));
    }
  };

  return (
    <motion.div
      id="navbar-dimension-popover"
      role="dialog"
      aria-label="Smart Dimension Filter"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.16 }}
      className="absolute left-0 right-0 top-full mt-2.5 z-50"
    >
          <div className="w-full bg-white rounded-3xl shadow-2xl border border-[#EAEAEA] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-4 sm:px-5 sm:py-4 border-b border-[#EAEAEA] flex items-center justify-between bg-white">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#7A907C]/15 flex items-center justify-center text-[#7A907C] shrink-0">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#222222] leading-tight">
                    Smart Dimension Filter
                  </h2>
                  <p className="text-[11px] sm:text-xs text-[#71717A]">
                    Saring furnitur yang pas persis di ruangan Anda
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup Filter Dimensi"
                className="p-1.5 rounded-lg text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#222222] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Filter Body */}
            <div className="p-4 sm:p-5 overflow-y-auto max-h-[62vh] space-y-5 text-sm">
              {/* Quick Room Presets */}
              <div>
                <span className="text-[11px] font-semibold text-[#71717A] uppercase tracking-wider block mb-2">
                  Preset Cepat Ukuran Ruangan
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => applyRoomPreset('kos')}
                    className="p-2.5 rounded-xl border border-[#EAEAEA] hover:border-[#7A907C] hover:bg-[#7A907C]/5 text-left transition-all group cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#222222] group-hover:text-[#7A907C]">
                      Kamar Kos
                    </div>
                    <div className="text-[10px] text-[#71717A]">
                      Max 140×70 cm
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyRoomPreset('studio')}
                    className="p-2.5 rounded-xl border border-[#EAEAEA] hover:border-[#7A907C] hover:bg-[#7A907C]/5 text-left transition-all group cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#222222] group-hover:text-[#7A907C]">
                      Studio 21m²
                    </div>
                    <div className="text-[10px] text-[#71717A]">
                      Max 160×90 cm
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyRoomPreset('nook')}
                    className="p-2.5 rounded-xl border border-[#EAEAEA] hover:border-[#7A907C] hover:bg-[#7A907C]/5 text-left transition-all group cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#222222] group-hover:text-[#7A907C]">
                      Sudut Sempit
                    </div>
                    <div className="text-[10px] text-[#71717A]">
                      Max 90×50 cm
                    </div>
                  </button>
                </div>
              </div>

              {/* Section 1: Dimensi Maksimal (P x L x T) */}
              <div className="bg-[#F8F9FA] p-3.5 sm:p-4 rounded-xl space-y-3.5">
                <div className="flex items-center gap-1.5 font-bold text-xs text-[#222222]">
                  <Ruler className="w-4 h-4 text-[#C27A62]" />
                  <span>
                    Dimensi Maksimal Furnitur (Panjang × Lebar × Tinggi)
                  </span>
                </div>

                {/* Panjang */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#52525B]">Panjang Maksimal:</span>
                    <span className="font-bold text-[#222222]">
                      {draft.maxLength} cm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={250}
                    step={5}
                    value={draft.maxLength}
                    aria-label="Panjang Maksimal"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        maxLength: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#7A907C] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#A1A1AA]">
                    <span>50 cm</span>
                    <span>150 cm</span>
                    <span>250 cm</span>
                  </div>
                </div>

                {/* Lebar */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#52525B]">Lebar Maksimal:</span>
                    <span className="font-bold text-[#222222]">
                      {draft.maxWidth} cm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={150}
                    step={5}
                    value={draft.maxWidth}
                    aria-label="Lebar Maksimal"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        maxWidth: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#7A907C] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#A1A1AA]">
                    <span>20 cm (Ultra Ramping)</span>
                    <span>80 cm</span>
                    <span>150 cm</span>
                  </div>
                </div>

                {/* Tinggi */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#52525B]">Tinggi Maksimal:</span>
                    <span className="font-bold text-[#222222]">
                      {draft.maxHeight} cm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={200}
                    step={5}
                    value={draft.maxHeight}
                    aria-label="Tinggi Maksimal"
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        maxHeight: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#7A907C] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[#A1A1AA]">
                    <span>40 cm</span>
                    <span>100 cm</span>
                    <span>200 cm</span>
                  </div>
                </div>
              </div>

              {/* Section 2: Kategori */}
              <div>
                <span className="text-[11px] font-semibold text-[#71717A] uppercase tracking-wider block mb-2">
                  Kategori Furnitur
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_OPTIONS.map((cat) => {
                    const isSelected = draft.category === cat.slug;
                    return (
                      <button
                        key={cat.label}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({ ...prev, category: cat.slug }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#222222] text-white'
                            : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#EAEAEA]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 3: Rentang Harga */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[11px] font-semibold text-[#71717A] uppercase tracking-wider">
                    Rentang Harga Maksimal
                  </span>
                  <span className="text-xs font-bold text-[#7A907C]">
                    {formatRupiah(draft.maxPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min={500_000}
                  max={5_000_000}
                  step={100_000}
                  value={draft.maxPrice}
                  aria-label="Rentang Harga Maksimal"
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      maxPrice: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#7A907C] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#A1A1AA] mt-1">
                  <span>Rp 500rb</span>
                  <span>Rp 2,5jt</span>
                  <span>Rp 5jt+</span>
                </div>
              </div>

              {/* Section 4: Pilihan Warna & Finishing */}
              <div>
                <span className="text-[11px] font-semibold text-[#71717A] uppercase tracking-wider block mb-2">
                  Warna &amp; Finishing Bahan
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {COLOR_OPTIONS.map((col) => {
                    const isSelected =
                      draft.color.toLowerCase() === col.name.toLowerCase();
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            color: isSelected ? '' : col.name,
                          }))
                        }
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#7A907C] bg-[#7A907C]/5'
                            : 'border-[#EAEAEA] hover:bg-[#FAFAFA]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full shrink-0 border border-black/10 shadow-xs"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span className="text-xs text-[#222222] font-medium flex-1 truncate">
                          {col.label}
                        </span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[#7A907C] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 5: Fitur Khusus */}
              <div className="space-y-2 pt-2 border-t border-[#EAEAEA]">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={draft.spaceSaver}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        spaceSaver: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 rounded text-[#7A907C] accent-[#7A907C]"
                  />
                  <span className="text-xs text-[#222222] font-medium">
                    Hanya produk Hemat Ruang (Bisa dilipat / ada storage rahasia)
                  </span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={draft.assembly}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        assembly: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 rounded text-[#7A907C] accent-[#7A907C]"
                  />
                  <span className="text-xs text-[#222222] font-medium">
                    Tersedia Layanan Jasa Rakit Resmi di Tempat
                  </span>
                </label>
              </div>
            </div>

            {/* Footer actions */}
            <div className="p-3.5 sm:px-5 sm:py-4 border-t border-[#EAEAEA] bg-[#FAFAFA] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setDraft(DEFAULT_NAVBAR_DIMENSION_FILTERS);
                  onReset();
                }}
                className="px-3 sm:px-4 py-2 text-xs text-[#71717A] hover:text-[#222222] flex items-center gap-1.5 font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filter</span>
              </button>

              <button
                type="button"
                onClick={() => onApply(draft)}
                className="flex-1 max-w-xs py-2.5 px-4 rounded-xl bg-[#7A907C] hover:bg-[#627764] text-white text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Terapkan Filter Dimensi</span>
              </button>
            </div>
          </div>
        </motion.div>
  );
}
