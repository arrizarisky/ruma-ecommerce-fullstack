'use client';

import { useState } from 'react';
import {
  CheckCircleIcon,
  CloseIcon,
  SpinnerIcon,
  TagDiscountIcon,
} from '@/components/ui/RumaIcons';
import { formatRupiah } from '@/lib/formatters';
import type {
  AppliedPromoState,
  AvailablePromoVoucherDTO,
} from '@/types/promo';

interface PromoCodeSectionProps {
  subtotal: number;
  availablePromos: AvailablePromoVoucherDTO[];
  appliedPromo: AppliedPromoState | null;
  isValidating: boolean;
  errorMessage: string | null;
  disabled?: boolean;
  formatPrice?: (idr: number) => string;
  onApplyCode: (code: string) => void;
  onRemovePromo: () => void;
}

export function PromoCodeSection({
  subtotal,
  availablePromos,
  appliedPromo,
  isValidating,
  errorMessage,
  disabled = false,
  formatPrice = formatRupiah,
  onApplyCode,
  onRemovePromo,
}: PromoCodeSectionProps) {
  const [inputCode, setInputCode] = useState<string>(appliedPromo?.code ?? '');

  const handleSubmit = () => {
    if (disabled || isValidating) return;
    const cleaned = inputCode.trim().toUpperCase();
    setInputCode(cleaned);
    onApplyCode(cleaned);
  };

  const handleChipClick = (code: string) => {
    if (disabled || isValidating) return;
    setInputCode(code);
    onApplyCode(code);
  };

  const handleRemove = () => {
    setInputCode('');
    onRemovePromo();
  };

  return (
    <div className="p-4 rounded-2xl bg-white border border-[#E5E7EB]/80 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A241E]">
          <TagDiscountIcon className="w-4 h-4 text-[#DB9558] shrink-0" />
          <span>Kode Promo &amp; Voucher</span>
        </span>
        {appliedPromo && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857] text-[10px] font-bold">
            <CheckCircleIcon className="w-3 h-3 text-[#97A87A]" />
            <span>Aktif</span>
          </span>
        )}
      </div>

      {/* Input & Apply Button */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={inputCode}
          disabled={disabled || isValidating}
          maxLength={32}
          onChange={(e) =>
            setInputCode(e.target.value.toUpperCase().replace(/\s+/g, ''))
          }
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="Masukkan Kode Promo (contoh: RUMA25)"
          aria-label="Masukkan Kode Promo (contoh: RUMA25)"
          className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-[#FAFAF7] focus:bg-white focus:border-[#1A241E] focus:outline-none text-xs font-mono font-semibold text-[#1A241E] placeholder:font-sans placeholder:font-normal placeholder:text-[#9CA3AF] uppercase disabled:opacity-60"
        />

        <button
          type="button"
          disabled={disabled || isValidating || inputCode.trim().length === 0}
          onClick={handleSubmit}
          className="px-4 py-2 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
        >
          {isValidating ? (
            <>
              <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />
              <span>Cek...</span>
            </>
          ) : (
            <span>Terapkan</span>
          )}
        </button>
      </div>

      {/* Active Promo Banner with Remove Button */}
      {appliedPromo && (
        <div className="p-2.5 px-3 rounded-xl bg-[#ECFDF5] border border-[#D1FAE5] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircleIcon className="w-4 h-4 text-[#047857] shrink-0" />
            <div className="min-w-0">
              <div className="font-bold text-[#1A241E] truncate">
                <span className="font-mono text-[#047857]">
                  {appliedPromo.code}
                </span>{' '}
                · {appliedPromo.title}
              </div>
              <div className="text-[11px] font-semibold text-[#047857]">
                Hemat {formatPrice(appliedPromo.discountAmount)}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={disabled || isValidating}
            onClick={handleRemove}
            aria-label={`Hapus promo ${appliedPromo.code}`}
            title="Hapus promo"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#047857] hover:bg-white/80 hover:text-red-600 transition-colors cursor-pointer shrink-0 disabled:opacity-40"
          >
            <CloseIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Friendly Validation Error */}
      {errorMessage && (
        <p role="alert" className="text-[11px] font-semibold text-red-600">
          {errorMessage}
        </p>
      )}

      {/* Available Vouchers Chips */}
      {availablePromos.length > 0 && (
        <div className="pt-1 space-y-1.5">
          <p className="text-[11px] font-semibold text-[#6B7280]">
            Voucher Tersedia (klik untuk langsung pakai):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availablePromos.map((voucher) => {
              const isSelected = appliedPromo?.code === voucher.code;
              const belowMin =
                voucher.minPurchaseAmount > 0 &&
                subtotal < voucher.minPurchaseAmount;
              const discountLabel =
                voucher.discountType === 'percentage'
                  ? `Diskon ${voucher.discountValue}%`
                  : `Potongan ${formatPrice(voucher.discountValue)}`;

              return (
                <button
                  key={voucher.id}
                  type="button"
                  disabled={disabled || isValidating}
                  onClick={() => handleChipClick(voucher.code)}
                  title={voucher.description ?? voucher.title}
                  className={`text-left px-2.5 py-1.5 rounded-xl border text-[11px] transition-all cursor-pointer disabled:opacity-50 ${
                    isSelected
                      ? 'bg-[#1A241E] border-[#1A241E] text-white shadow-2xs'
                      : voucher.newUserOnly
                        ? 'bg-[#FCF9EA] border-[#FDE68A] hover:border-[#DB9558] text-[#1A241E]'
                        : 'bg-[#FAFAF7] border-[#E5E7EB] hover:border-[#1A241E] text-[#1A241E]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono font-extrabold">
                      {voucher.code}
                    </span>
                    <span
                      className={`font-semibold ${
                        isSelected ? 'text-[#DB9558]' : 'text-[#92400E]'
                      }`}
                    >
                      · {discountLabel}
                    </span>
                    {voucher.newUserOnly && (
                      <span
                        className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                          isSelected
                            ? 'bg-white/15 text-white'
                            : 'bg-[#DB9558] text-[#1A241E]'
                        }`}
                      >
                        Pengguna Baru
                      </span>
                    )}
                  </div>
                  {(voucher.minPurchaseAmount > 0 || voucher.newUserOnly) && (
                    <div
                      className={`text-[10px] mt-0.5 ${
                        isSelected ? 'text-white/80' : 'text-[#6B7280]'
                      }`}
                    >
                      {belowMin
                        ? `Min. belanja ${formatPrice(voucher.minPurchaseAmount)}`
                        : voucher.minPurchaseAmount > 0
                          ? `Min. ${formatPrice(voucher.minPurchaseAmount)}`
                          : 'Pesanan pertama ≤ 30 hari'}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
