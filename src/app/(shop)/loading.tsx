import { ProductGridSkeleton, Skeleton } from '@/components/layout/Skeleton';

export default function ShopLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14 space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" subtle />
      </div>
      <ProductGridSkeleton count={6} />
    </div>
  );
}
