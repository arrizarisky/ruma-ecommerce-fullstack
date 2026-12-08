'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRightIcon,
  CalculatorIcon,
  ExternalLinkIcon,
  PackageCheckIcon,
  SpinnerIcon,
  TruckDeliveryIcon,
} from '@/components/ui/RumaIcons';
import {
  calculateInstallmentPerMonth,
  formatRupiah,
  INSTALLMENT_MIN_AMOUNT,
} from '@/lib/formatters';
import type { CartSummary } from '@/types/cart';
import type { CheckoutSuccessResponse } from '@/types/checkout';
import type { AppliedPromoState } from '@/types/promo';
import type { ShippingQuoteOption } from '@/types/shipping';
import { InstallmentPreviewModal } from './InstallmentPreviewModal';
import { PromoCodeSection } from './PromoCodeSection';

interface CheckoutOrderSummaryProps {
  checkoutMode?: 'cart' | 'buy_now';
  summary: CartSummary;
  selectedCourier: ShippingQuoteOption | null;
  hasStockIssue: boolean;
  canSubmit: boolean;
  isSubmitting: boolean;
  snapReady: boolean;
  pendingSession: CheckoutSuccessResponse | null;
  appliedPromo: AppliedPromoState | null;
  isValidatingPromo: boolean;
  promoError: string | null;
  onApplyPromoCode: (code: string) => void;
  onRemovePromo: () => void;
  onPayNow: () => void;
  onResumeSnap: () => void;
}

