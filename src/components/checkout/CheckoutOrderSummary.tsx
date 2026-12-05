'use client';

import Link from 'next/link';
import {
  ArrowRight,
  ExternalLink,
  Loader2,
  PackageCheck,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { formatRupiah } from '@/lib/formatters';
import type { CartSummary } from '@/types/cart';
import type { CheckoutSuccessResponse } from '@/types/checkout';
import type { ShippingQuoteOption } from '@/types/shipping';

interface CheckoutOrderSummaryProps {
  summary: CartSummary;
  selectedCourier: ShippingQuoteOption | null;
  hasStockIssue: boolean;
  canSubmit: boolean;
  isSubmitting: boolean;
  snapReady: boolean;
  pendingSession: CheckoutSuccessResponse | null;
  onPayNow: () => void;
  onResumeSnap: () => void;
}

export function CheckoutOrderSummary({
  summary,
  selectedCourier,
  hasStockIssue,
  canSubmit,
  isSubmitting,
  snapReady,
  pendingSession,
  onPayNow,
  onResumeSnap,
}: CheckoutOrderSummaryProps) {
  const shippingCost = pendingSession
    ? pendingSession.totals.shipping_cost
    : (selectedCourier?.cost ?? null);
  const subtotal = pendingSession
    ? pendingSession.totals.subtotal
    : summary.subtotal;
  const assemblyTotal = pendingSession
    ? pendingSession.totals.assembly_total
    : summary.assemblyTotal;
  const grandTotal = pendingSession
    ? pendingSession.totals.grand_total
    : subtotal + assemblyTotal + (shippingCost ?? 0);

  return (
    <div className="bg-white border border-gray-200/90 rounded-2xl p-6 sm:p-7 shadow-xs lg:sticky lg:top-24 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight">
          Ringkasan Pesanan
        </h2>
        {!pendingSession && (
          <span className="text-xs font-semibold text-[#1E3A2B] bg-[#1E3A2B]/10 px-2.5 py-1 rounded-full">
            {summary.itemCount} Unit
          </span>
        )}
      </div>

      <div className="divide-y divide-gray-100 text-sm">
        <div className="py-3 flex items-center justify-between">
          <span className="text-gray-500 font-medium">Subtotal Produk</span>
          <span className="text-gray-900 font-semibold">
            {formatRupiah(subtotal)}
          </span>
        </div>

        <div className="py-3 flex items-center justify-between">
          <span className="text-gray-500 font-medium">Jasa Perakitan</span>
          <span className="text-gray-900 font-semibold">
            {assemblyTotal > 0 ? `+${formatRupiah(assemblyTotal)}` : 'Rp 0'}
          </span>
        </div>

        <div className="py-3 flex items-start justify-between gap-3">
          <div>
            <span className="text-gray-500 font-medium block">
              Ongkir Kargo
            </span>
            {selectedCourier && !pendingSession && (
              <span className="text-[11px] text-gray-400">
                {selectedCourier.provider} ({selectedCourier.billedWeightKg} kg)
              </span>
            )}
          </div>
          <span className="text-gray-900 font-semibold shrink-0">
            {shippingCost !== null ? formatRupiah(shippingCost) : '—'}
          </span>
        </div>

        <div className="pt-4 pb-1 flex items-center justify-between">
          <span className="text-base font-bold text-gray-900">
            Total Tagihan
          </span>
          <span
            id="checkout-grand-total"
            className="text-xl font-extrabold text-[#1E3A2B] tracking-tight"
          >
            {formatRupiah(grandTotal)}
          </span>
        </div>
      </div>

      {pendingSession ? (
        <div className="space-y-2.5">
          <button
            type="button"
            id="checkout-resume-snap-btn"
            onClick={onResumeSnap}
            className="w-full py-3.5 px-6 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white font-semibold text-sm sm:text-base transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Lanjutkan Pembayaran Midtrans</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href={pendingSession.snap_redirect_url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 rounded-full border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs flex items-center justify-center gap-1.5"
          >
            <span>Buka Halaman Midtrans Hosted</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <Link
            href={`/account?tab=orders&order=${encodeURIComponent(
              pendingSession.order_code
            )}`}
            className="w-full py-2.5 px-4 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-xs flex items-center justify-center"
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
            className="w-full py-3.5 px-6 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white font-semibold text-sm sm:text-base transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed active:scale-[0.99]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Membuat Transaksi Midtrans...</span>
              </>
            ) : (
              <>
                <span>
                  {hasStockIssue ? 'Periksa Stok Item' : 'Bayar Sekarang'}
                </span>
                {!hasStockIssue && <ArrowRight className="w-4 h-4" />}
              </>
            )}
          </button>

          <p className="text-[11px] text-gray-400 text-center leading-relaxed">
            {snapReady
              ? 'Popup pembayaran Midtrans Snap siap digunakan.'
              : 'Jika popup terblokir, Anda akan diarahkan ke halaman aman Midtrans.'}
          </p>
        </div>
      )}

      <div className="pt-4 border-t border-gray-100 space-y-2.5 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#1E3A2B] shrink-0" />
          <span>Harga &amp; stok dikunci atomik di PostgreSQL</span>
        </div>
        <div className="flex items-center gap-2">
          <PackageCheck className="w-4 h-4 text-[#1E3A2B] shrink-0" />
          <span>Proteksi Peti Kayu Solid untuk kargo furnitur</span>
        </div>
        <div className="flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#1E3A2B] shrink-0" />
          <span>Mendukung pelacakan resi multi-koli resmi</span>
        </div>
      </div>
    </div>
  );
}
