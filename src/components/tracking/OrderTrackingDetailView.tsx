'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Download,
  FileText,
  Lock,
  MapPin,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Wrench,
} from 'lucide-react';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate, formatRupiah } from '@/lib/formatters';
import type { OrderStatus } from '@/types/database';
import type {
  AuthenticatedOrderDetailDTO,
  AuthenticatedOrderItemDetailDTO,
} from '@/types/tracking';
import { OrderInvoiceModal } from './OrderInvoiceModal';
import { ShipmentPackageTimeline } from './ShipmentPackageTimeline';
import { TrackingProgressStepper } from './TrackingProgressStepper';
import { WriteReviewModal } from './WriteReviewModal';

interface OrderTrackingDetailViewProps {
  initialOrder: AuthenticatedOrderDetailDTO;
}

function getOrderStatusLabel(status: OrderStatus): {
  label: string;
  headline: string;
  badgeClass: string;
} {
  switch (status) {
    case 'pending_payment':
      return {
        label: 'Menunggu Pembayaran',
        headline: 'Pesanan Anda sedang menunggu penyelesaian pembayaran Midtrans.',
        badgeClass: 'bg-[#FFFBF0] text-[#B45309] border-[#F5A623]',
      };
    case 'paid':
    case 'processing':
      return {
        label: 'Sedang Diproses',
        headline:
          'Pembayaran diterima. Tim workshop sedang melakukan QC dan pengemasan peti kayu.',
        badgeClass: 'bg-[#FFFBF0] text-[#D97706] border-[#F5A623]',
      };
    case 'partially_shipped':
      return {
        label: 'Dikirim Sebagian',
        headline:
          'Sebagian paket furnitur telah dikirim dan dapat dipantau per koli di bawah ini.',
        badgeClass: 'bg-[#EFF6FF] text-[#2563EB] border-[#3B82F6]',
      };
    case 'shipped':
      return {
        label: 'Dalam Pengiriman',
        headline: 'Seluruh paket kargo sedang menuju alamat pengiriman Anda.',
        badgeClass: 'bg-[#EFF6FF] text-[#2563EB] border-[#3B82F6]',
      };
    case 'delivered':
    case 'completed':
      return {
        label: 'Tiba di Tujuan',
        headline:
          'Seluruh paket telah tiba. Panduan perakitan digital kini terbuka untuk produk Anda.',
        badgeClass: 'bg-[#ECFDF5] text-[#059669] border-[#10B981]',
      };
    case 'cancelled':
    case 'refunded':
      return {
        label: status === 'refunded' ? 'Dana Dikembalikan' : 'Dibatalkan',
        headline: 'Pesanan ini telah dibatalkan.',
        badgeClass: 'bg-[#FEF2F2] text-[#DC2626] border-[#EF4444]',
      };
  }
}

