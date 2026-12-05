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
  Lock,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  Star,
  Wrench,
} from 'lucide-react';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate, formatRupiah } from '@/lib/formatters';
import type {
  AuthenticatedOrderDetailDTO,
  AuthenticatedOrderItemDetailDTO,
} from '@/types/tracking';
import { LiveCargoMapSection } from './LiveCargoMapSection';
import { OrderInvoiceModal } from './OrderInvoiceModal';
import { ShipmentPackageTimeline } from './ShipmentPackageTimeline';
import { TrackingProgressStepper } from './TrackingProgressStepper';
import {
  getOrderStatusBadge,
  TrackingBannerHeader,
  TrackingValuePropsStrip,
} from './TrackingSharedChrome';
import { WriteReviewModal } from './WriteReviewModal';

interface OrderTrackingDetailViewProps {
  initialOrder: AuthenticatedOrderDetailDTO;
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

  const statusBadge = getOrderStatusBadge(order.status);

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
    <div className="w-full bg-white min-h-screen text-[#222222]">
      {/* Exact same Banner Header as /track */}
      <TrackingBannerHeader orderCode={order.order_code} />

      {/* Main Container — Identical width & vertical rhythm to /track */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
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

        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Top Title & Order ID Header (Same layout & buttons as /track) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
                  Order Status
                </h2>
                <span
                  className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold border ${statusBadge.className}`}
                >
                  {statusBadge.label}
                </span>
              </div>
              <p className="text-sm sm:text-base font-semibold text-gray-700 font-mono">
                Order ID : #{order.order_code}
              </p>
              <p className="text-xs text-gray-500">
                {order.courier_service} • Dibuat {formatDate(order.created_at)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/account?tab=orders"
                className="px-4 py-2 rounded-full border border-gray-300 hover:border-gray-400 bg-white text-gray-700 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 shadow-2xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Pesanan</span>
              </Link>

              <button
                type="button"
                id="refresh-order-tracking-btn"
                onClick={() => void handleRefreshStatus()}
                disabled={isRefreshing}
                className="px-4 py-2 rounded-full border border-gray-300 hover:border-gray-400 bg-white text-gray-700 text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#1E3A2B] ${
                    isRefreshing ? 'animate-spin' : ''
                  }`}
                />
                <span>{isRefreshing ? 'Menyegarkan...' : 'Segarkan'}</span>
              </button>

