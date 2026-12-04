'use client';

import { Box, Download, Ruler, Truck, Wrench } from 'lucide-react';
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
    <div className="bg-[#F8F9FA] p-4 rounded-2xl border border-gray-200/80 space-y-3">
      <div className="flex items-center justify-between text-xs font-bold text-gray-900">
        <span className="flex items-center gap-1.5">
          <Box className="w-4 h-4 text-[#1E3A2B]" />
          <span>Dimensi &amp; Estimasi Kargo Volumetrik</span>
        </span>
        <span className="text-[11px] text-[#1E3A2B] font-semibold">
          Varian {variant.colorName}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="p-2 rounded-xl bg-white border border-gray-100">
          <div className="text-[10px] text-gray-500">Panjang (P)</div>
          <div className="font-bold text-gray-900 font-mono">
            {variant.lengthCm} cm
          </div>
        </div>
        <div className="p-2 rounded-xl bg-white border border-gray-100">
          <div className="text-[10px] text-gray-500">Lebar (L)</div>
          <div className="font-bold text-gray-900 font-mono">
            {variant.widthCm} cm
          </div>
        </div>
        <div className="p-2 rounded-xl bg-white border border-gray-100">
          <div className="text-[10px] text-gray-500">Tinggi (T)</div>
          <div className="font-bold text-gray-900 font-mono">
            {variant.heightCm} cm
          </div>
        </div>
      </div>

      {product.compactDimensions && (
        <div className="p-2.5 rounded-xl bg-[#7A907C]/10 text-xs flex flex-wrap items-center justify-between gap-2 text-gray-900">
          <span>
            Mode Ringkas:{' '}
            <strong className="font-mono">
              {formatDimensions(product.compactDimensions)}
            </strong>
          </span>
          {product.compactDimensions.description && (
            <span className="text-[11px] font-semibold text-[#1E3A2B]">
              {product.compactDimensions.description}
            </span>
          )}
        </div>
      )}

      <div className="pt-2 border-t border-gray-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-600">
        <span className="inline-flex items-center gap-1.5">
          <Truck className="w-3.5 h-3.5 text-[#C27A62]" />
          <span>
            Aktual: <strong>{actualWeightKg} kg</strong> • Volumetrik:{' '}
            <strong>{volumetricWeightKg} kg</strong>
          </span>
        </span>
        <span className="font-bold text-gray-900 bg-white px-2 py-0.5 rounded-md border border-gray-200">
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
      <div className="max-w-4xl mx-auto space-y-6 text-gray-600 leading-relaxed text-sm sm:text-base font-normal">
        <p>{product.description}</p>
        {product.tagline && (
          <p className="text-gray-700 font-medium">{product.tagline}</p>
        )}

        {product.features.length > 0 && (
          <ul className="space-y-3.5 pt-2">
            {product.features.map((feat, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm sm:text-base text-gray-700"
              >
                <svg
                  className="w-4 h-4 shrink-0 mt-1"
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle cx="8" cy="8" r="7" fill="#1E3A2B" />
                  <path
                    d="M8 1C4.13401 1 1 4.13401 1 8C1 11.866 4.13401 15 8 15V1Z"
                    fill="#F6A925"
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
      <div className="bg-[#F8F9FA] rounded-3xl border border-gray-100 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-gray-200/60">
          <div className="flex items-center gap-2.5 text-gray-900 font-bold text-base">
            <Ruler className="w-5 h-5 text-[#1E3A2B]" />
            <span>Spesifikasi Lengkap &amp; Informasi Teknis</span>
          </div>
          <span className="text-xs font-mono text-gray-500">{variant.sku}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="flex justify-between py-2 border-b border-gray-200/60">
            <span className="text-gray-500">Dimensi Varian (P × L × T):</span>
            <strong className="font-mono text-gray-900">
              {variant.lengthCm} × {variant.widthCm} × {variant.heightCm} cm
            </strong>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200/60">
            <span className="text-gray-500">Luas Lantai Terpakai:</span>
            <strong className="text-[#1E3A2B]">
              {((variant.lengthCm * variant.widthCm) / 10000).toFixed(2)} m²
            </strong>
          </div>
          {product.compactDimensions && (
            <div className="flex justify-between py-2 border-b border-gray-200/60">
              <span className="text-gray-500">Saat Terlipat / Compact:</span>
              <strong className="font-mono text-[#1E3A2B]">
                {product.compactDimensions.length} ×{' '}
                {product.compactDimensions.width} ×{' '}
                {product.compactDimensions.height} cm
              </strong>
            </div>
          )}
          <div className="flex justify-between py-2 border-b border-gray-200/60">
            <span className="text-gray-500">Kapasitas Beban Maksimal:</span>
            <strong className="text-gray-900">
              {product.weightCapacityKg ? `${product.weightCapacityKg} kg` : '—'}
            </strong>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200/60">
            <span className="text-gray-500">Berat Aktual:</span>
            <strong className="text-gray-900">{actualWeightKg} kg</strong>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200/60">
            <span className="text-gray-500">
              Berat Volumetrik &amp; Tertagih ({quantity}×):
            </span>
            <strong className="text-gray-900">
              {volumetricWeightKg} kg → {chargeableWeightKg} kg
            </strong>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200/60">
            <span className="text-gray-500">Tingkat Perakitan:</span>
            <strong className="text-gray-900">
              {product.assemblyDifficulty ?? 'Mudah'}
            </strong>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-200/60">
            <span className="text-gray-500">Material Varian &amp; Utama:</span>
            <strong className="text-gray-900 text-right">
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
            <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
              <Wrench className="w-4 h-4 text-[#1E3A2B]" />
              <span>Panduan Ringkas Langkah Perakitan</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {product.assemblySteps.map((step) => (
                <div
                  key={step.step}
                  className="p-3.5 rounded-2xl bg-white border border-gray-200/80 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-[#7A907C] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {step.step}
                  </span>
                  <div>
                    <div className="text-xs font-bold text-gray-900">
                      {step.title}
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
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
            <span className="text-xs text-gray-500">
              Butuh petunjuk perakitan mandiri? Unduh buku panduan resmi Ruma.
            </span>
            <a
              href={product.assemblyManualUrl}
              target="_blank"
              rel="noreferrer"
              className="py-2 px-4 rounded-xl bg-white border border-gray-200 hover:border-[#1E3A2B] text-gray-900 text-xs font-semibold flex items-center gap-2 shadow-2xs transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#1E3A2B]" />
              <span>Download Panduan Perakitan (PDF)</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
