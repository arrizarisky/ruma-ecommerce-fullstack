'use client';

import { useState } from 'react';
import {
  CheckIcon,
  ClockTimerIcon,
  CopyIcon,
  MapPinIcon,
  PackageBoxIcon,
  PackageCheckIcon,
  TruckDeliveryIcon,
} from '@/components/ui/RumaIcons';
import { SHIPMENT_STAGE_META } from '@/lib/constants/shipment-simulator';
import { formatDate, formatDateTime } from '@/lib/formatters';
import type { OrderStatus, ShipmentStatus } from '@/types/database';
import type {
  PublicShipmentDTO,
  PublicTimelineEventDTO,
} from '@/types/tracking';

interface ShipmentItemBrief {
  id: string;
  product_name_snapshot: string;
  variant_label_snapshot: string;
  quantity: number;
  shipment_id: string | null;
}

interface ShipmentPackageTimelineProps {
  orderStatus: OrderStatus;
  shipments: PublicShipmentDTO[];
  combinedEvents: PublicTimelineEventDTO[];
  items: ShipmentItemBrief[];
  selectedShipmentId?: string | null;
  onSelectShipmentId?: (shipmentId: string) => void;
}

function getShipmentStatusBadgeClass(status: ShipmentStatus): string {
  switch (status) {
    case 'packed':
      return 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]';
    case 'picked_up':
    case 'in_transit':
    case 'out_for_delivery':
      return 'bg-[#EFF6FF] text-[#2563EB] border-[#3B82F6]';
    case 'delivered':
      return 'bg-[#ECFDF5] text-[#047857] border-[#D1FAE5]';
  }
}

function getEventStatusLabel(status: string): string {
  if (status in SHIPMENT_STAGE_META) {
    return SHIPMENT_STAGE_META[status as ShipmentStatus].label;
  }
  return status;
}

