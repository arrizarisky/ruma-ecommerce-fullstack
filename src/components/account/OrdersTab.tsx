'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CartBagIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  CloseIcon,
  CreditCardIcon,
  EyeQuickViewIcon,
  FileTextIcon,
  PrinterIcon,
  TruckDeliveryIcon,
  WrenchAssemblyIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { OrderTrackingModal } from '@/components/tracking/OrderTrackingModal';
import { formatDate, formatRupiah } from '@/lib/formatters';
import type { AccountOrderSummary } from '@/types/account';
import type { OrderStatus } from '@/types/database';

interface OrdersTabProps {
  orders: AccountOrderSummary[];
  highlightOrderCode?: string | null;
}

type OrderFilterValue =
  | 'all'
  | 'pending_payment'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

function getOrderStatusDisplay(status: OrderStatus): {
  badge: string;
  headline: string;
  pillClass: string;
} {
  switch (status) {
    case 'pending_payment':
      return {
        badge: 'Menunggu Bayar',
        headline: 'Pesanan menunggu konfirmasi pembayaran Midtrans.',
        pillClass: 'border-[#FDE68A] text-[#92400E] bg-[#FFFBEB]',
      };
    case 'paid':
    case 'processing':
      return {
        badge: 'Diproses',
        headline: 'Pembayaran diterima. Tim workshop sedang menyiapkan QC & peti.',
        pillClass: 'border-[#FDE68A] text-[#DB9558] bg-[#FCF9EA]',
      };
    case 'partially_shipped':
    case 'shipped':
      return {
        badge: 'Dalam Pengiriman',
        headline: 'Paket furnitur sedang dalam perjalanan menuju alamat Anda.',
        pillClass: 'border-[#3B82F6] text-[#2563EB] bg-[#EFF6FF]',
      };
    case 'delivered':
    case 'completed':
      return {
        badge: 'Tiba / Selesai',
        headline: 'Seluruh paket telah tiba di lokasi tujuan.',
        pillClass: 'border-[#D1FAE5] text-[#047857] bg-[#ECFDF5]',
      };
    case 'cancelled':
    case 'refunded':
      return {
        badge: status === 'refunded' ? 'Dana Dikembalikan' : 'Dibatalkan',
        headline: 'Pesanan ini telah dibatalkan.',
        pillClass: 'border-[#EF4444] text-[#DC2626] bg-[#FEF2F2]',
      };
  }
}