export function OrderTrackingDetailView({
  initialOrder,
}: OrderTrackingDetailViewProps) {
  const router = useRouter();
  const [order, setOrder] = useState<AuthenticatedOrderDetailDTO>(initialOrder);
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(
    initialOrder.shipments[0]?.id ?? null
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [reviewSuccessMessage, setReviewSuccessMessage] = useState<string | null>(
    null
  );
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [reviewingItem, setReviewingItem] =
    useState<AuthenticatedOrderItemDetailDTO | null>(null);
  const [expandedManualItemId, setExpandedManualItemId] = useState<
    string | null
  >(null);

  const isParentOrderDelivered =
    order.status === 'delivered' || order.status === 'completed';

  const handleReviewSubmitted = (orderItemId: string) => {
    setOrder((prev) => ({
      ...prev,
      order_items: prev.order_items.map((it) =>
        it.id === orderItemId ? { ...it, has_review: true } : it
      ),
    }));
    setReviewSuccessMessage(
      'Terima kasih! Ulasan terverifikasi Anda telah diterbitkan di halaman produk.'
    );
    router.refresh();
  };

  const statusMeta = getOrderStatusLabel(order.status);
  const earliestEta =
    order.shipments.find((s) => s.estimated_delivery)?.estimated_delivery ??
    null;

  const handleRefreshStatus = async () => {
    setIsRefreshing(true);
    setRefreshError(null);
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(order.order_code)}`,
        { cache: 'no-store' }
      );
      const body = (await response.json()) as {
        data?: AuthenticatedOrderDetailDTO;
        error?: string;
      };
      if (!response.ok || !body.data) {
        setRefreshError(body.error ?? 'Gagal menyegarkan status pengiriman.');
        return;
      }
      setOrder(body.data);
      if (
        !selectedShipmentId ||
        !body.data.shipments.some((s) => s.id === selectedShipmentId)
      ) {
        setSelectedShipmentId(body.data.shipments[0]?.id ?? null);
      }
    } catch {
      setRefreshError('Gagal menghubungi server. Coba beberapa saat lagi.');
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen text-[#222222]">
      {/* Sticky Top Action Bar */}
      <div className="border-b border-[#EAEAEA] bg-white sticky top-0 z-30 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/account?tab=orders"
              className="p-2 sm:px-3.5 sm:py-2 rounded-xl border border-[#EAEAEA] hover:border-[#D4D4D8] hover:bg-[#F4F4F5] text-[#222222] font-semibold text-xs sm:text-sm flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Kembali ke Pesanan</span>
              <span className="sm:hidden">Kembali</span>
            </Link>

            <div className="h-4 w-px bg-[#EAEAEA] hidden sm:block" />

            <div className="flex items-center gap-2 text-xs text-[#71717A]">
              <span className="hidden md:inline">Pesanan Saya</span>
              <span className="hidden md:inline text-[#D4D4D8]">/</span>
              <span className="font-mono font-bold text-[#222222]">
                #{order.order_code}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${statusMeta.badgeClass}`}
            >
              {statusMeta.label}
            </span>

            <button
              type="button"
              id="refresh-order-tracking-btn"
              onClick={() => void handleRefreshStatus()}
              disabled={isRefreshing}
              className="py-1.5 px-3.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-800 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#1E3A2B] ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
              />
              <span>{isRefreshing ? 'Menyegarkan...' : 'Segarkan'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowInvoiceModal(true)}
              className="py-1.5 px-3.5 rounded-xl bg-[#1E3A2B] hover:bg-[#284E3A] text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Invoice</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
        {refreshError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {refreshError}
          </div>
        )}

        {reviewSuccessMessage && (
          <div
            role="status"
            className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{reviewSuccessMessage}</span>
          </div>
        )}

        {/* Headline Status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Pelacakan Pengiriman Multi-Paket
            </h1>
            <p className="text-xs sm:text-sm text-gray-600">
              {statusMeta.headline}
            </p>
          </div>

          {order.status === 'pending_payment' &&
            order.payment?.snap_redirect_url && (
              <a
                href={order.payment.snap_redirect_url}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-6 rounded-full bg-[#FAB836] hover:bg-[#e5a624] text-gray-950 font-bold text-xs sm:text-sm transition-all shadow-xs inline-flex items-center gap-2 self-start sm:self-auto"
              >
                <CreditCard className="w-4 h-4" />
                <span>Lanjutkan Pembayaran</span>
              </a>
            )}
        </div>

        {/* Golden Info Strip */}
        <div className="bg-[#F6B73C] rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-xs text-gray-950">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div>
              <p className="text-xs text-gray-900/75 font-medium mb-1">
                Kode Pesanan
              </p>
              <p className="text-sm sm:text-base font-bold font-mono tracking-wide">
                #{order.order_code}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-900/75 font-medium mb-1">
                Total Tagihan
              </p>
              <p className="text-sm sm:text-base font-bold">
                {formatRupiah(order.grand_total)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-900/75 font-medium mb-1">
                Pembayaran &amp; Kargo
              </p>
              <p className="text-sm sm:text-base font-bold truncate">
                {order.payment?.payment_type ?? order.courier_service}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-900/75 font-medium mb-1">
                {earliestEta ? 'Estimasi Tiba' : 'Tanggal Pesanan'}
              </p>
              <p className="text-sm sm:text-base font-bold">
                {formatDate(earliestEta ?? order.created_at)}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Stepper */}
        <TrackingProgressStepper
          orderStatus={order.status}
          createdAt={order.created_at}
          shipments={order.shipments}
          selectedShipmentId={selectedShipmentId}
        />

        {/* Multi-Package Selector & Timeline */}
        <ShipmentPackageTimeline
          orderStatus={order.status}
          shipments={order.shipments}
          combinedEvents={order.shipment_events}
          items={order.order_items}
          selectedShipmentId={selectedShipmentId}
          onSelectShipmentId={setSelectedShipmentId}
        />

        {/* Lower Details Grid: Items + Assembly Manuals | Destination + Cost Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items & Digital Assembly Manuals */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/90 shadow-2xs p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3.5">
                <h2 className="text-base sm:text-lg font-bold text-gray-900">
                  Item Pesanan &amp; Panduan Rakit Digital
                </h2>
                <span className="text-xs text-gray-500 font-medium">
                  {order.order_items.length} item
                </span>
              </div>

              <div className="divide-y divide-gray-100">
                {order.order_items.map((item) => {
                  const isExpanded = expandedManualItemId === item.id;
                  const canShowSteps =
                    item.is_delivered && item.assembly_steps.length > 0;

                  return (
                    <div key={item.id} className="py-5 first:pt-0 last:pb-0 space-y-3.5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 shrink-0 overflow-hidden relative">
                            {item.image_url ? (
                              <ImageWithSkeleton
                                src={item.image_url}
                                alt={item.product_name_snapshot}
                                objectFit="cover"
                                sizes="64px"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <ShoppingBag className="w-5 h-5" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 space-y-1">
                            {item.product_slug ? (
                              <Link
                                href={`/products/${encodeURIComponent(item.product_slug)}`}
                                className="text-sm sm:text-base font-bold text-gray-900 hover:text-[#1E3A2B] transition-colors block truncate"
                              >
                                {item.product_name_snapshot}
                              </Link>
                            ) : (
                              <h3 className="text-sm sm:text-base font-bold text-gray-900 truncate">
                                {item.product_name_snapshot}
                              </h3>
                            )}

                            <p className="text-xs text-gray-500">
                              Varian: {item.variant_label_snapshot} • Qty:{' '}
                              {item.quantity}
                            </p>

                            {item.dimensions_cm && (
                              <p className="text-[11px] text-gray-400">
                                Dimensi: {item.dimensions_cm.length} ×{' '}
                                {item.dimensions_cm.width} ×{' '}
                                {item.dimensions_cm.height} cm
                              </p>
                            )}

                            {item.include_assembly && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A2B]">
                                <Wrench className="w-3 h-3" />
                                <span>
                                  Termasuk Jasa Perakitan Teknisi (
                                  {formatRupiah(item.assembly_fee_snapshot)})
                                </span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-gray-900">
                            {formatRupiah(
                              item.unit_price_snapshot * item.quantity
                            )}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            @ {formatRupiah(item.unit_price_snapshot)}
                          </p>
                        </div>
                      </div>

                      {/* Assembly Manual & After-Sales Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                        {item.is_delivered ? (
                          <div className="flex flex-wrap items-center gap-2">
                            {item.assembly_manual_url && (
                              <a
                                href={item.assembly_manual_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3.5 py-2 rounded-xl bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                              >
                                <Download className="w-3.5 h-3.5 text-[#FAB836]" />
                                <span>Unduh Panduan Rakit (PDF)</span>
                              </a>
                            )}

                            {canShowSteps && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedManualItemId(
                                    isExpanded ? null : item.id
                                  )
                                }
                                className="px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Wrench className="w-3.5 h-3.5 text-[#7A907C]" />
                                <span>
                                  Langkah Rakit ({item.assembly_steps.length})
                                </span>
                                <ChevronDown
                                  className={`w-3.5 h-3.5 transition-transform ${
                                    isExpanded ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>
                            )}

                            {isParentOrderDelivered ? (
                              item.has_review ? (
                                item.product_slug && (
                                  <Link
                                    href={`/products/${encodeURIComponent(item.product_slug)}?tab=review#product-tabs-section`}
                                    className="px-3.5 py-2 rounded-xl border border-[#7A907C]/40 bg-[#7A907C]/10 hover:bg-[#7A907C]/15 text-[#1E3A2B] text-xs font-semibold inline-flex items-center gap-1.5"
                                  >
                                    <Star className="w-3.5 h-3.5 fill-[#FAB836] text-[#FAB836]" />
                                    <span>Lihat Ulasan Anda</span>
                                  </Link>
                                )
                              ) : (
                                <button
                                  type="button"
                                  id={`write-review-btn-${item.id}`}
                                  onClick={() => setReviewingItem(item)}
                                  className="px-3.5 py-2 rounded-xl border border-[#FAB836] bg-[#FFFBF0] hover:bg-[#FEF3C7] text-[#92400E] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                  <Star className="w-3.5 h-3.5 fill-[#FAB836] text-[#FAB836]" />
                                  <span>Tulis Ulasan Pembeli</span>
                                </button>
                              )
                            ) : (
                              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-100 text-gray-500 text-[11px] font-medium">
                                <Lock className="w-3 h-3" />
                                <span>
                                  Ulasan terbuka saat semua paket tiba
                                </span>
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 text-gray-500 text-[11px] font-medium">
                            <Lock className="w-3.5 h-3.5" />
                            <span>
                              Panduan rakit &amp; ulasan terbuka otomatis setelah
                              paket berstatus tiba (delivered)
                            </span>
                          </div>
                        )}
                      </div>

                      {isExpanded && canShowSteps && (
                        <div className="p-4 rounded-2xl bg-[#F7F8FA] border border-gray-200/80 space-y-2.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-gray-900">
                              Panduan Perakitan Langkah-demi-Langkah
                            </span>
                            {item.assembly_difficulty && (
                              <span className="px-2.5 py-0.5 rounded-full bg-white border border-gray-200 text-[11px] font-semibold text-gray-700">
                                Tingkat: {item.assembly_difficulty}
                              </span>
                            )}
                          </div>
                          <ol className="space-y-2">
                            {item.assembly_steps.map((step) => (
                              <li
                                key={step.step}
                                className="p-2.5 rounded-xl bg-white border border-gray-100"
                              >
                                <span className="font-bold text-[#1E3A2B]">
                                  Langkah {step.step}: {step.title}
                                </span>
                                <p className="text-gray-600 mt-0.5 leading-relaxed">
                                  {step.instruction}
                                </p>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Decrypted Shipping Address & Payment Summary */}
          <div className="space-y-6">
            {/* Decrypted Address Card (Owner / Admin Only) */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/90 shadow-2xs p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                <MapPin className="w-4 h-4 text-[#C27A62]" />
                <span>Alamat Tujuan Pengiriman</span>
              </div>

              <div className="text-xs sm:text-sm text-gray-700 space-y-1">
                <p className="font-bold text-gray-900">
                  {order.shipping_address?.recipientName || 'Pelanggan RUMA'}
                </p>
                {order.shipping_address?.phone && (
                  <p className="text-gray-600">{order.shipping_address.phone}</p>
                )}
                <p className="text-gray-600 leading-relaxed">
                  {order.shipping_address?.address
                    ? `${order.shipping_address.address}, ${order.shipping_address.cityName}${order.shipping_address.provinceName ? `, ${order.shipping_address.provinceName}` : ''} ${order.shipping_address.postalCode}`.trim()
                    : order.shipping_city_name}
                </p>
              </div>

              <div className="pt-2 border-t border-gray-100 text-[11px] text-gray-500 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#7A907C] shrink-0" />
                <span>Snapshot alamat terenkripsi AES-256-GCM</span>
              </div>
            </div>

            {/* Cost Summary */}
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/90 shadow-2xs p-6 space-y-3 text-xs sm:text-sm">
              <h3 className="text-sm font-bold text-gray-900 pb-2 border-b border-gray-100">
                Rincian Tagihan
              </h3>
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
              <div className="flex justify-between text-sm sm:text-base font-extrabold text-gray-900 pt-3 border-t border-gray-100">
                <span>Total</span>
                <span className="text-[#1E3A2B]">
                  {formatRupiah(order.grand_total)}
                </span>
              </div>
            </div>

            {/* Warranty Shortcut Card */}
            <div className="bg-[#F7F8FA] rounded-2xl sm:rounded-3xl border border-gray-200/80 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-900">
                <ShieldCheck className="w-4 h-4 text-[#7A907C]" />
                <span>Pusat Purna Jual &amp; Klaim Garansi</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                {isParentOrderDelivered
                  ? 'Menemukan kekurangan baut atau kerusakan kargo saat paket tiba? Unggah video unboxing (MP4/WebM maks. 30 MB) untuk mengajukan klaim garansi resmi.'
                  : 'Pengajuan klaim garansi berbasis video unboxing terbuka otomatis setelah seluruh paket pesanan berstatus tiba (delivered).'}
              </p>
              <Link
                href={`/account?tab=claims&order=${encodeURIComponent(order.order_code)}`}
                className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-xs font-bold text-gray-800 transition-colors"
              >
                Buka Pusat Klaim Garansi
              </Link>
            </div>
          </div>
        </div>
      </div>

      <OrderInvoiceModal
        order={order}
        isOpen={showInvoiceModal}
        onClose={() => setShowInvoiceModal(false)}
      />

      <WriteReviewModal
        key={reviewingItem?.id ?? 'closed'}
        item={reviewingItem}
        onClose={() => setReviewingItem(null)}
        onSubmitted={handleReviewSubmitted}
      />
    </div>
  );
}
