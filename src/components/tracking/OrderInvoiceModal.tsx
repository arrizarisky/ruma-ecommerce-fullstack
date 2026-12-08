'use client';

import { CloseIcon, PrinterIcon } from '@/components/ui/RumaIcons';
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
        className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-[#F3F4F6] max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#1A241E] text-white p-6 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#DB9558] text-[#1A241E] flex items-center justify-center font-bold text-lg">
              R
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight text-white">
                Invoice #{order.order_code}
              </h3>
              <p className="text-xs text-[#9CA3AF]">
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
                {order.shipping_address?.recipientName || 'Pelanggan RUMA'}
              </div>
              {order.shipping_address?.phone && (
                <div className="text-[#6B7280] text-xs">
                  {order.shipping_address.phone}
                </div>
              )}
              <div className="text-[#6B7280] text-xs mt-0.5 leading-relaxed">
                {order.shipping_address?.address
                  ? `${order.shipping_address.address}, ${order.shipping_address.cityName}`
                  : order.shipping_city_name}
              </div>
            </div>

            <div>
              <div className="text-[#9CA3AF] text-[11px] font-medium">
                Kargo &amp; Pembayaran:
              </div>
              <div className="font-bold text-[#1A241E] mt-0.5">
                {order.courier_service}
              </div>
              <div className="text-[#047857] font-semibold text-xs mt-0.5">
                {order.payment?.payment_type ?? 'Midtrans Snap'} •{' '}
                {isPaid ? 'LUNAS' : order.status}
                {order.payment?.installmentTerm
                  ? ` • Cicilan 0% (${order.payment.installmentTerm}x)`
                  : ''}
              </div>
            </div>

            <div>
              <div className="text-[#9CA3AF] text-[11px] font-medium">
                Nomor Tagihan:
              </div>
              <div className="font-mono font-bold text-[#1A241E] mt-0.5">
                INV/{order.order_code}
              </div>
              <div className="text-[#6B7280] text-xs mt-0.5">
                {order.shipments.length > 0
                  ? `${order.shipments.length} Koli Kargo`
                  : order.shipping_city_name}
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
                {order.order_items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#1A241E]">
                        {item.product_name_snapshot}
                      </div>
                      <div className="text-[11px] text-[#6B7280]">
                        Varian: {item.variant_label_snapshot}
                        {item.include_assembly
                          ? ` • + Jasa Rakit (${formatRupiah(item.assembly_fee_snapshot)})`
                          : ''}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center font-medium text-[#4B5563]">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#1A241E]">
                      {formatRupiah(item.unit_price_snapshot * item.quantity)}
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
                {formatRupiah(order.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#4B5563]">
              <span>Jasa Perakitan</span>
              <span className="font-semibold text-[#1A241E]">
                {formatRupiah(order.assembly_total)}
              </span>
            </div>
            <div className="flex justify-between text-[#4B5563]">
              <span>Ongkos Kirim Kargo</span>
              <span className="font-semibold text-[#1A241E]">
                {formatRupiah(order.shipping_cost)}
              </span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-[#047857]">
                <span>Diskon Promo ({order.promo_code ?? 'PROMO'})</span>
                <span className="font-bold">
                  -{formatRupiah(order.discount_amount)}
                </span>
              </div>
            )}
            <div className="flex justify-between font-extrabold text-[#1A241E] text-sm sm:text-base pt-2 border-t border-[#E5E7EB]">
              <span>Total Dibayar</span>
              <span className="text-[#DB9558]">
                {formatRupiah(order.grand_total)}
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
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
