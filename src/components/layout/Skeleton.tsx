import type { HTMLAttributes } from 'react';
export {
  ImageWithSkeleton,
  type ImageWithSkeletonProps,
} from './ImageWithSkeleton';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  className?: string;
  subtle?: boolean;
}

/**
 * Base atomic Skeleton component with modern shimmer sweep.
 */
export function Skeleton({
  className = '',
  subtle = false,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={`rounded-xl ${
        subtle ? 'shimmer-placeholder-subtle' : 'shimmer-placeholder'
      } ${className}`}
      aria-hidden="true"
      {...props}
    />
  );
}

/**
 * Modern smooth skeleton card matching the product catalog card dimensions.
 */
export function ProductCardSkeleton({ subtle = false }: { subtle?: boolean }) {
  return (
    <div className="bg-[#FCFBF8] rounded-2xl md:rounded-[24px] p-2.5 sm:p-4 border border-[#F3F4F6] flex flex-col justify-between relative select-none">
      {/* Upper Image Container Skeleton */}
      <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-white/80 p-3 mb-3.5 flex items-center justify-center">
        <div
          className={`w-full h-full rounded-xl ${
            subtle ? 'shimmer-placeholder-subtle' : 'shimmer-placeholder'
          }`}
        />

        <div className="absolute top-2.5 left-2.5 z-10">
          <div className="w-14 h-5 rounded-full bg-[#1A241E]/15 shimmer-placeholder" />
        </div>

        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
          <div className="w-7.5 h-7.5 rounded-full bg-white/90 shadow-xs shimmer-placeholder" />
          <div className="w-7.5 h-7.5 rounded-full bg-white/90 shadow-xs shimmer-placeholder" />
          <div className="w-7.5 h-7.5 rounded-full bg-white/90 shadow-xs shimmer-placeholder" />
        </div>
      </div>

      {/* Card Details Skeleton */}
      <div className="space-y-2 px-0.5 mt-1">
        <div className="flex items-center justify-between gap-2">
          <div className="w-20 h-3 rounded-md shimmer-placeholder-subtle" />
          <div className="w-10 h-3 rounded-md shimmer-placeholder-subtle" />
        </div>

        <div className="w-4/5 h-4.5 rounded-lg shimmer-placeholder" />

        <div className="pt-1.5 flex items-baseline gap-2">
          <div className="w-28 h-5 rounded-md shimmer-placeholder" />
          <div className="w-16 h-3.5 rounded-md shimmer-placeholder-subtle" />
        </div>

        <div className="pt-2 flex items-center gap-1.5 border-t border-[#F3F4F6]">
          <div className="w-16 h-3.5 rounded-md shimmer-placeholder-subtle" />
          <div className="w-12 h-3.5 rounded-md shimmer-placeholder-subtle" />
        </div>
      </div>
    </div>
  );
}

/**
 * Grid of ProductCardSkeletons for loading.tsx and filter transitions.
 */
export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:gap-7 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={`prod-skeleton-${index}`} />
      ))}
    </div>
  );
}

/**
 * Showcase skeleton for Product Detail Page.
 */
export function ProductShowcaseSkeleton() {
  return (
    <div className="space-y-4 select-none">
      <div className="relative rounded-3xl bg-[#FCFBF8] border border-[#F3F4F6] p-8 sm:p-12 min-h-[420px] sm:min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="w-4/5 h-3/4 max-h-[360px] rounded-2xl shimmer-placeholder" />
        <div className="absolute bottom-4 right-4 w-28 h-9 rounded-xl shimmer-placeholder-subtle" />
      </div>

      <div className="grid grid-cols-4 gap-3 sm:gap-4 mt-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={`thumb-skel-${i}`}
            className="aspect-square rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] p-2 overflow-hidden"
          >
            <div className="w-full h-full rounded-xl shimmer-placeholder-subtle" />
          </div>
        ))}
      </div>
    </div>
  );
}
