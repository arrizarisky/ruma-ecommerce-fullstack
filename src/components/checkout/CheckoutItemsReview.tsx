'use client';

import {
  MinusIcon,
  PackageBoxIcon,
  PlusIcon,
  WrenchAssemblyIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDimensions, formatRupiah } from '@/lib/formatters';
import type { CartItemWithDetails } from '@/types/cart';

interface CheckoutItemsReviewProps {
  items: CartItemWithDetails[];
  mutatingVariantIds: string[];
  onToggleAssembly: (variantId: string, includeAssembly: boolean) => void;
  onChangeQuantity?: (variantId: string, quantity: number) => void;
}

export function CheckoutItemsReview({
  items,
  mutatingVariantIds,
  onToggleAssembly,
  onChangeQuantity,
}: CheckoutItemsReviewProps) {
  return (
    <section className="bg-white p-6 sm:p-8 rounded-2xl border border-[#F3F4F6] shadow-2xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F3F4F6]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#1A241E] tracking-tight flex items-center gap-2">
            <PackageBoxIcon className="w-5 h-5 text-[#DB9558]" />
            <span>2. Rincian Furnitur &amp; Jasa Perakitan</span>
          </h2>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Harga &amp; spesifikasi dimensi telah disesuaikan dengan katalog
            resmi RUMA.
          </p>
        </div>
        <span className="text-xs font-semibold text-[#4B5563] bg-[#F3F4F6] px-3 py-1 rounded-full">
          {items.length} varian
        </span>
      </div>

      <div className="divide-y divide-[#F3F4F6]">
        {items.map((item) => {
          const isMutating = mutatingVariantIds.includes(item.variantId);
          const stockShortage = item.stock <= 0 || item.quantity > item.stock;

          return (
            <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
              <div className="flex items-start gap-3.5">
                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl bg-[#F3F4F6] border border-[#F3F4F6] shrink-0 overflow-hidden relative">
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
                      <h3 className="text-sm font-bold text-[#1A241E] truncate">
                        {item.productName}
                      </h3>
                      <p className="text-xs text-[#6B7280] mt-0.5">
                        {item.colorName} ({item.materialName}) • Qty:{' '}
                        <span className="font-semibold text-[#1A241E]">
                          {item.quantity}
                        </span>
                      </p>
                      {onChangeQuantity && (
                        <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-[#FCFBF8] px-1 py-0.5">
                          <button
                            type="button"
                            disabled={isMutating || item.quantity <= 1}
                            onClick={() =>
                              onChangeQuantity(
                                item.variantId,
                                Math.max(1, item.quantity - 1)
                              )
                            }
                            aria-label={`Kurangi jumlah ${item.productName}`}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#1A241E] hover:bg-white transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                          >
                            <MinusIcon className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold text-[#1A241E] select-none">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={
                              isMutating ||
                              item.quantity >=
                                Math.min(20, Math.max(1, item.stock))
                            }
                            onClick={() =>
                              onChangeQuantity(
                                item.variantId,
                                Math.min(
                                  Math.min(20, Math.max(1, item.stock)),
                                  item.quantity + 1
                                )
                              )
                            }
                            aria-label={`Tambah jumlah ${item.productName}`}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#1A241E] hover:bg-white transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                          >
                            <PlusIcon className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-[#1A241E]">
                        {formatRupiah(item.lineSubtotal)}
                      </div>
                      <div className="text-[11px] text-[#9CA3AF]">
                        {formatRupiah(item.price)} / unit
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6B7280] font-mono">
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
                    <span className="font-semibold text-[#DB9558]">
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
                  <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-[#FCFBF8] hover:border-[#D1D5DB] cursor-pointer select-none text-xs">
                    <input
                      type="checkbox"
                      disabled={isMutating}
                      checked={item.includeAssembly}
                      onChange={(e) =>
                        onToggleAssembly(item.variantId, e.target.checked)
                      }
                      className="w-3.5 h-3.5 rounded border-[#D1D5DB] text-[#1A241E] accent-[#1A241E] cursor-pointer"
                    />
                    <WrenchAssemblyIcon className="w-3.5 h-3.5 text-[#97A87A] shrink-0" />
                    <span className="font-medium text-[#1A241E]">
                      Tambah Jasa Rakit Teknisi Resmi RUMA
                    </span>
                    <span className="font-bold text-[#97A87A]">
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
