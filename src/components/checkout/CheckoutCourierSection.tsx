'use client';

import {
  AlertInfoIcon,
  CheckIcon,
  RefreshIcon,
  ScaleCompareIcon,
  TruckDeliveryIcon,
} from '@/components/ui/RumaIcons';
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
    <section className="bg-white p-6 sm:p-8 rounded-2xl border border-[#F3F4F6] shadow-2xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F3F4F6]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#1A241E] tracking-tight flex items-center gap-2">
            <TruckDeliveryIcon className="w-5 h-5 text-[#DB9558]" />
            <span>3. Pilihan Ekspedisi Kargo Peti Kayu</span>
          </h2>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Tarif dihitung dari berat tertagih tertinggi (aktual vs volumetrik
            P×L×T/4000).
          </p>
        </div>

        {shippingResult && (
          <span className="text-xs font-semibold text-[#1A241E] bg-[#FCF9EA] border border-[#FDE68A] px-3 py-1 rounded-full">
            Tujuan: {shippingResult.destination.cityName}
          </span>
        )}
      </div>

      {shippingResult && (
        <div className="p-3.5 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#4B5563] font-medium">
            <ScaleCompareIcon className="w-4 h-4 text-[#97A87A] shrink-0" />
            <span>
              Aktual{' '}
              <strong className="text-[#1A241E]">
                {shippingResult.weight.totalActualWeightKg} kg
              </strong>{' '}
              vs Volumetrik{' '}
              <strong className="text-[#1A241E]">
                {shippingResult.weight.totalVolumetricWeightKg} kg
              </strong>
            </span>
          </div>
          <span className="font-bold text-[#1A241E]">
            Berat Tertagih: {shippingResult.weight.totalChargeableWeightKg} kg
          </span>
        </div>
      )}

      {!hasSelectedAddress ? (
        <div className="p-6 rounded-2xl border border-dashed border-[#E5E7EB] bg-[#FCFBF8] text-center text-xs text-[#6B7280]">
          Pilih atau tambahkan alamat pengiriman terlebih dahulu untuk memuat
          tarif kargo.
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 rounded-2xl border border-[#F3F4F6] bg-[#F3F4F6] animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="p-4 rounded-2xl border border-red-200 bg-red-50 flex flex-wrap items-center justify-between gap-3 text-xs text-red-700">
          <span className="flex items-center gap-2 font-medium">
            <AlertInfoIcon className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-red-200 text-red-700 font-semibold hover:bg-red-100 cursor-pointer"
          >
            <RefreshIcon className="w-3.5 h-3.5" />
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
                    ? 'border-[#1A241E] bg-[#FCFBF8] ring-1 ring-[#1A241E]'
                    : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-[#1A241E]">
                        {option.provider}
                      </div>
                      <div className="text-[11px] font-medium text-[#6B7280]">
                        {option.serviceName}
                      </div>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-[#1A241E] text-white flex items-center justify-center shrink-0">
                        <CheckIcon className="w-3 h-3" />
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-[#6B7280] mt-1.5 leading-relaxed line-clamp-2">
                    {option.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#F3F4F6] flex items-center justify-between gap-2 text-xs">
                  <div className="text-[#6B7280] text-[11px]">
                    <span>Est. {option.etd}</span>
                    <span className="mx-1">•</span>
                    <span>Tagih {option.billedWeightKg} kg</span>
                  </div>
                  <span className="font-extrabold text-[#1A241E] text-sm">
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