export function CheckoutOrderSummary({
  checkoutMode = 'cart',
  summary,
  selectedCourier,
  hasStockIssue,
  canSubmit,
  isSubmitting,
  snapReady,
  pendingSession,
  appliedPromo,
  isValidatingPromo,
  promoError,
  onApplyPromoCode,
  onRemovePromo,
  onPayNow,
  onResumeSnap,
}: CheckoutOrderSummaryProps) {
  const [isInstallmentModalOpen, setIsInstallmentModalOpen] = useState(false);

  const shippingCost = pendingSession
    ? pendingSession.totals.shipping_cost
    : (selectedCourier?.cost ?? null);
  const subtotal = pendingSession
    ? pendingSession.totals.subtotal
    : summary.subtotal;
  const assemblyTotal = pendingSession
    ? pendingSession.totals.assembly_total
    : summary.assemblyTotal;
  const discountAmount = pendingSession
    ? pendingSession.totals.discount_amount
    : (appliedPromo?.discountAmount ?? 0);
  const activePromoCode = pendingSession
    ? pendingSession.totals.promo_code
    : (appliedPromo?.code ?? null);
  const grandTotal = pendingSession
    ? pendingSession.totals.grand_total
    : Math.max(0, subtotal + assemblyTotal + (shippingCost ?? 0) - discountAmount);

  return (
    <>
      <div className="bg-white border border-[#F3F4F6] rounded-2xl p-6 sm:p-7 shadow-xs lg:sticky lg:top-24 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg sm:text-xl font-bold text-[#1A241E] tracking-tight">
          Ringkasan Pesanan
        </h2>
        {!pendingSession && (
          <span className="text-xs font-semibold text-[#DB9558] bg-[#FFFBEB] border border-[#FEF3C7] px-2.5 py-1 rounded-full">
            {summary.itemCount} Unit
          </span>
        )}
      </div>

      {/* {checkoutMode === 'buy_now' && !pendingSession && (
        <div
          id="checkout-buy-now-badge"
          className="px-3.5 py-2.5 rounded-xl bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857] text-xs font-semibold leading-snug"
        >
          Beli Langsung • Item lain di keranjang Anda tetap tersimpan
        </div>
      )} */}

      <div className="divide-y divide-[#F3F4F6] text-sm">
        <div className="py-3 flex items-center justify-between">
          <span className="text-[#6B7280] font-medium">Subtotal Produk</span>
          <span className="text-[#1A241E] font-semibold">
            {formatRupiah(subtotal)}
          </span>
        </div>

        <div className="py-3 flex items-center justify-between">
          <span className="text-[#6B7280] font-medium">Jasa Perakitan</span>
          <span className="text-[#1A241E] font-semibold">
            {assemblyTotal > 0 ? `+${formatRupiah(assemblyTotal)}` : 'Rp 0'}
          </span>
        </div>

        <div className="py-3 flex items-start justify-between gap-3">
          <div>
            <span className="text-[#6B7280] font-medium block">
              Ongkir Kargo
            </span>
            {selectedCourier && !pendingSession && (
              <span className="text-[11px] text-[#9CA3AF]">
                {selectedCourier.provider} ({selectedCourier.billedWeightKg} kg)
              </span>
            )}
          </div>
          <span className="text-[#1A241E] font-semibold shrink-0">
            {shippingCost !== null ? formatRupiah(shippingCost) : '—'}
          </span>
        </div>

        {discountAmount > 0 && (
          <div className="py-3 flex items-center justify-between text-[#047857]">
            <span className="font-semibold">
              Diskon Promo ({activePromoCode ?? 'PROMO'})
            </span>
            <span
              id="checkout-discount-amount"
              className="font-extrabold shrink-0"
            >
              -{formatRupiah(discountAmount)}
            </span>
          </div>
        )}

        <div className="pt-4 pb-1 flex items-center justify-between">
          <span className="text-base font-bold text-[#1A241E]">
            Total Tagihan
          </span>
          <span
            id="checkout-grand-total"
            className="text-xl font-extrabold text-[#1A241E] tracking-tight"
          >
            {formatRupiah(grandTotal)}
          </span>
        </div>
      </div>

      {!pendingSession && (
        <PromoCodeSection
          appliedPromo={appliedPromo}
          isValidating={isValidatingPromo}
          errorMessage={promoError}
          disabled={isSubmitting}
          onApplyCode={onApplyPromoCode}
          onRemovePromo={onRemovePromo}
        />
      )}

      <button
        type="button"
        id="checkout-installment-preview-btn"
        onClick={() => setIsInstallmentModalOpen(true)}
        className="w-full p-3 rounded-2xl bg-[#FCF9EA] hover:bg-[#FCF9EA]/80 border border-[#FDE68A] flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer group"
      >
        <div className="flex items-center gap-2 min-w-0">
          <CalculatorIcon className="w-4 h-4 text-[#DB9558] shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#1A241E] truncate">
              {grandTotal >= INSTALLMENT_MIN_AMOUNT
                ? `Cicilan 0% mulai ${formatRupiah(
                    calculateInstallmentPerMonth(grandTotal, 12)
                  )}/bln`
                : 'Simulasi Cicilan 0%'}
            </div>
            <div className="text-[11px] text-[#6B7280] truncate">
              {grandTotal >= INSTALLMENT_MIN_AMOUNT
                ? 'Tersedia tenor 3x, 6x, 12x saat pembayaran'
                : 'Tersedia mulai transaksi min. Rp 500.000'}
            </div>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-white border border-[#E5E7EB] group-hover:border-[#1A241E] text-[11px] font-bold text-[#1A241E] shrink-0">
          Simulasi
        </span>
      </button>

      {pendingSession ? (
        <div className="space-y-2.5">
          <button
            type="button"
            id="checkout-resume-snap-btn"
            onClick={onResumeSnap}
            className="w-full py-3.5 px-6 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-sm sm:text-base transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Lanjutkan Pembayaran Midtrans</span>
            <ArrowRightIcon className="w-4 h-4" />
          </button>

          <a
            href={pendingSession.snap_redirect_url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-full border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#4B5563] font-semibold text-xs flex items-center justify-center gap-1.5"
          >
            <span>Buka Halaman Pembayaran Midtrans</span>
            <ExternalLinkIcon className="w-3.5 h-3.5" />
          </a>

          <Link
            href={`/account?tab=orders&order=${encodeURIComponent(
              pendingSession.order_code
            )}`}
            className="w-full py-2.5 px-4 rounded-full bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#1A241E] font-semibold text-xs flex items-center justify-center"
          >
            Lihat Pesanan #{pendingSession.order_code}
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          <button
            type="button"
            id="checkout-pay-now-btn"
            disabled={!canSubmit || isSubmitting}
            onClick={onPayNow}
            className="w-full py-3.5 px-6 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-sm sm:text-base transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed active:scale-[0.99]"
          >
            {isSubmitting ? (
              <>
                <SpinnerIcon className="w-4 h-4 animate-spin" />
                <span>Membuat Transaksi Midtrans...</span>
              </>
            ) : (
              <>
                <span>
                  {hasStockIssue ? 'Periksa Stok Item' : 'Bayar Sekarang'}
                </span>
                {!hasStockIssue && <ArrowRightIcon className="w-4 h-4" />}
              </>
            )}
          </button>

          <p className="text-[11px] text-[#9CA3AF] text-center leading-relaxed">
            {snapReady
              ? 'Layanan pembayaran aman Midtrans siap digunakan.'
              : 'Jika jendela pembayaran terblokir, Anda akan diarahkan ke halaman aman Midtrans.'}
          </p>
        </div>
      )}

      <div className="pt-4 border-t border-[#F3F4F6] space-y-2.5 text-xs text-[#6B7280]">
        {/* <div className="flex items-center gap-2">
        </div> */}
        <div className="flex items-center gap-2">
          <PackageCheckIcon className="w-4 h-4 text-[#DB9558] shrink-0" />
          <span>Proteksi Peti Kayu Solid untuk kargo furnitur</span>
        </div>
        <div className="flex items-center gap-2">
          <TruckDeliveryIcon className="w-4 h-4 text-[#97A87A] shrink-0" />
          <span>Mendukung pelacakan resi multi-koli resmi</span>
        </div>
      </div>
      </div>

      <InstallmentPreviewModal
        totalAmount={grandTotal}
        isOpen={isInstallmentModalOpen}
        onClose={() => setIsInstallmentModalOpen(false)}
        contextLabel={
          pendingSession
            ? `Total tagihan Pesanan #${pendingSession.order_code}`
            : 'Total tagihan live (produk, rakit & ongkir terpilih)'
        }
      />
    </>
  );
}
