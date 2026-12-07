'use client';

import dynamic from 'next/dynamic';
import type { CatalogProduct, UserMoodboard } from '@/types/catalog';

function MoodboardWorkspaceSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-8 select-none">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#F3F4F6] space-y-4">
        <div className="w-48 h-6 rounded-full shimmer-placeholder" />
        <div className="w-80 h-8 rounded-xl shimmer-placeholder" />
        <div className="w-full max-w-xl h-4 rounded-lg shimmer-placeholder-subtle" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 h-[600px] rounded-3xl shimmer-placeholder" />
        <div className="lg:col-span-4 h-[600px] rounded-3xl shimmer-placeholder-subtle" />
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