export function OrdersTab({
  orders,
  highlightOrderCode = null,
}: OrdersTabProps) {
  const [statusFilter, setStatusFilter] = useState<OrderFilterValue>('all');
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] =
    useState<AccountOrderSummary | null>(null);
  const [previewOrderCode, setPreviewOrderCode] = useState<string | null>(null);

  useEffect(() => {
    if (!highlightOrderCode || typeof document === 'undefined') return;
    const target = document.getElementById(`order-card-${highlightOrderCode}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightOrderCode]);

  const highlightedOrder = highlightOrderCode
    ? orders.find((o) => o.orderCode === highlightOrderCode) ?? null
    : null;

  const filteredOrders = orders.filter((order) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'pending_payment') {
      return order.status === 'pending_payment';
    }
    if (statusFilter === 'processing') {
      return order.status === 'paid' || order.status === 'processing';
    }
    if (statusFilter === 'shipped') {
      return (
        order.status === 'partially_shipped' || order.status === 'shipped'
      );
    }
    if (statusFilter === 'delivered') {
      return order.status === 'delivered' || order.status === 'completed';
    }
    if (statusFilter === 'cancelled') {
      return order.status === 'cancelled' || order.status === 'refunded';
    }
    return true;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
        <h2 className="text-xl sm:text-2xl font-bold text-[#1A241E] tracking-tight">
          Pesanan Saya ({filteredOrders.length})
        </h2>

        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm text-[#6B7280] font-medium">
            Filter :
          </span>
          <div className="relative">
            <select
              aria-label="Filter status pesanan"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as OrderFilterValue)
              }
              className="appearance-none pl-3.5 pr-8 py-1.5 rounded-full border border-[#E5E7EB] text-xs sm:text-sm font-semibold text-[#1A241E] bg-white hover:border-[#D1D5DB] focus:outline-none cursor-pointer shadow-2xs"
            >
              <option value="all">Semua</option>
              <option value="pending_payment">Menunggu Bayar</option>
              <option value="processing">Diproses</option>
              <option value="shipped">Dalam Pengiriman</option>
              <option value="delivered">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
            <ChevronDownIcon className="w-3.5 h-3.5 text-[#6B7280] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Highlight Banner when redirected back from Checkout/Midtrans */}
      {highlightedOrder && (
        <div
          role="status"
          className="p-4 sm:p-5 rounded-2xl border border-[#D1FAE5] bg-[#ECFDF5] text-[#1A241E] flex items-start gap-3 text-xs sm:text-sm"
        >
          <CheckCircleIcon className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">
              Pesanan #{highlightedOrder.orderCode} berhasil tercatat.
            </p>
            <p className="text-xs text-[#4B5563]">
              {highlightedOrder.status === 'pending_payment'
                ? 'Status pembayaran akan diperbarui otomatis segera setelah pembayaran Anda terverifikasi.'
                : 'Pembayaran telah dikonfirmasi dan pesanan Anda siap diproses.'}
            </p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredOrders.length === 0 ? (
        <div className="py-16 px-6 text-center text-[#6B7280] space-y-4 bg-[#FCFBF8] rounded-3xl border border-dashed border-[#E5E7EB]">
          <div className="w-14 h-14 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center mx-auto text-[#DB9558]">
            <CartBagIcon className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-bold text-[#1A241E]">
              {orders.length === 0
                ? 'Belum Ada Riwayat Pesanan'
                : 'Tidak Ada Pesanan yang Cocok'}
            </p>
            <p className="text-xs sm:text-sm text-[#6B7280] max-w-md mx-auto">
              {orders.length === 0
                ? 'Pesanan yang Anda selesaikan melalui keranjang dan Midtrans Checkout akan muncul di sini beserta resi multi-paketnya.'
                : 'Coba ubah filter status untuk melihat riwayat transaksi lainnya.'}
            </p>
          </div>
          {orders.length === 0 ? (
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              Jelajahi Katalog Furnitur
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className="text-xs text-[#1A241E] font-semibold underline cursor-pointer"
            >
              Tampilkan Semua Pesanan
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6 sm:space-y-8">
          {filteredOrders.map((order) => {
            const statusInfo = getOrderStatusDisplay(order.status);
            const isHighlighted = highlightOrderCode === order.orderCode;

            return (
              <div
                key={order.id}
                id={`order-card-${order.orderCode}`}
                className={`rounded-2xl sm:rounded-3xl overflow-hidden border bg-white shadow-xs transition-shadow hover:shadow-sm ${
                  isHighlighted
                    ? 'border-[#DB9558] ring-2 ring-[#DB9558]/30'
                    : 'border-[#F3F4F6]'
                }`}
              >
                {/* Golden Header Strip matching legacy MyAccountPage */}
                <div className="bg-[#FCF9EA] border-b border-[#FDE68A] p-4 sm:p-5 px-5 sm:px-8">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6">
                    <div>
                      <div className="text-[11px] sm:text-xs text-[#92400E] font-medium mb-0.5">
                        Kode Pesanan
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-[#1A241E] tracking-tight font-mono">
                        #{order.orderCode}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] sm:text-xs text-[#92400E] font-medium mb-0.5">
                        Total Tagihan
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-[#1A241E]">
                        {formatRupiah(order.grandTotal)}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] sm:text-xs text-[#92400E] font-medium mb-0.5">
                        Kurir &amp; Pembayaran
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-[#1A241E] truncate">
                        {order.paymentType ?? order.courierService}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] sm:text-xs text-[#92400E] font-medium mb-0.5">
                        {order.estimatedDelivery
                          ? 'Estimasi Tiba'
                          : 'Tanggal Pesan'}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-[#1A241E] truncate">
                        {formatDate(order.estimatedDelivery ?? order.createdAt)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items & Actions */}
                <div className="p-5 sm:p-7 space-y-4">
                  <div className="divide-y divide-[#F3F4F6]">
                    {order.items.map((item, idx) => (
                      <div
                        key={item.id}
                        className={`flex items-center gap-4 ${
                          idx > 0 ? 'pt-3.5' : ''
                        } ${idx < order.items.length - 1 ? 'pb-3.5' : ''}`}
                      >
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#F3F4F6] border border-[#F3F4F6] shrink-0 overflow-hidden relative">
                          {item.imageUrl ? (
                            <ImageWithSkeleton
                              src={item.imageUrl}
                              alt={item.productName}
                              objectFit="cover"
                              sizes="64px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#9CA3AF]">
                              <CartBagIcon className="w-5 h-5" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm sm:text-base font-bold text-[#1A241E] truncate">
                            {item.productName}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                            Varian: {item.variantLabel} • Qty: {item.quantity}
                          </p>
                          {item.includeAssembly && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#97A87A] mt-1">
                              <WrenchAssemblyIcon className="w-3 h-3" />
                              <span>Termasuk Jasa Perakitan Teknisi</span>
                            </span>
                          )}
                        </div>

                        <div className="text-right font-bold text-xs sm:text-sm text-[#1A241E] shrink-0">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Status Pill */}
                  <div className="pt-3 flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <span
                      className={`inline-flex items-center px-3.5 py-0.5 rounded-full text-xs font-semibold border ${statusInfo.pillClass}`}
                    >
                      {statusInfo.badge}
                    </span>
                    {order.installmentTerm && (
                      <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold border border-[#FDE68A] bg-[#FCF9EA] text-[#92400E]">
                        <CreditCardIcon className="w-3 h-3 text-[#DB9558]" />
                        <span>Cicilan 0% ({order.installmentTerm}x)</span>
                      </span>
                    )}
                    <span className="text-xs sm:text-sm font-medium text-[#4B5563]">
                      {statusInfo.headline}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3F4F6]">
                    <div className="flex flex-wrap items-center gap-3">
                      {order.status === 'pending_payment' &&
                        order.snapRedirectUrl && (
                          <a
                            href={order.snapRedirectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2.5 px-6 rounded-full bg-[#DB9558] hover:bg-[#DB9558]/90 text-[#1A241E] font-bold text-xs sm:text-sm transition-all shadow-xs inline-flex items-center gap-2"
                          >
                            <CreditCardIcon className="w-3.5 h-3.5" />
                            <span>Bayar Sekarang</span>
                          </a>
                        )}

                      <Link
                        href={`/orders/${encodeURIComponent(order.orderCode)}`}
                        className="py-2.5 px-6 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs sm:text-sm transition-all shadow-xs inline-flex items-center gap-2"
                      >
                        <TruckDeliveryIcon className="w-3.5 h-3.5" />
                        <span>Lacak Pengiriman</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => setPreviewOrderCode(order.orderCode)}
                        className="py-2.5 px-5 rounded-full border border-[#E5E7EB] hover:border-[#1A241E] hover:bg-[#FCFBF8] text-[#1A241E] font-semibold text-xs sm:text-sm transition-all cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <EyeQuickViewIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                        <span>Preview Lacak</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceOrder(order)}
                        className="py-2.5 px-6 rounded-full border border-[#1A241E] hover:bg-[#1A241E]/5 text-[#1A241E] font-semibold text-xs sm:text-sm transition-all cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <FileTextIcon className="w-3.5 h-3.5" />
                        <span>Invoice</span>
                      </button>
                    </div>

                    {order.shipmentCount > 0 && (
                      <span className="text-xs text-[#6B7280] font-medium">
                        {order.shipmentCount} koli pengiriman
                        {order.latestTrackingNumber
                          ? ` • Resi ${order.latestTrackingNumber}`
                          : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Invoice Modal */}
      {selectedInvoiceOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedInvoiceOrder(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Invoice ${selectedInvoiceOrder.orderCode}`}
        >
          <div
            className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-[#F3F4F6] max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1A241E] text-white p-6 sm:px-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#DB9558] text-[#1A241E] flex items-center justify-center font-bold text-lg">
                  R
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight text-white">
                    Invoice #{selectedInvoiceOrder.orderCode}
                  </h3>
                  <p className="text-xs text-[#9CA3AF]">
                    Diterbitkan pada {formatDate(selectedInvoiceOrder.createdAt)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedInvoiceOrder(null)}
                aria-label="Tutup invoice"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-xs sm:text-sm text-[#4B5563]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-[#F3F4F6]">
                <div>
                  <div className="text-[#9CA3AF] text-[11px] font-medium">
                    Tujuan Pengiriman:
                  </div>
                  <div className="font-bold text-[#1A241E] mt-0.5">
                    {selectedInvoiceOrder.shippingAddressSnapshot
                      ?.recipientName || 'Pelanggan RUMA'}
                  </div>
                  {selectedInvoiceOrder.shippingAddressSnapshot?.phone && (
                    <div className="text-[#6B7280] text-xs">
                      {selectedInvoiceOrder.shippingAddressSnapshot.phone}
                    </div>
                  )}
                  <div className="text-[#6B7280] text-xs">
                    {selectedInvoiceOrder.shippingAddressSnapshot?.address ||
                      selectedInvoiceOrder.shippingCityName}
                  </div>
                </div>

                <div>
                  <div className="text-[#9CA3AF] text-[11px] font-medium">
                    Layanan Kargo &amp; Pembayaran:
                  </div>
                  <div className="font-bold text-[#1A241E] mt-0.5">
                    {selectedInvoiceOrder.courierService}
                  </div>
                  <div className="text-[#047857] font-semibold text-xs mt-0.5">
                    {selectedInvoiceOrder.paymentType ?? 'Midtrans Snap'} •{' '}
                    {selectedInvoiceOrder.paymentStatus ?? selectedInvoiceOrder.status}
                    {selectedInvoiceOrder.installmentTerm
                      ? ` • Cicilan 0% (${selectedInvoiceOrder.installmentTerm}x)`
                      : ''}
                  </div>
                </div>

                <div>
                  <div className="text-[#9CA3AF] text-[11px] font-medium">
                    Nomor Tagihan:
                  </div>
                  <div className="font-mono font-bold text-[#1A241E] mt-0.5">
                    INV/{selectedInvoiceOrder.orderCode}
                  </div>
                  <div className="text-[#6B7280] text-xs">
                    {selectedInvoiceOrder.shippingCityName}
                  </div>
                </div>
              </div>

              <div className="border border-[#E5E7EB] rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#FCFBF8] text-[#4B5563] font-semibold border-b border-[#E5E7EB]">
                    <tr>
                      <th className="py-2.5 px-4">Produk</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-4 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3F4F6]">
                    {selectedInvoiceOrder.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#1A241E]">
                            {item.productName}
                          </div>
                          <div className="text-[11px] text-[#6B7280]">
                            Varian: {item.variantLabel}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center font-medium text-[#4B5563]">
                          {item.quantity}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-[#1A241E]">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-[#FCFBF8] p-4 rounded-2xl space-y-2 border border-[#F3F4F6] text-xs sm:text-sm">
                <div className="flex justify-between text-[#4B5563]">
                  <span>Subtotal Produk</span>
                  <span className="font-semibold text-[#1A241E]">
                    {formatRupiah(selectedInvoiceOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>Jasa Perakitan</span>
                  <span className="font-semibold text-[#1A241E]">
                    {formatRupiah(selectedInvoiceOrder.assemblyTotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#4B5563]">
                  <span>Ongkos Kirim Kargo</span>
                  <span className="font-semibold text-[#1A241E]">
                    {formatRupiah(selectedInvoiceOrder.shippingCost)}
                  </span>
                </div>
                {selectedInvoiceOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#047857]">
                    <span>
                      Diskon Promo ({selectedInvoiceOrder.promoCode ?? 'PROMO'})
                    </span>
                    <span className="font-bold">
                      -{formatRupiah(selectedInvoiceOrder.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-extrabold text-[#1A241E] text-sm sm:text-base pt-2 border-t border-[#E5E7EB]">
                  <span>Total Dibayar</span>
                  <span className="text-[#DB9558]">
                    {formatRupiah(selectedInvoiceOrder.grandTotal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 sm:px-8 border-t border-[#F3F4F6] bg-[#FCFBF8] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-xs font-semibold text-[#1A241E] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PrinterIcon className="w-3.5 h-3.5" />
                <span>Cetak Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedInvoiceOrder(null)}
                className="px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <OrderTrackingModal
        key={previewOrderCode ?? 'closed'}
        orderCode={previewOrderCode}
        isOpen={previewOrderCode !== null}
        onClose={() => setPreviewOrderCode(null)}
      />
    </div>
  );
}
