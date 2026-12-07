'use client';

import dynamic from 'next/dynamic';
import type { CatalogProduct, UserMoodboard } from '@/types/catalog';

function MoodboardWorkspaceSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 md:px-8 lg:px-12 py-4 sm:py-6 space-y-4 sm:space-y-5 select-none">
      <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-[#F3F4F6] space-y-3">
        <div className="w-48 h-5 rounded-full shimmer-placeholder" />
        <div className="w-80 max-w-full h-7 rounded-xl shimmer-placeholder" />
        <div className="w-full max-w-xl h-4 rounded-lg shimmer-placeholder-subtle" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] gap-4 sm:gap-5 xl:gap-6">
        <div className="h-[520px] sm:h-[640px] lg:h-[720px] rounded-2xl sm:rounded-3xl shimmer-placeholder" />
        <div className="h-[520px] sm:h-[640px] lg:h-[720px] rounded-2xl sm:rounded-3xl shimmer-placeholder-subtle" />
      </div>
    </div>
  );
}

const LazyMoodboardCanvas = dynamic(
  () => import('./MoodboardCanvas').then((mod) => mod.MoodboardCanvas),
  {
    ssr: false,
    loading: () => <MoodboardWorkspaceSkeleton />,
  }
);

interface MoodboardClientLoaderProps {
  products: CatalogProduct[];
  initialMoodboards: UserMoodboard[];
  isAuthenticated: boolean;
  preselectedProductSlug?: string;
  preselectedVariantSku?: string;
}

export function MoodboardClientLoader(props: MoodboardClientLoaderProps) {
  return <LazyMoodboardCanvas {...props} />;
}