export function ShipmentPackageTimeline({
  orderStatus,
  shipments,
  combinedEvents,
  items,
  selectedShipmentId,
  onSelectShipmentId,
}: ShipmentPackageTimelineProps) {
  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    shipments[0]?.id ?? ''
  );
  const [viewMode, setViewMode] = useState<'package' | 'all'>('package');
  const [copiedResi, setCopiedResi] = useState<string | null>(null);

  const activeShipmentId =
    selectedShipmentId && shipments.some((s) => s.id === selectedShipmentId)
      ? selectedShipmentId
      : shipments.some((s) => s.id === internalSelectedId)
        ? internalSelectedId
        : (shipments[0]?.id ?? '');

  const activeShipment =
    shipments.find((s) => s.id === activeShipmentId) ?? shipments[0] ?? null;

  const unassignedItems = items.filter((item) => item.shipment_id === null);

  const handleSelectPackage = (id: string) => {
    setViewMode('package');
    setInternalSelectedId(id);
    onSelectShipmentId?.(id);
  };

  const handleCopyResi = async (trackingNumber: string) => {
    try {
      await navigator.clipboard.writeText(trackingNumber);
      setCopiedResi(trackingNumber);
      setTimeout(() => {
        setCopiedResi((prev) => (prev === trackingNumber ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  if (shipments.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#F3F4F6] p-6 sm:p-7 shadow-xs space-y-3">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center shrink-0 text-[#DB9558]">
            <ClockTimerIcon className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-bold text-[#1A241E]">
              {orderStatus === 'pending_payment'
                ? 'Menunggu Konfirmasi Pembayaran'
                : orderStatus === 'cancelled' || orderStatus === 'refunded'
                  ? 'Tidak Ada Pengiriman Aktif'
                  : 'Pesanan Sedang Disiapkan untuk Packing Kayu'}
            </h3>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
              {orderStatus === 'pending_payment'
                ? 'Nomor resi kargo akan dibuat oleh tim logistik RUMA setelah pembayaran Midtrans terverifikasi.'
                : orderStatus === 'cancelled' || orderStatus === 'refunded'
                  ? 'Pesanan ini dibatalkan sebelum paket diserahkan kepada kurir kargo.'
                  : 'Pembayaran Anda telah lunas. Tim gudang sedang melakukan QC dan membagi item furnitur ke dalam paket koli pengiriman.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const eventsToRender: Array<{
    id: string;
    status: string;
    location: string;
    description: string;
    event_time: string;
    packageLabel?: string;
    trackingNumber?: string;
  }> =
    viewMode === 'all'
      ? combinedEvents.map((ev) => ({
          id: ev.id,
          status: ev.status,
          location: ev.location,
          description: ev.description,
          event_time: ev.event_time,
          packageLabel: ev.package_label,
          trackingNumber: ev.tracking_number,
        }))
      : (activeShipment?.events ?? []).map((ev) => ({
          id: ev.id,
          status: ev.status,
          location: ev.location,
          description: ev.description,
          event_time: ev.event_time,
        }));

  const itemsInSelectedPackage = activeShipment
    ? items.filter((item) => item.shipment_id === activeShipment.id)
    : [];

  return (
    <div className="space-y-5">
      {/* Multi-Package Selector Strip */}
      <div className="bg-[#FCFBF8] p-4 sm:p-5 rounded-2xl border border-[#F3F4F6] space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1A241E]">
            <PackageBoxIcon className="w-4 h-4 text-[#97A87A]" />
            <span>
              {shipments.length > 1
                ? `Pengiriman Terbagi ke ${shipments.length} Paket Kargo (Multi-Package)`
                : 'Informasi Paket Pengiriman Kargo'}
            </span>
          </div>

          {shipments.length > 1 && (
            <div className="inline-flex items-center rounded-full bg-white border border-[#E5E7EB] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('package')}
                className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                  viewMode === 'package'
                    ? 'bg-[#1A241E] text-white'
                    : 'text-[#4B5563] hover:text-[#1A241E]'
                }`}
              >
                Per Paket
              </button>
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`px-3 py-1 rounded-full transition-colors cursor-pointer ${
                  viewMode === 'all'
                    ? 'bg-[#1A241E] text-white'
                    : 'text-[#4B5563] hover:text-[#1A241E]'
                }`}
              >
                Semua Log ({combinedEvents.length})
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {shipments.map((pkg) => {
            const isSelected =
              viewMode === 'package' && activeShipment?.id === pkg.id;
            const stageMeta = SHIPMENT_STAGE_META[pkg.current_status];
            const pkgItemCount = items.filter(
              (item) => item.shipment_id === pkg.id
            ).length;

            return (
              <div
                key={pkg.id}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectPackage(pkg.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectPackage(pkg.id);
                  }
                }}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#1A241E] bg-white ring-1 ring-[#1A241E] shadow-xs'
                    : 'border-[#E5E7EB] bg-white/80 hover:bg-white hover:border-[#D1D5DB]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[#1A241E] leading-snug">
                    {pkg.package_label}
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getShipmentStatusBadgeClass(
                      pkg.current_status
                    )}`}
                  >
                    {stageMeta.shortLabel}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5563]">
                  <span className="font-medium">{pkg.courier_name}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleCopyResi(pkg.tracking_number);
                    }}
                    className="inline-flex items-center gap-1 font-mono font-bold text-[#1A241E] bg-[#F3F4F6] hover:bg-[#E5E7EB] px-2 py-0.5 rounded-md transition-colors cursor-pointer"
                    title="Salin nomor resi"
                  >
                    <span>{pkg.tracking_number}</span>
                    {copiedResi === pkg.tracking_number ? (
                      <CheckIcon className="w-3 h-3 text-[#047857]" />
                    ) : (
                      <CopyIcon className="w-3 h-3 text-[#6B7280]" />
                    )}
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                  <span>{pkgItemCount} item furnitur</span>
                  {pkg.estimated_delivery && (
                    <span>Est. tiba {formatDate(pkg.estimated_delivery)}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {unassignedItems.length > 0 && (
          <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] flex items-start gap-2.5">
            <PackageCheckIcon className="w-4 h-4 text-[#DB9558] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                {unassignedItems.length} item lainnya masih dalam antrean packing gudang
              </p>
              <p className="text-[11px] text-[#92400E]/90 mt-0.5">
                {unassignedItems
                  .map(
                    (it) =>
                      `${it.product_name_snapshot} (${it.variant_label_snapshot} × ${it.quantity})`
                  )
                  .join(', ')}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Shopee-Style Vertical Timeline Card */}
      <div className="bg-white p-5 sm:p-7 rounded-2xl border border-[#F3F4F6] shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#F3F4F6]">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-[#1A241E]">
              {viewMode === 'all'
                ? 'Riwayat Kronologis Gabungan Semua Paket'
                : `Riwayat Perjalanan ${activeShipment?.package_label ?? ''}`}
            </h3>
            {viewMode === 'package' && activeShipment && (
              <p className="text-xs text-[#6B7280] mt-0.5">
                {activeShipment.courier_name} • Resi{' '}
                <span className="font-mono font-semibold text-[#1A241E]">
                  {activeShipment.tracking_number}
                </span>
                {activeShipment.estimated_delivery
                  ? ` • Estimasi tiba ${formatDate(activeShipment.estimated_delivery)}`
                  : ''}
              </p>
            )}
          </div>

          {viewMode === 'package' && activeShipment && (
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold border ${getShipmentStatusBadgeClass(
                activeShipment.current_status
              )}`}
            >
              {SHIPMENT_STAGE_META[activeShipment.current_status].label}
            </span>
          )}
        </div>

        {/* Items inside active package */}
        {viewMode === 'package' && itemsInSelectedPackage.length > 0 && (
          <div className="p-3.5 rounded-xl bg-[#FCFBF8] border border-[#F3F4F6] flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
            <span className="font-semibold text-[#1A241E] inline-flex items-center gap-1.5">
              <TruckDeliveryIcon className="w-3.5 h-3.5 text-[#97A87A]" />
              Isi Koli:
            </span>
            {itemsInSelectedPackage.map((item) => (
              <span
                key={item.id}
                className="px-2.5 py-1 rounded-lg bg-white border border-[#E5E7EB] text-[11px] font-medium text-[#1A241E]"
              >
                {item.product_name_snapshot} ({item.variant_label_snapshot}) ×{' '}
                {item.quantity}
              </span>
            ))}
          </div>
        )}

        {eventsToRender.length === 0 ? (
          <p className="text-xs sm:text-sm text-[#6B7280] py-4">
            Belum ada catatan pergerakan logistik pada paket ini.
          </p>
        ) : (
          <div className="relative pl-6 sm:pl-7 space-y-6 before:absolute before:left-[9px] sm:before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E5E7EB]">
            {eventsToRender.map((event, idx) => {
              const isLatest = idx === 0;
              return (
                <div key={event.id} className="relative">
                  <span
                    className={`absolute -left-6 sm:-left-7 top-0.5 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center shadow-2xs ${
                      isLatest
                        ? 'bg-[#1A241E] text-white ring-4 ring-[#DB9558]/25'
                        : 'bg-[#97A87A] text-white'
                    }`}
                  >
                    <CheckIcon className="w-3 h-3" />
                  </span>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span
                        className={`text-xs sm:text-sm font-bold ${
                          isLatest ? 'text-[#1A241E]' : 'text-[#4B5563]'
                        }`}
                      >
                        {getEventStatusLabel(event.status)}
                      </span>
                      <span className="text-[11px] text-[#6B7280] font-medium">
                        {formatDateTime(event.event_time)} WIB
                      </span>
                      {event.packageLabel && (
                        <span className="text-[10px] font-mono font-semibold bg-[#F3F4F6] text-[#4B5563] px-2 py-0.5 rounded-md">
                          {event.packageLabel} • {event.trackingNumber}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#97A87A]">
                      <MapPinIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{event.location}</span>
                    </div>

                    <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                      {event.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
