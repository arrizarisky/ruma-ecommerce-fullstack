'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Eye,
  FileText,
  Printer,
  ShoppingBag,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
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
        pillClass: 'border-[#F5A623] text-[#B45309] bg-[#FFFBF0]',
      };
    case 'paid':
    case 'processing':
      return {
        badge: 'Diproses',
        headline: 'Pembayaran diterima. Tim workshop sedang menyiapkan QC & peti.',
        pillClass: 'border-[#F5A623] text-[#D97706] bg-[#FFFBF0]',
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
        pillClass: 'border-[#10B981] text-[#059669] bg-[#ECFDF5]',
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
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
          Pesanan Saya ({filteredOrders.length})
        </h2>

        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm text-gray-500 font-medium">
            Filter :
          </span>
          <div className="relative">
            <select
              aria-label="Filter status pesanan"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as OrderFilterValue)
              }
              className="appearance-none pl-3.5 pr-8 py-1.5 rounded-full border border-gray-200 text-xs sm:text-sm font-semibold text-gray-800 bg-white hover:border-gray-300 focus:outline-none cursor-pointer shadow-2xs"
            >
              <option value="all">Semua</option>
              <option value="pending_payment">Menunggu Bayar</option>
              <option value="processing">Diproses</option>
              <option value="shipped">Dalam Pengiriman</option>
              <option value="delivered">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Highlight Banner when redirected back from Checkout/Midtrans */}
      {highlightedOrder && (
        <div
          role="status"
          className="p-4 sm:p-5 rounded-2xl border border-[#1E3A2B]/30 bg-[#1E3A2B]/6 text-[#1E3A2B] flex items-start gap-3 text-xs sm:text-sm"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">
              Pesanan #{highlightedOrder.orderCode} berhasil tercatat.
            </p>
            <p className="text-xs text-gray-700">
              {highlightedOrder.status === 'pending_payment'
                ? 'Status pembayaran akan diperbarui otomatis setelah notifikasi webhook Midtrans diterima.'
                : 'Pembayaran telah dikonfirmasi dan pesanan Anda siap diproses.'}
            </p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredOrders.length === 0 ? (
        <div className="py-16 px-6 text-center text-gray-500 space-y-4 bg-gray-50/70 rounded-3xl border border-dashed border-gray-200">
          <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 flex items-center justify-center mx-auto text-[#1E3A2B]">
            <ShoppingBag className="w-7 h-7 stroke-[1.5]" />
          </div>
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-bold text-gray-900">
              {orders.length === 0
                ? 'Belum Ada Riwayat Pesanan'
                : 'Tidak Ada Pesanan yang Cocok'}
            </p>
            <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
              {orders.length === 0
                ? 'Pesanan yang Anda selesaikan melalui keranjang dan Midtrans Checkout akan muncul di sini beserta resi multi-paketnya.'
                : 'Coba ubah filter status untuk melihat riwayat transaksi lainnya.'}
            </p>
          </div>
          {orders.length === 0 ? (
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              Jelajahi Katalog Furnitur
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className="text-xs text-[#1E3A2B] font-semibold underline cursor-pointer"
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
                    ? 'border-[#1E3A2B] ring-2 ring-[#1E3A2B]/30'
                    : 'border-gray-200/90'
                }`}
              >
                {/* Golden Header Strip matching legacy MyAccountPage */}
                <div className="bg-[#FAB836] p-4 sm:p-5 px-5 sm:px-8">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6">
                    <div>
                      <div className="text-[11px] sm:text-xs text-amber-950/80 font-medium mb-0.5">
                        Kode Pesanan
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-gray-900 tracking-tight font-mono">
                        #{order.orderCode}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] sm:text-xs text-amber-950/80 font-medium mb-0.5">
                        Total Tagihan
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-gray-900">
                        {formatRupiah(order.grandTotal)}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] sm:text-xs text-amber-950/80 font-medium mb-0.5">
                        Kurir &amp; Pembayaran
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                        {order.paymentType ?? order.courierService}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] sm:text-xs text-amber-950/80 font-medium mb-0.5">
                        {order.estimatedDelivery
                          ? 'Estimasi Tiba'
                          : 'Tanggal Pesan'}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                        {formatDate(order.estimatedDelivery ?? order.createdAt)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items & Actions */}
                <div className="p-5 sm:p-7 space-y-4">
                  <div className="divide-y divide-gray-100">
                    {order.items.map((item, idx) => (
                      <div
                        key={item.id}
                        className={`flex items-center gap-4 ${
                          idx > 0 ? 'pt-3.5' : ''
                        } ${idx < order.items.length - 1 ? 'pb-3.5' : ''}`}
                      >
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-gray-50 border border-gray-100 shrink-0 overflow-hidden relative">
                          {item.imageUrl ? (
                            <ImageWithSkeleton
                              src={item.imageUrl}
                              alt={item.productName}
                              objectFit="cover"
                              sizes="64px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <ShoppingBag className="w-5 h-5" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm sm:text-base font-bold text-gray-900 truncate">
                            {item.productName}
                          </h3>
                          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                            Varian: {item.variantLabel} • Qty: {item.quantity}
                          </p>
                          {item.includeAssembly && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A2B] mt-1">
                              <Wrench className="w-3 h-3" />
                              <span>Termasuk Jasa Perakitan Teknisi</span>
                            </span>
                          )}
                        </div>

                        <div className="text-right font-bold text-xs sm:text-sm text-gray-900 shrink-0">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Status Pill */}
                  <div className="pt-3 flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex items-center px-3.5 py-0.5 rounded-full text-xs font-semibold border ${statusInfo.pillClass}`}
                    >
                      {statusInfo.badge}
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-gray-700">
                      {statusInfo.headline}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100">
                    <div className="flex flex-wrap items-center gap-3">
                      {order.status === 'pending_payment' &&
                        order.snapRedirectUrl && (
                          <a
                            href={order.snapRedirectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2.5 px-6 rounded-full bg-[#FAB836] hover:bg-[#e5a624] text-gray-950 font-bold text-xs sm:text-sm transition-all shadow-xs inline-flex items-center gap-2"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Bayar Sekarang</span>
                          </a>
                        )}

                      <Link
                        href={`/orders/${encodeURIComponent(order.orderCode)}`}
                        className="py-2.5 px-6 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white font-semibold text-xs sm:text-sm transition-all shadow-xs inline-flex items-center gap-2"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Lacak Pengiriman</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => setPreviewOrderCode(order.orderCode)}
                        className="py-2.5 px-5 rounded-full border border-gray-300 hover:border-[#1E3A2B] hover:bg-gray-50 text-gray-800 font-semibold text-xs sm:text-sm transition-all cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#1E3A2B]" />
                        <span>Preview Lacak</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceOrder(order)}
                        className="py-2.5 px-6 rounded-full border border-[#1E3A2B] hover:bg-[#1E3A2B]/5 text-[#1E3A2B] font-semibold text-xs sm:text-sm transition-all cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Invoice</span>
                      </button>
                    </div>

                    {order.shipmentCount > 0 && (
                      <span className="text-xs text-gray-500 font-medium">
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
            className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1E3A2B] text-white p-6 sm:px-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAB836] text-[#1E3A2B] flex items-center justify-center font-bold text-lg">
                  R
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight text-white">
                    Invoice #{selectedInvoiceOrder.orderCode}
                  </h3>
                  <p className="text-xs text-emerald-200">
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
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-xs sm:text-sm text-gray-700">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-gray-100">
                <div>
                  <div className="text-gray-400 text-[11px] font-medium">
                    Tujuan Pengiriman:
                  </div>
                  <div className="font-bold text-gray-900 mt-0.5">
                    {selectedInvoiceOrder.shippingAddressSnapshot
                      ?.recipientName || 'Pelanggan RUMA'}
                  </div>
                  {selectedInvoiceOrder.shippingAddressSnapshot?.phone && (
                    <div className="text-gray-500 text-xs">
                      {selectedInvoiceOrder.shippingAddressSnapshot.phone}
                    </div>
                  )}
                  <div className="text-gray-500 text-xs">
                    {selectedInvoiceOrder.shippingAddressSnapshot?.address ||
                      selectedInvoiceOrder.shippingCityName}
                  </div>
                </div>

                <div>
                  <div className="text-gray-400 text-[11px] font-medium">
                    Layanan Kargo &amp; Pembayaran:
                  </div>
                  <div className="font-bold text-gray-900 mt-0.5">
                    {selectedInvoiceOrder.courierService}
                  </div>
                  <div className="text-emerald-700 font-semibold text-xs mt-0.5">
                    {selectedInvoiceOrder.paymentType ?? 'Midtrans Snap'} •{' '}
                    {selectedInvoiceOrder.paymentStatus ?? selectedInvoiceOrder.status}
                  </div>
                </div>

                <div>
                  <div className="text-gray-400 text-[11px] font-medium">
                    Nomor Tagihan:
                  </div>
                  <div className="font-mono font-bold text-gray-900 mt-0.5">
                    INV/{selectedInvoiceOrder.orderCode}
                  </div>
                  <div className="text-gray-500 text-xs">
                    {selectedInvoiceOrder.shippingCityName}
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                    <tr>
                      <th className="py-2.5 px-4">Produk</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-4 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedInvoiceOrder.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-gray-900">
                            {item.productName}
                          </div>
                          <div className="text-[11px] text-gray-500">
                            Varian: {item.variantLabel}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center font-medium text-gray-700">
                          {item.quantity}
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-gray-900">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-gray-50 p-4 rounded-2xl space-y-2 border border-gray-100 text-xs sm:text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal Produk</span>
                  <span className="font-semibold text-gray-900">
                    {formatRupiah(selectedInvoiceOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Jasa Perakitan</span>
                  <span className="font-semibold text-gray-900">
                    {formatRupiah(selectedInvoiceOrder.assemblyTotal)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Ongkos Kirim Kargo</span>
                  <span className="font-semibold text-gray-900">
                    {formatRupiah(selectedInvoiceOrder.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between font-extrabold text-gray-900 text-sm sm:text-base pt-2 border-t border-gray-200">
                  <span>Total Dibayar</span>
                  <span className="text-[#1E3A2B]">
                    {formatRupiah(selectedInvoiceOrder.grandTotal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 sm:px-8 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-full border border-gray-300 bg-white hover:bg-gray-100 text-xs font-semibold text-gray-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedInvoiceOrder(null)}
                className="px-6 py-2.5 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs font-semibold cursor-pointer"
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
