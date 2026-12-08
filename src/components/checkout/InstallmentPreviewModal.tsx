'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CalculatorIcon,
  CheckCircleIcon,
  CloseIcon,
  CreditCardIcon,
  InfoCircleIcon,
  ShieldWarrantyIcon,
  SparkleBadgeIcon,
} from '@/components/ui/RumaIcons';
import {
  calculateInstallmentPerMonth,
  formatRupiah,
  INSTALLMENT_MIN_AMOUNT,
  INSTALLMENT_TENORS,
  type InstallmentTenor,
} from '@/lib/formatters';

interface InstallmentPreviewModalProps {
  totalAmount: number;
  isOpen: boolean;
  onClose: () => void;
  contextLabel?: string;
}

const SUPPORTED_INSTALLMENT_BANKS = [
  'BCA',
  'Mandiri',
  'BNI',
  'BRI',
  'CIMB Niaga',
] as const;

export function InstallmentPreviewModal({
  totalAmount,
  isOpen,
  onClose,
  contextLabel,
}: InstallmentPreviewModalProps) {
  const [selectedTenor, setSelectedTenor] = useState<InstallmentTenor>(6);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const safeTotal = Number.isFinite(totalAmount)
    ? Math.max(0, Math.round(totalAmount))
    : 0;
  const isEligible = safeTotal >= INSTALLMENT_MIN_AMOUNT;
  const shortfall = Math.max(0, INSTALLMENT_MIN_AMOUNT - safeTotal);
  const monthlyPayment = calculateInstallmentPerMonth(safeTotal, selectedTenor);

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Simulasi & Kalkulator Cicilan 0%"
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#F3F4F6] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1A241E] text-white p-5 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FCF9EA] text-[#1A241E] flex items-center justify-center shrink-0">
              <CalculatorIcon className="w-5 h-5 text-[#DB9558]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-lg leading-tight text-white">
                Simulasi Cicilan 0%
              </h3>
              <p className="text-xs text-white/75 truncate">
                {contextLabel ?? 'Program cicilan Kartu Kredit Midtrans Snap'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup simulasi cicilan"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 text-sm text-[#1A241E]">
          {/* Total Summary Strip */}
          <div className="p-4 rounded-2xl bg-[#FCF9EA] border border-[#FDE68A] flex items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold text-[#92400E] uppercase tracking-wider block">
                Total Simulasi Transaksi
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-[#1A241E]">
                {formatRupiah(safeTotal)}
              </span>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                isEligible
                  ? 'bg-[#ECFDF5] text-[#047857] border border-[#D1FAE5]'
                  : 'bg-white text-[#92400E] border border-[#FDE68A]'
              }`}
            >
              {isEligible ? (
                <>
                  <CheckCircleIcon className="w-3.5 h-3.5 text-[#97A87A]" />
                  <span>Memenuhi Syarat</span>
                </>
              ) : (
                <>
                  <InfoCircleIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                  <span>Min. Rp 500.000</span>
                </>
              )}
            </span>
          </div>

          {isEligible ? (
            <>
              {/* Interactive Tenor Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1A241E]">
                    Pilih Tenor Cicilan 0%
                  </span>
                  <span className="text-[#97A87A] font-semibold inline-flex items-center gap-1">
                    <SparkleBadgeIcon className="w-3.5 h-3.5" />
                    <span>Bunga 0% &amp; Bebas Biaya Admin</span>
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {INSTALLMENT_TENORS.map((tenor) => {
                    const isSelected = selectedTenor === tenor;
                    const monthly = calculateInstallmentPerMonth(
                      safeTotal,
                      tenor
                    );

                    return (
                      <button
                        key={tenor}
                        type="button"
                        id={`installment-tenor-${tenor}x`}
                        onClick={() => setSelectedTenor(tenor)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#DB9558] bg-[#FCF9EA] ring-1 ring-[#DB9558] shadow-xs'
                            : 'border-[#E5E7EB] bg-white hover:bg-[#FCFBF8] hover:border-[#D1D5DB]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-extrabold text-[#1A241E]">
                            {tenor} Bulan
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                              isSelected
                                ? 'bg-[#DB9558] text-white'
                                : 'bg-[#F3F4F6] text-[#6B7280]'
                            }`}
                          >
                            0%
                          </span>
                        </div>
                        <div className="mt-1.5 text-xs sm:text-sm font-bold text-[#1A241E] truncate">
                          {formatRupiah(monthly)}
                        </div>
                        <div className="text-[10px] text-[#6B7280]">/bulan</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Breakdown Box */}
              <div className="p-4 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] space-y-2.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#4B5563]">
                    Cicilan per bulan ({selectedTenor}x)
                  </span>
                  <span className="font-extrabold text-[#DB9558] text-base">
                    {formatRupiah(monthlyPayment)}/bln
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#4B5563]">Bunga 0%</span>
                  <span className="font-semibold text-[#047857]">
                    Rp 0 biaya admin
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#E5E7EB] flex items-center justify-between">
                  <span className="font-bold text-[#1A241E]">
                    Total pembayaran
                  </span>
                  <span className="font-extrabold text-[#1A241E]">
                    {formatRupiah(safeTotal)}
                  </span>
                </div>
              </div>

              {/* Supported Banks & Midtrans Snap Note */}
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-bold text-[#1A241E] flex items-center gap-1.5 mb-2">
                    <CreditCardIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                    <span>Bank Kartu Kredit Pendukung</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SUPPORTED_INSTALLMENT_BANKS.map((bank) => (
                      <span
                        key={bank}
                        className="px-2.5 py-1 rounded-full bg-[#F3F4F6] border border-[#E5E7EB] text-[11px] font-bold text-[#1A241E]"
                      >
                        {bank}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#ECFDF5]/60 border border-[#D1FAE5] flex items-start gap-2.5 text-xs text-[#4B5563]">
                  <ShieldWarrantyIcon className="w-4 h-4 text-[#97A87A] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Tenor cicilan (3, 6, atau 12 bulan) dipilih langsung pada
                    langkah <strong>Kartu Kredit</strong> di popup pembayaran{' '}
                    <strong>Midtrans Snap</strong> saat Anda melakukan checkout.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FCFBF8] border border-[#E5E7EB] space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <InfoCircleIcon className="w-5 h-5 text-[#DB9558] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-[#1A241E]">
                      Minimum Transaksi Cicilan 0% adalah Rp 500.000
                    </h4>
                    <p className="text-xs text-[#4B5563] leading-relaxed">
                      Cicilan 0% tersedia mulai minimum transaksi{' '}
                      <strong>{formatRupiah(INSTALLMENT_MIN_AMOUNT)}</strong>.
                      Tambahkan{' '}
                      <strong className="text-[#DB9558]">
                        {formatRupiah(shortfall)}
                      </strong>{' '}
                      lagi untuk mengaktifkan simulasi tenor 3, 6, dan 12 bulan
                      di Midtrans Snap.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F3F4F6] flex items-center justify-between text-xs">
                  <span className="text-[#6B7280]">Selisih nominal dibutuhkan</span>
                  <span className="font-extrabold text-[#1A241E]">
                    +{formatRupiah(shortfall)}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#F3F4F6] text-xs text-[#6B7280] flex items-start gap-2">
                <CreditCardIcon className="w-4 h-4 text-[#97A87A] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Jika total tagihan saat checkout (termasuk jasa rakit &amp;
                  ongkir kargo) sudah mencapai <strong>Rp 500.000</strong>, opsi
                  cicilan 0% bank ({SUPPORTED_INSTALLMENT_BANKS.join(', ')})
                  otomatis aktif di Midtrans Snap.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:px-6 border-t border-[#F3F4F6] bg-[#FCFBF8] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Mengerti, Tutup Simulasi
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
