'use client';

import { Printer, X } from 'lucide-react';
import { formatDate, formatRupiah } from '@/lib/formatters';
import type { AuthenticatedOrderDetailDTO } from '@/types/tracking';

interface OrderInvoiceModalProps {
  order: AuthenticatedOrderDetailDTO;
  isOpen: boolean;
  onClose: () => void;
}

export function OrderInvoiceModal({
  order,
  isOpen,
  onClose,
}: OrderInvoiceModalProps) {
  if (!isOpen) return null;

  const isPaid = order.status !== 'pending_payment' && order.status !== 'cancelled';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice ${order.order_code}`}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#1E3A2B] text-white p-6 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FAB836] text-[#1E3A2B] flex items-center justify-center font-bold text-lg">
              R
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight text-white">
                Invoice #{order.order_code}
              </h3>
              <p className="text-xs text-emerald-200">
                Diterbitkan pada {formatDate(order.created_at)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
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
                {order.shipping_address?.recipientName || 'Pelanggan RUMA'}
              </div>
              {order.shipping_address?.phone && (
                <div className="text-gray-500 text-xs">
                  {order.shipping_address.phone}
                </div>
              )}
              <div className="text-gray-500 text-xs mt-0.5 leading-relaxed">
                {order.shipping_address?.address
                  ? `${order.shipping_address.address}, ${order.shipping_address.cityName}`
                  : order.shipping_city_name}
              </div>
            </div>

            <div>
              <div className="text-gray-400 text-[11px] font-medium">
                Kargo &amp; Pembayaran:
              </div>
              <div className="font-bold text-gray-900 mt-0.5">
                {order.courier_service}
              </div>
              <div className="text-emerald-700 font-semibold text-xs mt-0.5">
                {order.payment?.payment_type ?? 'Midtrans Snap'} •{' '}
                {isPaid ? 'LUNAS' : order.status}
              </div>
            </div>

            <div>
              <div className="text-gray-400 text-[11px] font-medium">
                Nomor Tagihan:
              </div>
              <div className="font-mono font-bold text-gray-900 mt-0.5">
                INV/{order.order_code}
              </div>
              <div className="text-gray-500 text-xs mt-0.5">
                {order.shipments.length > 0
                  ? `${order.shipments.length} Koli Kargo`
                  : order.shipping_city_name}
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
                {order.order_items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900">
                        {item.product_name_snapshot}
                      </div>
                      <div className="text-[11px] text-gray-500">
                        Varian: {item.variant_label_snapshot}
                        {item.include_assembly
                          ? ` • + Jasa Rakit (${formatRupiah(item.assembly_fee_snapshot)})`
                          : ''}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center font-medium text-gray-700">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-gray-900">
                      {formatRupiah(item.unit_price_snapshot * item.quantity)}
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
                {formatRupiah(order.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Jasa Perakitan</span>
              <span className="font-semibold text-gray-900">
                {formatRupiah(order.assembly_total)}
              </span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Ongkos Kirim Kargo</span>
              <span className="font-semibold text-gray-900">
                {formatRupiah(order.shipping_cost)}
              </span>
            </div>
            <div className="flex justify-between font-extrabold text-gray-900 text-sm sm:text-base pt-2 border-t border-gray-200">
              <span>Total Dibayar</span>
              <span className="text-[#1E3A2B]">
                {formatRupiah(order.grand_total)}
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
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
