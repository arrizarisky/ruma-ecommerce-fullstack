'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertInfoIcon,
  ArrowRightIcon,
  CloseIcon,
  DownloadIcon,
  LockPrivacyIcon,
  MapPinIcon,
  PackageBoxIcon,
  ShieldAlertIcon,
  SpinnerIcon,
  TruckDeliveryIcon,
  WrenchAssemblyIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import type { AuthenticatedOrderDetailDTO } from '@/types/tracking';
import { ShipmentPackageTimeline } from './ShipmentPackageTimeline';

interface OrderTrackingModalProps {
  orderCode: string | null;
  isOpen: boolean;
  onClose: () => void;
}

type ModalTab = 'tracking' | 'manuals' | 'aftersales';

interface ModalFetchState {
  orderCode: string;
  detail: AuthenticatedOrderDetailDTO | null;
  error: string | null;
}

export function OrderTrackingModal({
  orderCode,
  isOpen,
  onClose,
}: OrderTrackingModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('tracking');
  const [fetchState, setFetchState] = useState<ModalFetchState | null>(null);
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (!isOpen || !orderCode) return;

    const controller = new AbortController();

    fetch(`/api/orders/${encodeURIComponent(orderCode)}`, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (res) => {
        const body = (await res.json()) as {
          data?: AuthenticatedOrderDetailDTO;
          error?: string;
        };
        if (!res.ok || !body.data) {
          throw new Error(body.error ?? 'Gagal memuat detail pengiriman.');
        }
        setFetchState({ orderCode, detail: body.data, error: null });
        setSelectedShipmentId(body.data.shipments[0]?.id ?? null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setFetchState({
          orderCode,
          detail: null,
          error:
            err instanceof Error
              ? err.message
              : 'Gagal memuat detail pelacakan pesanan.',
        });
      });

    return () => {
      controller.abort();
    };
  }, [isOpen, orderCode]);

  if (!isOpen || !orderCode) return null;

  const isCurrentOrderLoaded = fetchState?.orderCode === orderCode;
  const isLoading = !isCurrentOrderLoaded;
  const detail = isCurrentOrderLoaded ? fetchState.detail : null;
  const errorMessage = isCurrentOrderLoaded ? fetchState.error : null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/55 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Preview pelacakan pesanan ${orderCode}`}
    >
      <div
        className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-[#F3F4F6] max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#F3F4F6] flex items-center justify-between bg-[#FCFBF8]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#1A241E] text-white flex items-center justify-center shrink-0">
              <TruckDeliveryIcon className="w-5 h-5 text-[#DB9558]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-[#1A241E] truncate">
                Preview Pelacakan #{orderCode}
              </h2>
              <p className="text-xs text-[#6B7280] truncate">
                {detail
                  ? `${detail.courier_service} • ${detail.shipments.length} paket pengiriman`
                  : 'Memuat data resi multi-paket...'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal pelacakan"
            className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-6 pt-3 bg-white border-b border-[#F3F4F6] flex gap-2 overflow-x-auto text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('tracking')}
            className={`pb-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'tracking'
                ? 'border-[#DB9558] text-[#1A241E] font-bold'
                : 'border-transparent text-[#6B7280] hover:text-[#1A241E]'
            }`}
          >
            <PackageBoxIcon className="w-4 h-4 text-[#97A87A]" />
            <span>
              Multi-Package ({detail?.shipments.length ?? 0} Koli)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('manuals')}
            className={`pb-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'manuals'
                ? 'border-[#DB9558] text-[#1A241E] font-bold'
                : 'border-transparent text-[#6B7280] hover:text-[#1A241E]'
            }`}
          >
            <WrenchAssemblyIcon className="w-4 h-4 text-[#97A87A]" />
            <span>Panduan Perakitan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('aftersales')}
            className={`pb-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'aftersales'
                ? 'border-[#DB9558] text-[#1A241E] font-bold'
                : 'border-transparent text-[#6B7280] hover:text-[#1A241E]'
            }`}
          >
            <ShieldAlertIcon className="w-4 h-4 text-[#DB9558]" />
            <span>Ulasan &amp; Garansi</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {isLoading ? (
            <div className="py-14 flex flex-col items-center justify-center gap-3 text-[#6B7280]">
              <SpinnerIcon className="w-7 h-7 animate-spin text-[#DB9558]" />
              <p className="text-xs sm:text-sm font-medium">
                Memuat riwayat perjalanan paket Anda...
              </p>
            </div>
          ) : errorMessage ? (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-3">
              <AlertInfoIcon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <p className="font-semibold">{errorMessage}</p>
            </div>
          ) : detail ? (
            <>
              {activeTab === 'tracking' && (
                <div className="space-y-5">
                  <ShipmentPackageTimeline
                    orderStatus={detail.status}
                    shipments={detail.shipments}
                    combinedEvents={detail.shipment_events}
                    items={detail.order_items}
                    selectedShipmentId={selectedShipmentId}
                    onSelectShipmentId={setSelectedShipmentId}
                  />

                  <div className="p-4 rounded-xl bg-[#FCFBF8] border border-[#F3F4F6] flex items-start gap-3 text-xs">
                    <MapPinIcon className="w-4 h-4 text-[#DB9558] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-[#1A241E]">
                        Tujuan Pengiriman:
                      </div>
                      <div className="text-[#4B5563] mt-0.5">
                        {detail.shipping_address?.recipientName || 'Pelanggan RUMA'}
                        {detail.shipping_address?.phone
                          ? ` (${detail.shipping_address.phone})`
                          : ''}
                      </div>
                      <div className="text-[#6B7280] mt-0.5 leading-relaxed">
                        {detail.shipping_address?.address
                          ? `${detail.shipping_address.address}, ${detail.shipping_address.cityName}`
                          : detail.shipping_city_name}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'manuals' && (
                <div className="space-y-3">
                  {detail.order_items.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-white border border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-14 rounded-xl bg-[#F3F4F6] border border-[#F3F4F6] overflow-hidden relative shrink-0">
                          {item.image_url ? (
                            <ImageWithSkeleton
                              src={item.image_url}
                              alt={item.product_name_snapshot}
                              objectFit="cover"
                              sizes="56px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#9CA3AF]">
                              <WrenchAssemblyIcon className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-xs sm:text-sm text-[#1A241E] truncate">
                            {item.product_name_snapshot}
                          </p>
                          <p className="text-[11px] text-[#6B7280]">
                            {item.variant_label_snapshot}
                            {item.assembly_difficulty
                              ? ` • ${item.assembly_difficulty}`
                              : ''}
                          </p>
                        </div>
                      </div>

                      {item.is_delivered && item.assembly_manual_url ? (
                        <a
                          href={item.assembly_manual_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                        >
                          <DownloadIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                          <span>Unduh Manual PDF</span>
                        </a>
                      ) : (
                        <span className="px-3 py-1.5 rounded-xl bg-[#F3F4F6] text-[#6B7280] text-[11px] font-medium inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto">
                          <LockPrivacyIcon className="w-3.5 h-3.5" />
                          <span>Tersedia saat paket tiba</span>
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'aftersales' && (
                <div className="p-5 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] space-y-3 text-xs sm:text-sm">
                  <h3 className="font-bold text-[#1A241E]">
                    Ulasan Terverifikasi &amp; Klaim Garansi Video Unboxing
                  </h3>
                  <p className="text-[#4B5563] leading-relaxed">
                    Untuk pesanan berstatus <em>delivered</em> atau{' '}
                    <em>completed</em>, Anda dapat menulis ulasan terverifikasi
                    bertag ukuran ruang di halaman detail pesanan atau
                    mengajukan klaim garansi dengan video unboxing privat
                    (MP4/WebM maks. 30 MB).
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <Link
                      href={`/orders/${encodeURIComponent(orderCode)}`}
                      onClick={onClose}
                      className="px-4 py-2 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold transition-colors"
                    >
                      Buka Detail Pesanan &amp; Ulasan
                    </Link>
                    <Link
                      href={`/account?tab=claims&order=${encodeURIComponent(orderCode)}`}
                      onClick={onClose}
                      className="px-4 py-2 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-[#1A241E] text-xs font-semibold transition-colors"
                    >
                      Ajukan Klaim Garansi
                    </Link>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-4 sm:px-6 border-t border-[#F3F4F6] bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/orders/${encodeURIComponent(orderCode)}`}
            onClick={onClose}
            className="text-xs font-bold text-[#1A241E] hover:text-[#DB9558] hover:underline inline-flex items-center gap-1 transition-colors"
          >
            <span>Buka Halaman Pelacakan Penuh</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
