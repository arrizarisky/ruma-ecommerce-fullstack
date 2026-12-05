'use client';

import { Package, Wrench } from 'lucide-react';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDimensions, formatRupiah } from '@/lib/formatters';
import type { CartItemWithDetails } from '@/types/cart';

interface CheckoutItemsReviewProps {
  items: CartItemWithDetails[];
  mutatingVariantIds: string[];
  onToggleAssembly: (variantId: string, includeAssembly: boolean) => void;
}

export function CheckoutItemsReview({
  items,
  mutatingVariantIds,
  onToggleAssembly,
}: CheckoutItemsReviewProps) {
  return (
    <section className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200/80 shadow-2xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Package className="w-5 h-5 text-[#1E3A2B]" />
            <span>2. Rincian Furnitur &amp; Jasa Perakitan</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Harga &amp; dimensi divalidasi langsung dari database PostgreSQL.
          </p>
        </div>
        <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
          {items.length} varian
        </span>
      </div>

      <div className="divide-y divide-gray-100">
        {items.map((item) => {
          const isMutating = mutatingVariantIds.includes(item.variantId);
          const stockShortage = item.stock <= 0 || item.quantity > item.stock;

          return (
            <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
              <div className="flex items-start gap-3.5">
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl bg-[#F6F7F9] border border-gray-100 shrink-0 overflow-hidden relative">
                  <ImageWithSkeleton
                    src={item.imageUrl}
                    alt={item.productName}
                    objectFit="cover"
                    sizes="72px"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-gray-900 truncate">
                        {item.productName}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {item.colorName} ({item.materialName}) • Qty:{' '}
                        <span className="font-semibold text-gray-800">
                          {item.quantity}
                        </span>
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-gray-900">
                        {formatRupiah(item.lineSubtotal)}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        {formatRupiah(item.price)} / unit
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 font-mono">
                    <span>
                      {formatDimensions({
                        length: item.lengthCm,
                        width: item.widthCm,
                        height: item.heightCm,
                      })}
                    </span>
                    <span>•</span>
                    <span>Aktual {item.actualWeightKg} kg/unit</span>
                    <span>•</span>
                    <span>Volumetrik {item.volumetricWeightKg} kg/unit</span>
                    <span>•</span>
                    <span className="font-semibold text-[#1E3A2B]">
                      Tertagih {item.lineChargeableWeightKg} kg
                    </span>
                  </div>

                  {stockShortage && (
                    <p className="mt-1.5 text-xs font-semibold text-red-600">
                      {item.stock <= 0
                        ? 'Stok varian ini habis. Hapus dari keranjang untuk melanjutkan.'
                        : `Stok tersisa ${item.stock} unit — sesuaikan jumlah di keranjang.`}
                    </p>
                  )}
                </div>
              </div>

              {item.assemblyAvailable && (
                <div className="pl-0 sm:pl-[86px]">
                  <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-[#FAFAFA] hover:border-gray-300 cursor-pointer select-none text-xs">
                    <input
                      type="checkbox"
                      disabled={isMutating}
                      checked={item.includeAssembly}
                      onChange={(e) =>
                        onToggleAssembly(item.variantId, e.target.checked)
                      }
                      className="w-3.5 h-3.5 rounded border-gray-300 text-[#1E3A2B] accent-[#1E3A2B] cursor-pointer"
                    />
                    <Wrench className="w-3.5 h-3.5 text-[#1E3A2B] shrink-0" />
                    <span className="font-medium text-gray-800">
                      Tambah Jasa Rakit Teknisi Resmi RUMA
                    </span>
                    <span className="font-bold text-[#1E3A2B]">
                      (+{formatRupiah(item.assemblyFee)}/unit)
                    </span>
                  </label>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
