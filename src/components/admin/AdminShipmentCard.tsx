'use client';

import { useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronRight,
  Loader2,
  MapPin,
  PackageCheck,
} from 'lucide-react';
import {
  buildShipmentStageTemplate,
  NEXT_SHIPMENT_STATUS,
  SHIPMENT_STAGE_META,
  SHIPMENT_STATUS_ORDER,
} from '@/lib/constants/shipment-simulator';
import { formatDate, formatDateTime } from '@/lib/formatters';
import type { ShipmentStatus } from '@/types/database';
import type {
  AdminOrderItemSummaryDTO,
  PublicShipmentDTO,
} from '@/types/tracking';

interface AdminShipmentCardProps {
  shipment: PublicShipmentDTO;
  shippingCityName: string;
  assignedItems: AdminOrderItemSummaryDTO[];
  onAdvanced: (message: string) => void;
}

export function AdminShipmentCard({
  shipment,
  shippingCityName,
  assignedItems,
  onAdvanced,
}: AdminShipmentCardProps) {
  const nextStatus = NEXT_SHIPMENT_STATUS[shipment.current_status];
  const nextStageMeta = nextStatus ? SHIPMENT_STAGE_META[nextStatus] : null;
  const currentStageMeta = SHIPMENT_STAGE_META[shipment.current_status];

  const defaultTemplate = nextStatus
    ? buildShipmentStageTemplate(nextStatus, {
        packageLabel: shipment.package_label,
        courierName: shipment.courier_name,
        trackingNumber: shipment.tracking_number,
        shippingCityName,
      })
    : null;

  const [showCustomOverride, setShowCustomOverride] = useState(false);
  const [customLocation, setCustomLocation] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currentIdx = SHIPMENT_STATUS_ORDER.indexOf(shipment.current_status);

  const handleAdvanceStage = async () => {
    if (!nextStatus || isAdvancing) return;
    setErrorMessage(null);
    setIsAdvancing(true);

    try {
      const payload: {
        shipment_id: string;
        next_status: Exclude<ShipmentStatus, 'packed'>;
        location?: string;
        description?: string;
      } = {
        shipment_id: shipment.id,
        next_status: nextStatus as Exclude<ShipmentStatus, 'packed'>,
      };

      if (showCustomOverride && customLocation.trim().length >= 2) {
        payload.location = customLocation.trim();
      } else if (defaultTemplate) {
        payload.location = defaultTemplate.location;
      }

      if (showCustomOverride && customDescription.trim().length >= 4) {
        payload.description = customDescription.trim();
      } else if (defaultTemplate) {
        payload.description = defaultTemplate.description;
      }

      const response = await fetch('/api/admin/shipments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await response.json()) as {
        error?: string;
        data?: { order_status?: string };
      };

      if (!response.ok) {
        setErrorMessage(body.error ?? 'Gagal memajukan status paket.');
        return;
      }

      setCustomLocation('');
      setCustomDescription('');
      setShowCustomOverride(false);
      onAdvanced(
        `${shipment.package_label} (${shipment.tracking_number}) → ${SHIPMENT_STAGE_META[nextStatus].shortLabel}`
      );
    } catch {
      setErrorMessage('Gagal terhubung ke server admin.');
    } finally {
      setIsAdvancing(false);
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-gray-200 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-bold text-gray-900">
              {shipment.package_label}
            </h4>
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-800">
              {shipment.tracking_number}
            </span>
          </div>
          <p className="text-xs text-gray-500">
            {shipment.courier_name}
            {shipment.estimated_delivery
              ? ` • Est. tiba ${formatDate(shipment.estimated_delivery)}`
              : ''}
          </p>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-bold border ${
            shipment.current_status === 'delivered'
              ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]'
              : shipment.current_status === 'packed'
                ? 'bg-[#FFFBF0] text-[#B45309] border-[#F5A623]'
                : 'bg-[#EFF6FF] text-[#2563EB] border-[#3B82F6]'
          }`}
        >
          {currentStageMeta.label}
        </span>
      </div>

      {/* Assigned Items */}
      {assignedItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-gray-500 font-semibold mr-1">Isi Paket:</span>
          {assignedItems.map((item) => (
            <span
              key={item.id}
              className="px-2.5 py-0.5 rounded-lg bg-[#F7F8FA] border border-gray-200 text-gray-800 font-medium"
            >
              {item.product_name_snapshot} ({item.variant_label_snapshot}) ×{' '}
              {item.quantity}
            </span>
          ))}
        </div>
      )}

      {/* 5-Stage Visual Bar */}
      <div className="grid grid-cols-5 gap-1.5 pt-1">
        {SHIPMENT_STATUS_ORDER.map((stage, idx) => {
          const done = idx <= currentIdx;
          const isCurrent = idx === currentIdx;
          return (
            <div key={stage} className="space-y-1.5 text-center">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  done ? 'bg-[#1E3A2B]' : 'bg-gray-200'
                }`}
              />
              <span
                className={`block text-[10px] leading-tight ${
                  isCurrent
                    ? 'font-bold text-[#1E3A2B]'
                    : done
                      ? 'font-semibold text-gray-700'
                      : 'text-gray-400'
                }`}
              >
                {SHIPMENT_STAGE_META[stage].shortLabel}
              </span>
            </div>
          );
        })}
      </div>

      {/* 1-Click Simulator Action */}
      {nextStatus && nextStageMeta && defaultTemplate ? (
        <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-gray-200/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-gray-600">
              <span className="font-semibold text-gray-800">
                Tahap Berikutnya:
              </span>{' '}
              {nextStageMeta.label} ({defaultTemplate.location})
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCustomOverride((prev) => !prev)}
                className="px-3 py-1.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-[11px] font-semibold text-gray-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Edit Lokasi/Catatan</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${
                    showCustomOverride ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                disabled={isAdvancing}
                onClick={() => void handleAdvanceStage()}
                className="px-4 py-2 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              >
                {isAdvancing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#FAB836]" />
                )}
                <span>
                  {isAdvancing ? 'Memproses...' : nextStageMeta.actionLabel}
                </span>
              </button>
            </div>
          </div>

          {showCustomOverride && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-gray-200 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                  Lokasi Kargo (Non-PII)
                </label>
                <input
                  type="text"
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  placeholder={defaultTemplate.location}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-900 focus:outline-none focus:border-[#1E3A2B]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                  Catatan Event (Non-PII)
                </label>
                <input
                  type="text"
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  placeholder={defaultTemplate.description}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-900 focus:outline-none focus:border-[#1E3A2B]"
                />
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-semibold">{errorMessage}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#10B981]/30 text-[#059669] text-xs font-semibold flex items-center gap-2">
          <PackageCheck className="w-4 h-4 shrink-0" />
          <span>
            Simulasi selesai: Paket telah tiba di tujuan (Delivered).
          </span>
        </div>
      )}

      {/* Event Log Summary */}
      {shipment.events.length > 0 && (
        <div className="pt-2 border-t border-gray-100 space-y-2">
          <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
            Log Event Terbaru ({shipment.events.length})
          </p>
          <div className="space-y-1.5">
            {shipment.events.slice(0, 3).map((ev, idx) => (
              <div
                key={ev.id}
                className="flex items-start gap-2 text-xs text-gray-600"
              >
                <span
                  className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                    idx === 0 ? 'bg-[#1E3A2B]' : 'bg-gray-300'
                  }`}
                />
                <div className="min-w-0">
                  <span className="font-semibold text-gray-900">
                    {SHIPMENT_STAGE_META[ev.status as ShipmentStatus]?.shortLabel ??
                      ev.status}
                  </span>{' '}
                  <span className="text-gray-400">•</span>{' '}
                  <span className="inline-flex items-center gap-0.5 text-[#627764] font-medium">
                    <MapPin className="w-3 h-3" />
                    {ev.location}
                  </span>{' '}
                  <span className="text-gray-400">
                    ({formatDateTime(ev.event_time)})
                  </span>
                  <p className="text-[11px] text-gray-500 leading-snug">
                    {ev.description}
                  </p>
                </div>
              </div>
            ))}
            {shipment.events.length > 3 && (
              <p className="text-[11px] text-gray-400 flex items-center gap-1 pl-4">
                <Check className="w-3 h-3" />+{shipment.events.length - 3} event
                sebelumnya tersimpan di database
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
