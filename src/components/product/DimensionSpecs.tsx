'use client';

import {
  DownloadIcon,
  PackageBoxIcon,
  RulerDimensionIcon,
  TruckDeliveryIcon,
  WrenchAssemblyIcon,
} from '@/components/ui/RumaIcons';
import {
  calculateVolumetricWeight,
  formatDimensions,
} from '@/lib/formatters';
import type { CatalogProduct, CatalogVariant } from '@/types/catalog';

interface DimensionSummaryCardProps {
  product: CatalogProduct;
  variant: CatalogVariant;
  quantity: number;
}

export function DimensionSummaryCard({
  product,
  variant,
  quantity,
}: DimensionSummaryCardProps) {
  const actualWeightKg = Math.round((variant.weightGram / 1000) * 10) / 10;
  const volumetricWeightKg = calculateVolumetricWeight(
    variant.lengthCm,
    variant.widthCm,
    variant.heightCm
  );
  const rawChargeablePerUnit = Math.ceil(
    Math.max(variant.weightGram / 1000, (variant.lengthCm * variant.widthCm * variant.heightCm) / 4000)
  );
  const totalChargeableWeightKg = rawChargeablePerUnit * quantity;

  return (
    <div className="bg-[#FCFBF8] p-4 rounded-2xl border border-[#F3F4F6] space-y-3">
      <div className="flex items-center justify-between text-xs font-bold text-[#1A241E]">
        <span className="flex items-center gap-1.5">
          <PackageBoxIcon className="w-4 h-4 text-[#DB9558]" />
          <span>Dimensi &amp; Estimasi Kargo Volumetrik</span>
        </span>
        <span className="text-[11px] text-[#DB9558] font-semibold">
          Varian {variant.colorName}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="p-2 rounded-xl bg-white border border-[#F3F4F6]">
          <div className="text-[10px] text-[#6B7280]">Panjang (P)</div>
          <div className="font-bold text-[#1A241E] font-mono">
            {variant.lengthCm} cm
          </div>
        </div>
        <div className="p-2 rounded-xl bg-white border border-[#F3F4F6]">
          <div className="text-[10px] text-[#6B7280]">Lebar (L)</div>
          <div className="font-bold text-[#1A241E] font-mono">
            {variant.widthCm} cm
          </div>
        </div>
        <div className="p-2 rounded-xl bg-white border border-[#F3F4F6]">
          <div className="text-[10px] text-[#6B7280]">Tinggi (T)</div>
          <div className="font-bold text-[#1A241E] font-mono">
            {variant.heightCm} cm
          </div>
        </div>
      </div>

      {product.compactDimensions && (
        <div className="p-2.5 rounded-xl bg-[#ECFDF5] border border-[#D1FAE5] text-xs flex flex-wrap items-center justify-between gap-2 text-[#1A241E]">
          <span>
            Mode Ringkas:{' '}
            <strong className="font-mono">
              {formatDimensions(product.compactDimensions)}
            </strong>
          </span>
          {product.compactDimensions.description && (
            <span className="text-[11px] font-semibold text-[#047857]">
              {product.compactDimensions.description}
            </span>
          )}
        </div>
      )}

      <div className="pt-2 border-t border-[#F3F4F6] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5563]">
        <span className="inline-flex items-center gap-1.5">
          <TruckDeliveryIcon className="w-3.5 h-3.5 text-[#DB9558]" />
          <span>
            Aktual: <strong>{actualWeightKg} kg</strong> • Volumetrik:{' '}
            <strong>{volumetricWeightKg} kg</strong>
          </span>
        </span>
        <span className="font-bold text-[#1A241E] bg-[#FCF9EA] px-2 py-0.5 rounded-md border border-[#FDE68A]">
          Berat Tertagih ({quantity}×): {totalChargeableWeightKg} kg
        </span>
      </div>
    </div>
  );
}

interface DimensionSpecsTabsProps {
  product: CatalogProduct;
  variant: CatalogVariant;
  quantity: number;
  activeTab: 'description' | 'additional';
}

