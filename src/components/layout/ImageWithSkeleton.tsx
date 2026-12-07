'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Image as ImageIcon } from 'lucide-react';
import { isNextConfiguredImageSrc } from '@/lib/image-src';

export interface ImageWithSkeletonProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
  sizes?: string;
  priority?: boolean;
  preload?: boolean;
}

const OBJECT_FIT_CLASS: Record<
  NonNullable<ImageWithSkeletonProps['objectFit']>,
  string
> = {
  contain: 'object-contain',
  cover: 'object-cover',
  fill: 'object-fill',
  none: 'object-none',
  'scale-down': 'object-scale-down',
};

/**
 * Next.js `Image` wrapper with smooth shimmer placeholder while loading.
 */
export function ImageWithSkeleton({
  src,
  alt,
  className = '',
  containerClassName = '',
  objectFit = 'contain',
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  preload,
}: ImageWithSkeletonProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [errorSrc, setErrorSrc] = useState<string | null>(null);

  const isLoaded = loadedSrc === src;
  const hasError = errorSrc === src;
  const shouldPreload = preload ?? priority;
  const canOptimize = isNextConfiguredImageSrc(src);

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${containerClassName}`}
    >
      {!isLoaded && !hasError && (
        <div
          className="absolute inset-0 w-full h-full shimmer-placeholder z-0 transition-opacity duration-300 pointer-events-none rounded-[inherit]"
          aria-hidden="true"
        />
      )}

      {hasError ? (
        <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-[#F3F4F6] text-[#9CA3AF] p-2 text-center rounded-[inherit]">
          <ImageIcon className="w-6 h-6 sm:w-8 sm:h-8 stroke-1 text-[#9CA3AF] mb-1" />
          <span className="text-[10px] sm:text-xs text-[#9CA3AF]">
            Ruma Furniture
          </span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized={!canOptimize}
          sizes={sizes}
          preload={shouldPreload}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setErrorSrc(src)}
          className={`${OBJECT_FIT_CLASS[objectFit]} transition-opacity duration-400 ease-out ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
    </div>
  );
}