              {order.status === 'pending_payment' &&
                order.payment?.snap_redirect_url && (
                  <a
                    href={order.payment.snap_redirect_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-full bg-[#FAB836] hover:bg-[#e5a624] text-gray-950 text-xs font-bold transition-all shadow-2xs inline-flex items-center gap-1.5"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Lanjutkan Pembayaran</span>
                  </a>
                )}

              <button
                type="button"
                onClick={() => setShowInvoiceModal(true)}
                className="px-4 py-2 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs font-semibold transition-all shadow-2xs cursor-pointer"
              >
                Download Invoice
              </button>
            </div>
          </div>

          {/* 1. HORIZONTAL PROGRESS STEPPER */}
          <TrackingProgressStepper
            orderStatus={order.status}
            createdAt={order.created_at}
            shipments={order.shipments}
            selectedShipmentId={selectedShipmentId}
          />

          {/* 2. LIVE INTERACTIVE LEAFLET MAP SECTION (WITH MOBIL BOX MARKER) */}
          <LiveCargoMapSection
            orderCode={order.order_code}
            orderStatus={order.status}
            courierService={order.courier_service}
            shipments={order.shipments}
            selectedShipmentId={selectedShipmentId}
            destinationCityName={order.shipping_city_name}
          />

          {/* 3. RIWAYAT PERJALANAN & MULTI-PACKAGE TIMELINE */}
          <ShipmentPackageTimeline
            orderStatus={order.status}
            shipments={order.shipments}
            combinedEvents={order.shipment_events}
            items={order.order_items}
            selectedShipmentId={selectedShipmentId}
            onSelectShipmentId={setSelectedShipmentId}
          />

          {/* 4. PRODUCTS CARD (Identical style to /track + owner after-sales controls) */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-6">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                Products
              </h3>
              <span className="text-xs font-semibold text-gray-500">
                {order.order_items.length} item
              </span>
            </div>

            <div className="divide-y divide-gray-100">
              {order.order_items.map((item) => {
                const isExpanded = expandedManualItemId === item.id;
                const canShowSteps =
                  item.is_delivered && item.assembly_steps.length > 0;

                return (
                  <div
                    key={item.id}
                    className="py-5 first:pt-0 last:pb-0 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                        <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0 overflow-hidden relative">
                          {item.image_url ? (
                            <ImageWithSkeleton
                              src={item.image_url}
                              alt={item.product_name_snapshot}
                              objectFit="cover"
                              sizes="72px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <Package className="w-5 h-5" />
                            </div>
                          )}
                        </div>

                        <div className="space-y-1 min-w-0">
                          {item.product_slug ? (
                            <Link
                              href={`/products/${encodeURIComponent(item.product_slug)}`}
                              className="text-sm sm:text-base font-bold text-gray-900 hover:text-[#1E3A2B] transition-colors leading-snug block truncate"
                            >
                              {item.product_name_snapshot}
                            </Link>
                          ) : (
                            <h4 className="text-sm sm:text-base font-bold text-gray-900 leading-snug truncate">
                              {item.product_name_snapshot}
                            </h4>
                          )}
                          <p className="text-xs sm:text-sm text-gray-500 font-medium">
                            Color : {item.variant_label_snapshot} &nbsp;|&nbsp;{' '}
                            {item.quantity} Qty.
                          </p>
                          {item.include_assembly && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1E3A2B]">
                              <Wrench className="w-3 h-3" />
                              <span>
                                Termasuk Jasa Perakitan (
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

                    {/* Assembly Manual & Verified Review Controls */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {item.is_delivered ? (
                        <>
                          {item.assembly_manual_url && (
                            <a
                              href={item.assembly_manual_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-1.5 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <Download className="w-3.5 h-3.5 text-[#F6B73C]" />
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
                              className="px-3.5 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50 text-gray-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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
                                  className="px-3.5 py-1.5 rounded-full border border-[#7A907C]/40 bg-[#7A907C]/10 hover:bg-[#7A907C]/15 text-[#1E3A2B] text-xs font-semibold inline-flex items-center gap-1.5"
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
                                className="px-3.5 py-1.5 rounded-full border border-[#FAB836] bg-[#FFFBF0] hover:bg-[#FEF3C7] text-[#92400E] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <Star className="w-3.5 h-3.5 fill-[#FAB836] text-[#FAB836]" />
                                <span>Tulis Ulasan Pembeli</span>
                              </button>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 text-gray-500 text-[11px] font-medium">
                              <Lock className="w-3 h-3" />
                              <span>Ulasan terbuka saat semua paket tiba</span>
                            </span>
                          )}
                        </>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-500 text-[11px] font-medium">
                          <Lock className="w-3 h-3" />
                          <span>
                            Panduan rakit &amp; ulasan terbuka setelah paket
                            tiba (delivered)
                          </span>
                        </div>
                      )}
                    </div>

                    {isExpanded && canShowSteps && (
                      <div className="p-4 rounded-xl bg-[#F7F8FA] border border-gray-200/80 space-y-2.5 text-xs">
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
                              className="p-2.5 rounded-lg bg-white border border-gray-100"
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

          {/* 5. OWNER ADDRESS, BILLING & WARRANTY CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Decrypted Address Card (Owner / Admin Only) */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-3">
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

            {/* Cost Summary + Warranty */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <div className="space-y-2.5 text-xs sm:text-sm">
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
                <div className="flex justify-between text-sm sm:text-base font-extrabold text-gray-900 pt-2.5 border-t border-gray-100">
                  <span>Total</span>
                  <span className="text-[#1E3A2B]">
                    {formatRupiah(order.grand_total)}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                  <ShieldCheck className="w-4 h-4 text-[#7A907C]" />
                  <span>Purna Jual &amp; Klaim Garansi</span>
                </span>
                <Link
                  href={`/account?tab=claims&order=${encodeURIComponent(order.order_code)}`}
                  className="px-3.5 py-1.5 rounded-full border border-gray-300 bg-[#F7F8FA] hover:bg-gray-100 text-xs font-bold text-gray-800 transition-colors"
                >
                  Buka Pusat Garansi
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Exact same 3 Value Props Strip as /track */}
        <TrackingValuePropsStrip />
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
