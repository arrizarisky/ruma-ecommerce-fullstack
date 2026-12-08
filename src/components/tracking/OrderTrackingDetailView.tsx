'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  CreditCardIcon,
  DownloadIcon,
  LockPrivacyIcon,
  MapPinIcon,
  PackageBoxIcon,
  RefreshIcon,
  ShieldWarrantyIcon,
  StarRatingIcon,
  WrenchAssemblyIcon,
} from '@/components/ui/RumaIcons';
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
      setRefreshError('Koneksi terganggu. Mohon coba beberapa saat lagi.');
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="w-full bg-white min-h-screen text-[#1A241E]">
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
            className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857] text-xs font-semibold flex items-center gap-2"
          >
            <CheckCircleIcon className="w-4 h-4 text-[#97A87A] shrink-0" />
            <span>{reviewSuccessMessage}</span>
          </div>
        )}

        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Top Title & Order ID Header (Same layout & buttons as /track) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A241E] tracking-tight">
                  Order Status
                </h2>
                <span
                  className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold border ${statusBadge.className}`}
                >
                  {statusBadge.label}
                </span>
                {order.payment?.installmentTerm && (
                  <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold border border-[#FDE68A] bg-[#FCF9EA] text-[#92400E]">
                    <CreditCardIcon className="w-3 h-3 text-[#DB9558]" />
                    <span>Cicilan 0% ({order.payment.installmentTerm}x)</span>
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base font-semibold text-[#4B5563] font-mono">
                Order ID : #{order.order_code}
              </p>
              <p className="text-xs text-[#6B7280]">
                {order.courier_service} • Dibuat {formatDate(order.created_at)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/account?tab=orders"
                className="px-4 py-2 rounded-full border border-[#E5E7EB] hover:border-[#D1D5DB] bg-white text-[#4B5563] text-xs font-semibold transition-colors inline-flex items-center gap-1.5 shadow-2xs"
              >
                <ArrowLeftIcon className="w-3.5 h-3.5" />
                <span>Kembali ke Pesanan</span>
              </Link>

              <button
                type="button"
                id="refresh-order-tracking-btn"
                onClick={() => void handleRefreshStatus()}
                disabled={isRefreshing}
                className="px-4 py-2 rounded-full border border-[#E5E7EB] hover:border-[#1A241E] bg-white text-[#4B5563] text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs disabled:opacity-60"
              >
                <RefreshIcon
                  className={`w-3.5 h-3.5 text-[#DB9558] ${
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
                    className="px-4 py-2 rounded-full bg-[#DB9558] hover:bg-[#DB9558]/90 text-[#1A241E] text-xs font-bold transition-all shadow-2xs inline-flex items-center gap-1.5"
                  >
                    <CreditCardIcon className="w-3.5 h-3.5" />
                    <span>Lanjutkan Pembayaran</span>
                  </a>
                )}

              <button
                type="button"
                onClick={() => setShowInvoiceModal(true)}
                className="px-4 py-2 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold transition-all shadow-2xs cursor-pointer"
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
          <div className="bg-white rounded-2xl border border-[#F3F4F6] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-6">
              <h3 className="text-base sm:text-lg font-bold text-[#1A241E]">
                Products
              </h3>
              <span className="text-xs font-semibold text-[#6B7280]">
                {order.order_items.length} item
              </span>
            </div>

            <div className="divide-y divide-[#F3F4F6]">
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
                        <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl bg-[#F3F4F6] border border-[#F3F4F6] flex items-center justify-center shrink-0 overflow-hidden relative">
                          {item.image_url ? (
                            <ImageWithSkeleton
                              src={item.image_url}
                              alt={item.product_name_snapshot}
                              objectFit="cover"
                              sizes="72px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#9CA3AF]">
                              <PackageBoxIcon className="w-5 h-5" />
                            </div>
                          )}
                        </div>

                        <div className="space-y-1 min-w-0">
                          {item.product_slug ? (
                            <Link
                              href={`/products/${encodeURIComponent(item.product_slug)}`}
                              className="text-sm sm:text-base font-bold text-[#1A241E] hover:text-[#DB9558] transition-colors leading-snug block truncate"
                            >
                              {item.product_name_snapshot}
                            </Link>
                          ) : (
                            <h4 className="text-sm sm:text-base font-bold text-[#1A241E] leading-snug truncate">
                              {item.product_name_snapshot}
                            </h4>
                          )}
                          <p className="text-xs sm:text-sm text-[#6B7280] font-medium">
                            Color : {item.variant_label_snapshot} &nbsp;|&nbsp;{' '}
                            {item.quantity} Qty.
                          </p>
                          {item.include_assembly && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#97A87A]">
                              <WrenchAssemblyIcon className="w-3 h-3" />
                              <span>
                                Termasuk Jasa Perakitan (
                                {formatRupiah(item.assembly_fee_snapshot)})
                              </span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-[#1A241E]">
                          {formatRupiah(
                            item.unit_price_snapshot * item.quantity
                          )}
                        </p>
                        <p className="text-[11px] text-[#9CA3AF] mt-0.5">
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
                              className="px-3.5 py-1.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <DownloadIcon className="w-3.5 h-3.5 text-[#DB9558]" />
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
                              className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#1A241E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <WrenchAssemblyIcon className="w-3.5 h-3.5 text-[#97A87A]" />
                              <span>
                                Langkah Rakit ({item.assembly_steps.length})
                              </span>
                              <ChevronDownIcon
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
                                  className="px-3.5 py-1.5 rounded-full border border-[#D1FAE5] bg-[#ECFDF5] hover:bg-[#D1FAE5]/50 text-[#047857] text-xs font-semibold inline-flex items-center gap-1.5"
                                >
                                  <StarRatingIcon filled className="w-3.5 h-3.5 text-[#F59E0B]" />
                                  <span>Lihat Ulasan Anda</span>
                                </Link>
                              )
                            ) : (
                              <button
                                type="button"
                                id={`write-review-btn-${item.id}`}
                                onClick={() => setReviewingItem(item)}
                                className="px-3.5 py-1.5 rounded-full border border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <StarRatingIcon filled className="w-3.5 h-3.5 text-[#F59E0B]" />
                                <span>Tulis Ulasan Pembeli</span>
                              </button>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F3F4F6] text-[#6B7280] text-[11px] font-medium">
                              <LockPrivacyIcon className="w-3 h-3" />
                              <span>Ulasan terbuka saat semua paket tiba</span>
                            </span>
                          )}
                        </>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F4F6] text-[#6B7280] text-[11px] font-medium">
                          <LockPrivacyIcon className="w-3 h-3" />
                          <span>
                            Panduan rakit &amp; ulasan terbuka setelah paket
                            tiba (delivered)
                          </span>
                        </div>
                      )}
                    </div>

                    {isExpanded && canShowSteps && (
                      <div className="p-4 rounded-xl bg-[#FCFBF8] border border-[#F3F4F6] space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#1A241E]">
                            Panduan Perakitan Langkah-demi-Langkah
                          </span>
                          {item.assembly_difficulty && (
                            <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E5E7EB] text-[11px] font-semibold text-[#4B5563]">
                              Tingkat: {item.assembly_difficulty}
                            </span>
                          )}
                        </div>
                        <ol className="space-y-2">
                          {item.assembly_steps.map((step) => (
                            <li
                              key={step.step}
                              className="p-2.5 rounded-lg bg-white border border-[#F3F4F6]"
                            >
                              <span className="font-bold text-[#DB9558]">
                                Langkah {step.step}: {step.title}
                              </span>
                              <p className="text-[#4B5563] mt-0.5 leading-relaxed">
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
            <div className="bg-white rounded-2xl border border-[#F3F4F6] p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1A241E]">
                <MapPinIcon className="w-4 h-4 text-[#DB9558]" />
                <span>Alamat Tujuan Pengiriman</span>
              </div>

              <div className="text-xs sm:text-sm text-[#4B5563] space-y-1">
                <p className="font-bold text-[#1A241E]">
                  {order.shipping_address?.recipientName || 'Pelanggan RUMA'}
                </p>
                {order.shipping_address?.phone && (
                  <p className="text-[#4B5563]">{order.shipping_address.phone}</p>
                )}
                <p className="text-[#4B5563] leading-relaxed">
                  {order.shipping_address?.address
                    ? `${order.shipping_address.address}, ${order.shipping_address.cityName}${order.shipping_address.provinceName ? `, ${order.shipping_address.provinceName}` : ''} ${order.shipping_address.postalCode}`.trim()
                    : order.shipping_city_name}
                </p>
              </div>

              <div className="pt-2 border-t border-[#F3F4F6] text-[11px] text-[#6B7280] flex items-center gap-1.5">
                <CheckCircleIcon className="w-3.5 h-3.5 text-[#97A87A] shrink-0" />
                <span>Alamat pengiriman terlindungi &amp; terjaga kerahasiaannya</span>
              </div>
            </div>

            {/* Cost Summary + Warranty */}
            <div className="bg-white rounded-2xl border border-[#F3F4F6] p-6 shadow-xs space-y-4">
              <div className="space-y-2.5 text-xs sm:text-sm">
                <h3 className="text-sm font-bold text-[#1A241E] pb-2 border-b border-[#F3F4F6]">
                  Rincian Tagihan
                </h3>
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
                    <span>
                      Diskon Promo ({order.promo_code ?? 'PROMO'})
                    </span>
                    <span className="font-bold">
                      -{formatRupiah(order.discount_amount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm sm:text-base font-extrabold text-[#1A241E] pt-2.5 border-t border-[#F3F4F6]">
                  <span>Total</span>
                  <span className="text-[#DB9558]">
                    {formatRupiah(order.grand_total)}
                  </span>
                </div>
                {order.payment?.installmentTerm && (
                  <div className="flex justify-between items-center text-xs pt-1 text-[#92400E]">
                    <span className="font-medium">Skema Pembayaran</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FCF9EA] border border-[#FDE68A] font-bold">
                      <CreditCardIcon className="w-3 h-3 text-[#DB9558]" />
                      <span>Cicilan 0% ({order.payment.installmentTerm}x)</span>
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#F3F4F6] flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563]">
                  <ShieldWarrantyIcon className="w-4 h-4 text-[#97A87A]" />
                  <span>Purna Jual &amp; Klaim Garansi</span>
                </span>
                <Link
                  href={`/account?tab=claims&order=${encodeURIComponent(order.order_code)}`}
                  className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-[#FCFBF8] hover:bg-[#FAFAF7] text-xs font-bold text-[#1A241E] transition-colors"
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