export function DimensionSpecs({
  product,
  variant,
  quantity,
  activeTab,
}: DimensionSpecsTabsProps) {
  const actualWeightKg = Math.round((variant.weightGram / 1000) * 10) / 10;
  const volumetricWeightKg = calculateVolumetricWeight(
    variant.lengthCm,
    variant.widthCm,
    variant.heightCm
  );
  const chargeableWeightKg =
    Math.ceil(
      Math.max(
        variant.weightGram / 1000,
        (variant.lengthCm * variant.widthCm * variant.heightCm) / 4000
      )
    ) * quantity;

  if (activeTab === 'description') {
    return (
      <div className="max-w-4xl mx-auto space-y-6 text-[#4B5563] leading-relaxed text-sm sm:text-base font-normal">
        <p>{product.description}</p>
        {product.tagline && (
          <p className="text-[#1A241E] font-medium">{product.tagline}</p>
        )}

        {product.features.length > 0 && (
          <ul className="space-y-3.5 pt-2">
            {product.features.map((feat, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm sm:text-base text-[#4B5563]"
              >
                <svg
                  className="w-4 h-4 shrink-0 mt-1"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle cx="8" cy="8" r="7" fill="#1A241E" />
                  <path
                    d="M8 1C4.13401 1 1 4.13401 1 8C1 11.866 4.13401 15 8 15V1Z"
                    fill="#DB9558"
                  />
                </svg>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-[#FCFBF8] rounded-3xl border border-[#F3F4F6] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2.5 text-[#1A241E] font-bold text-base">
            <RulerDimensionIcon className="w-5 h-5 text-[#DB9558]" />
            <span>Spesifikasi Lengkap &amp; Informasi Teknis</span>
          </div>
          <span className="text-xs font-mono text-[#6B7280]">{variant.sku}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="flex justify-between py-2 border-b border-[#F3F4F6]">
            <span className="text-[#6B7280]">Dimensi Varian (P × L × T):</span>
            <strong className="font-mono text-[#1A241E]">
              {variant.lengthCm} × {variant.widthCm} × {variant.heightCm} cm
            </strong>
          </div>
          <div className="flex justify-between py-2 border-b border-[#F3F4F6]">
            <span className="text-[#6B7280]">Luas Lantai Terpakai:</span>
            <strong className="text-[#DB9558]">
              {((variant.lengthCm * variant.widthCm) / 10000).toFixed(2)} m²
            </strong>
          </div>
          {product.compactDimensions && (
            <div className="flex justify-between py-2 border-b border-[#F3F4F6]">
              <span className="text-[#6B7280]">Saat Terlipat / Compact:</span>
              <strong className="font-mono text-[#97A87A]">
                {product.compactDimensions.length} ×{' '}
                {product.compactDimensions.width} ×{' '}
                {product.compactDimensions.height} cm
              </strong>
            </div>
          )}
          <div className="flex justify-between py-2 border-b border-[#F3F4F6]">
            <span className="text-[#6B7280]">Kapasitas Beban Maksimal:</span>
            <strong className="text-[#1A241E]">
              {product.weightCapacityKg ? `${product.weightCapacityKg} kg` : '—'}
            </strong>
          </div>
          <div className="flex justify-between py-2 border-b border-[#F3F4F6]">
            <span className="text-[#6B7280]">Berat Aktual:</span>
            <strong className="text-[#1A241E]">{actualWeightKg} kg</strong>
          </div>
          <div className="flex justify-between py-2 border-b border-[#F3F4F6]">
            <span className="text-[#6B7280]">
              Berat Volumetrik &amp; Tertagih ({quantity}×):
            </span>
            <strong className="text-[#1A241E]">
              {volumetricWeightKg} kg → {chargeableWeightKg} kg
            </strong>
          </div>
          <div className="flex justify-between py-2 border-b border-[#F3F4F6]">
            <span className="text-[#6B7280]">Tingkat Perakitan:</span>
            <strong className="text-[#1A241E]">
              {product.assemblyDifficulty ?? 'Mudah'}
            </strong>
          </div>
          <div className="flex justify-between py-2 border-b border-[#F3F4F6]">
            <span className="text-[#6B7280]">Material Varian &amp; Utama:</span>
            <strong className="text-[#1A241E] text-right">
              {variant.materialName}
              {product.materials.length > 0
                ? ` (${product.materials.join(', ')})`
                : ''}
            </strong>
          </div>
        </div>

        {/* Assembly Steps */}
        {product.assemblySteps.length > 0 && (
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1A241E]">
              <WrenchAssemblyIcon className="w-4 h-4 text-[#97A87A]" />
              <span>Panduan Ringkas Langkah Perakitan</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {product.assemblySteps.map((step) => (
                <div
                  key={step.step}
                  className="p-3.5 rounded-2xl bg-white border border-[#F3F4F6] flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-[#DB9558] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {step.step}
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[#1A241E]">
                      {step.title}
                    </div>
                    <p className="text-[11px] text-[#6B7280] mt-0.5 leading-relaxed">
                      {step.instruction}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {product.assemblyManualUrl && (
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#6B7280]">
              Butuh petunjuk perakitan mandiri? Unduh buku panduan resmi Ruma.
            </span>
            <a
              href={product.assemblyManualUrl}
              target="_blank"
              rel="noreferrer"
              className="py-2 px-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#DB9558] text-[#1A241E] text-xs font-semibold flex items-center gap-2 shadow-2xs transition-colors"
            >
              <DownloadIcon className="w-3.5 h-3.5 text-[#DB9558]" />
              <span>Download Panduan Perakitan (PDF)</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
