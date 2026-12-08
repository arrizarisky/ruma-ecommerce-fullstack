'use client';

import {
  CameraARIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import type { CatalogVariant } from '@/types/catalog';

export interface ProductGallerySlide {
  id: string;
  url: string;
  label: string;
  variant?: CatalogVariant;
}

interface ProductGalleryProps {
  productName: string;
  slides: ProductGallerySlide[];
  activeIndex: number;
  onSelectSlide: (index: number) => void;
  onOpenAR: () => void;
}

export function ProductGallery({
  productName,
  slides,
  activeIndex,
  onSelectSlide,
  onOpenAR,
}: ProductGalleryProps) {
  const safeIndex =
    slides.length > 0 ? Math.min(Math.max(0, activeIndex), slides.length - 1) : 0;
  const activeSlide = slides[safeIndex];

  const handlePrev = () => {
    if (slides.length === 0) return;
    const nextIdx = (safeIndex - 1 + slides.length) % slides.length;
    onSelectSlide(nextIdx);
  };

  const handleNext = () => {
    if (slides.length === 0) return;
    const nextIdx = (safeIndex + 1) % slides.length;
    onSelectSlide(nextIdx);
  };

  return (
    <div className="space-y-4">
      {/* Big Rounded Showcase Box */}
      <div className="relative rounded-3xl bg-[#FCFBF8] p-6 sm:p-10 min-h-[380px] sm:min-h-[480px] flex items-center justify-center overflow-hidden group border border-[#F3F4F6]">
        {activeSlide && (
          <div className="relative w-full h-[340px] sm:h-[420px]">
            <ImageWithSkeleton
              src={activeSlide.url}
              alt={`${productName} — ${activeSlide.label}`}
              objectFit="contain"
              sizes="(max-width: 1024px) 100vw, 50vw"
              preload
              className="drop-shadow-sm transition-transform duration-300 group-hover:scale-[1.03]"
              containerClassName="rounded-2xl"
            />
          </div>
        )}

        {/* Left Arrow */}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            id="gallery-prev-btn"
            aria-label="Foto sebelumnya"
            className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white border border-[#E5E7EB] text-[#1A241E] flex items-center justify-center shadow-lg hover:bg-[#FCFBF8] active:scale-95 transition-all cursor-pointer z-10"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>
        )}

        {/* Right Arrow */}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            id="gallery-next-btn"
            aria-label="Foto berikutnya"
            className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#1A241E] text-white flex items-center justify-center shadow-lg hover:bg-[#1A241E]/90 active:scale-95 transition-all cursor-pointer z-10"
          >
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        )}

        {/* AR Preview Floating Badge */}
        <button
          type="button"
          onClick={onOpenAR}
          id="btn-open-ar-preview"
          className="absolute bottom-4 right-4 bg-white/95 hover:bg-white text-[#1A241E] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md border border-[#E5E7EB] backdrop-blur-xs transition-all hover:scale-105 cursor-pointer z-10"
        >
          <CameraARIcon className="w-4 h-4 text-[#DB9558]" />
          <span>Lihat di Ruanganmu (AR)</span>
        </button>
      </div>

      {/* 4 Thumbnails Row */}
      {slides.length > 0 && (
        <div className="grid grid-cols-4 gap-3 sm:gap-4 mt-4">
          {slides.map((item, idx) => {
            const isActive = safeIndex === idx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSlide(idx)}
                id={`thumb-image-btn-${idx}`}
                className={`aspect-square rounded-2xl bg-[#FCFBF8] p-2 flex items-center justify-center transition-all cursor-pointer overflow-hidden ${
                  isActive
                    ? 'border-2 border-[#DB9558] ring-2 ring-[#DB9558]/20 shadow-xs'
                    : 'border border-[#F3F4F6] hover:border-[#E5E7EB] opacity-80 hover:opacity-100'
                }`}
                title={item.label}
              >
                <div className="relative w-full h-full">
                  <ImageWithSkeleton
                    src={item.url}
                    alt={item.label}
                    objectFit="contain"
                    sizes="140px"
                    className="transition-transform duration-200 hover:scale-105"
                    containerClassName="rounded-xl"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
