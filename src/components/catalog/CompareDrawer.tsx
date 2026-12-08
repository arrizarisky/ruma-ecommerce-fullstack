'use client';

import Link from 'next/link';
import {
  ArrowRightIcon,
  CloseIcon,
  ScaleCompareIcon,
  TrashDeleteIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import {
  calculateMonthlyInstallment,
  calculateVolumetricWeight,
  formatDimensions,
  formatRupiah,
} from '@/lib/formatters';
import type { CatalogProduct } from '@/types/catalog';

interface CompareDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  comparedProducts: CatalogProduct[];
  onRemoveProduct: (productId: string) => void;
  onClearAll: () => void;
}

export function CompareDrawer({
  isOpen,
  onClose,
  comparedProducts,
  onRemoveProduct,
  onClearAll,
}: CompareDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Komparasi Spesifikasi Produk"
    >
      <div
        className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#F3F4F6] flex items-center justify-between bg-[#FCFBF8]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#1A241E] text-white flex items-center justify-center">
              <ScaleCompareIcon className="w-4 h-4 text-[#DB9558]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A241E]">
                Komparasi Spesifikasi Side-by-Side
              </h2>
              <p className="text-xs text-[#6B7280]">
                {comparedProducts.length === 0
                  ? 'Belum ada produk yang dipilih untuk dibandingkan'
                  : `Membandingkan ${comparedProducts.length} produk pilihan Anda`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {comparedProducts.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs text-[#DC2626] hover:underline flex items-center gap-1 font-medium cursor-pointer"
              >
                <TrashDeleteIcon className="w-3.5 h-3.5" />
                <span>Hapus Semua</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Komparasi"
              className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#1A241E] transition-colors cursor-pointer"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Table */}
        {comparedProducts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <ScaleCompareIcon className="w-12 h-12 text-[#D1D5DB] mx-auto" />
            <div className="text-sm font-bold text-[#1A241E]">
              Daftar Komparasi Masih Kosong
            </div>
            <p className="text-xs text-[#6B7280] max-w-sm mx-auto">
              Centang kotak <strong>&ldquo;Bandingkan&rdquo;</strong> pada kartu
              produk katalog untuk melihat perbandingan dimensi, bahan, dan bobot
              secara berdampingan.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#1A241E] text-white text-xs font-semibold hover:bg-[#1A241E]/90 transition-colors cursor-pointer"
            >
              Kembali ke Katalog
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-auto p-4 sm:p-6">
            <div className="min-w-[600px] border border-[#F3F4F6] rounded-xl overflow-hidden text-xs">
              {/* Product Header Row */}
              <div className="grid grid-cols-4 bg-[#FCFBF8] border-b border-[#F3F4F6] divide-x divide-[#F3F4F6]">
                <div className="p-3.5 font-bold text-[#6B7280] flex items-center">
                  Parameter
                </div>
                {comparedProducts.map((prod) => (
                  <div
                    key={`compare-header-${prod.id}`}
                    className="p-3.5 flex flex-col justify-between relative group"
                  >
                    <button
                      type="button"
                      onClick={() => onRemoveProduct(prod.id)}
                      className="absolute top-2 right-2 z-10 p-1 rounded-full bg-white shadow-xs text-[#6B7280] hover:text-[#DC2626] transition-colors cursor-pointer"
                      title="Hapus dari komparasi"
                      aria-label={`Hapus ${prod.name} dari komparasi`}
                    >
                      <CloseIcon className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-full aspect-4/3 rounded-lg overflow-hidden bg-white mb-2 border border-[#F3F4F6] relative">
                      <ImageWithSkeleton
                        src={prod.defaultVariant.imageUrl}
                        alt={prod.name}
                        objectFit="cover"
                        sizes="(max-width: 768px) 45vw, 240px"
                      />
                    </div>
                    <div className="font-bold text-[#1A241E] line-clamp-1 mb-1">
                      {prod.name}
                    </div>
                    <div className="font-bold text-[#DB9558] text-sm">
                      {formatRupiah(prod.defaultVariant.price)}
                    </div>
                    <Link
                      href={`/products/${prod.slug}`}
                      onClick={onClose}
                      className="mt-2.5 py-1.5 px-3 rounded-lg bg-[#1A241E] text-white text-[11px] font-semibold hover:bg-[#1A241E]/90 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <span>Lihat Detail</span>
                      <ArrowRightIcon className="w-3 h-3 text-[#DB9558]" />
                    </Link>
                  </div>
                ))}
                {Array.from({ length: 3 - comparedProducts.length }).map(
                  (_, idx) => (
                    <div
                      key={`empty-${idx}`}
                      className="p-6 text-center text-[#9CA3AF] flex flex-col items-center justify-center bg-[#FAFAF7]"
                    >
                      <span className="text-xs">
                        + Pilih produk lagi untuk dibandingkan
                      </span>
                    </div>
                  )
                )}
              </div>

              {/* Rows */}
              <div className="divide-y divide-[#F3F4F6]">
                {/* Dimensi Utama */}
                <div className="grid grid-cols-4 divide-x divide-[#F3F4F6] py-2.5 bg-white">
                  <div className="px-3.5 font-bold text-[#4B5563]">
                    Dimensi Utama (P × L × T)
                  </div>
                  {comparedProducts.map((p) => (
                    <div
                      key={`compare-dim-${p.id}`}
                      className="px-3.5 font-mono font-semibold text-[#1A241E]"
                    >
                      {formatDimensions(p.dimensions)}
                    </div>
                  ))}
                </div>

                {/* Dimensi Terlipat */}
                <div className="grid grid-cols-4 divide-x divide-[#F3F4F6] py-2.5 bg-[#FCFBF8]">
                  <div className="px-3.5 font-bold text-[#4B5563]">
                    Dimensi Terlipat / Compact
                  </div>
                  {comparedProducts.map((p) => (
                    <div
                      key={`compare-compact-${p.id}`}
                      className="px-3.5 text-[#97A87A] font-semibold"
                    >
                      {p.compactDimensions
                        ? formatDimensions(p.compactDimensions)
                        : 'Desain Statis'}
                    </div>
                  ))}
                </div>

                {/* Berat Bersih vs Volumetrik Kargo */}
                <div className="grid grid-cols-4 divide-x divide-[#F3F4F6] py-2.5 bg-white">
                  <div className="px-3.5 font-bold text-[#4B5563]">
                    Berat Aktual &amp; Volumetrik
                  </div>
                  {comparedProducts.map((p) => {
                    const vol = calculateVolumetricWeight(
                      p.dimensions.length,
                      p.dimensions.width,
                      p.dimensions.height
                    );
                    return (
                      <div
                        key={`compare-weight-${p.id}`}
                        className="px-3.5 space-y-0.5 text-[#1A241E]"
                      >
                        <div>
                          Aktif: <strong>{p.weightKg} kg</strong>
                        </div>
                        <div className="text-[11px] text-[#6B7280]">
                          Volumetrik kargo: {vol} kg
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Kapasitas Beban */}
                <div className="grid grid-cols-4 divide-x divide-[#F3F4F6] py-2.5 bg-[#FCFBF8]">
                  <div className="px-3.5 font-bold text-[#4B5563]">
                    Kapasitas Beban Maksimal
                  </div>
                  {comparedProducts.map((p) => (
                    <div
                      key={`compare-capacity-${p.id}`}
                      className="px-3.5 font-bold text-[#1A241E]"
                    >
                      {p.weightCapacityKg ? `${p.weightCapacityKg} kg` : '—'}
                    </div>
                  ))}
                </div>

                {/* Bahan & Rangka */}
                <div className="grid grid-cols-4 divide-x divide-[#F3F4F6] py-2.5 bg-white">
                  <div className="px-3.5 font-bold text-[#4B5563]">
                    Material Bahan Utama
                  </div>
                  {comparedProducts.map((p) => (
                    <div
                      key={`compare-materials-${p.id}`}
                      className="px-3.5 text-[11px] text-[#4B5563] leading-relaxed"
                    >
                      {p.materials.join(', ') || p.defaultVariant.materialName}
                    </div>
                  ))}
                </div>

                {/* Perakitan & Jasa Rakit */}
                <div className="grid grid-cols-4 divide-x divide-[#F3F4F6] py-2.5 bg-[#FCFBF8]">
                  <div className="px-3.5 font-bold text-[#4B5563]">
                    Tingkat Rakit &amp; Jasa
                  </div>
                  {comparedProducts.map((p) => (
                    <div
                      key={`compare-assembly-${p.id}`}
                      className="px-3.5 space-y-1"
                    >
                      <div className="text-[#1A241E] font-semibold">
                        {p.assemblyDifficulty ?? 'Siap Pakai'}
                      </div>
                      <div className="text-[11px] text-[#97A87A]">
                        {p.assemblyAvailable && p.assemblyFee > 0
                          ? `Jasa rakit: +${formatRupiah(p.assemblyFee)}`
                          : 'Tanpa perlu perakitan'}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cicilan PayLater */}
                <div className="grid grid-cols-4 divide-x divide-[#F3F4F6] py-2.5 bg-white">
                  <div className="px-3.5 font-bold text-[#4B5563]">
                    Simulasi Cicilan 6 Bulan
                  </div>
                  {comparedProducts.map((p) => (
                    <div
                      key={`compare-installment-${p.id}`}
                      className="px-3.5 font-semibold text-[#97A87A]"
                    >
                      {formatRupiah(
                        calculateMonthlyInstallment(p.defaultVariant.price, 6)
                      )}
                      /bln
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 border-t border-[#F3F4F6] bg-[#FCFBF8] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#1A241E] text-white text-xs font-semibold hover:bg-[#1A241E]/90 transition-colors cursor-pointer"
          >
            Tutup Komparasi
          </button>
        </div>
      </div>
    </div>
  );
}
