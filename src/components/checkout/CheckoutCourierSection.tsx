'use client';

import { AlertCircle, Check, RefreshCw, Scale, Truck } from 'lucide-react';
import { formatRupiah } from '@/lib/formatters';
import type {
  ShippingCalculationResult,
  ShippingQuoteOption,
} from '@/types/shipping';

interface CheckoutCourierSectionProps {
  hasSelectedAddress: boolean;
  isLoading: boolean;
  error: string | null;
  shippingResult: ShippingCalculationResult | null;
  selectedCourierCode: string | null;
  onSelectCourier: (option: ShippingQuoteOption) => void;
  onRetry: () => void;
}

export function CheckoutCourierSection({
  hasSelectedAddress,
  isLoading,
  error,
  shippingResult,
  selectedCourierCode,
  onSelectCourier,
  onRetry,
}: CheckoutCourierSectionProps) {
  return (
    <section className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200/80 shadow-2xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#1E3A2B]" />
            <span>3. Pilihan Ekspedisi Kargo Peti Kayu</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Tarif dihitung dari berat tertagih tertinggi (aktual vs volumetrik
            P×L×T/4000).
          </p>
        </div>

        {shippingResult && (
          <span className="text-xs font-semibold text-[#1E3A2B] bg-[#1E3A2B]/8 px-3 py-1 rounded-full">
            Tujuan: {shippingResult.destination.cityName}
          </span>
        )}
      </div>

      {shippingResult && (
        <div className="p-3.5 rounded-2xl bg-[#F9F9F9] border border-gray-200/70 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-gray-700 font-medium">
            <Scale className="w-4 h-4 text-[#7A907C] shrink-0" />
            <span>
              Aktual{' '}
              <strong className="text-gray-900">
                {shippingResult.weight.totalActualWeightKg} kg
              </strong>{' '}
              vs Volumetrik{' '}
              <strong className="text-gray-900">
                {shippingResult.weight.totalVolumetricWeightKg} kg
              </strong>
            </span>
          </div>
          <span className="font-bold text-[#1E3A2B]">
            Berat Tertagih: {shippingResult.weight.totalChargeableWeightKg} kg
          </span>
        </div>
      )}

      {!hasSelectedAddress ? (
        <div className="p-6 rounded-2xl border border-dashed border-gray-200 bg-gray-50 text-center text-xs text-gray-500">
          Pilih atau tambahkan alamat pengiriman terlebih dahulu untuk memuat
          tarif kargo.
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 rounded-2xl border border-gray-100 bg-gray-100 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="p-4 rounded-2xl border border-red-200 bg-red-50 flex flex-wrap items-center justify-between gap-3 text-xs text-red-700">
          <span className="flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-red-200 text-red-700 font-semibold hover:bg-red-100 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Hitung Ulang</span>
          </button>
        </div>
      ) : shippingResult && shippingResult.options.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {shippingResult.options.map((option) => {
            const isSelected = option.code === selectedCourierCode;
            return (
              <button
                key={option.code}
                type="button"
                id={`checkout-courier-${option.code}`}
                onClick={() => onSelectCourier(option)}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? 'border-[#1E3A2B] bg-[#1E3A2B]/5 ring-1 ring-[#1E3A2B]'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-gray-900">
                        {option.provider}
                      </div>
                      <div className="text-[11px] font-medium text-gray-500">
                        {option.serviceName}
                      </div>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-[#1E3A2B] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed line-clamp-2">
                    {option.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2 text-xs">
                  <div className="text-gray-500 text-[11px]">
                    <span>Est. {option.etd}</span>
                    <span className="mx-1">•</span>
                    <span>Tagih {option.billedWeightKg} kg</span>
                  </div>
                  <span className="font-extrabold text-[#1E3A2B] text-sm">
                    {formatRupiah(option.cost)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
