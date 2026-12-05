'use client';

import { Check, ClipboardCheck, ClipboardList, Home, Package, Truck, XCircle } from 'lucide-react';
import { getShipmentStepIndex } from '@/lib/constants/shipment-simulator';
import { formatDate, formatDateTime } from '@/lib/formatters';
import type { OrderStatus, ShipmentStatus } from '@/types/database';
import type { PublicShipmentDTO } from '@/types/tracking';

interface TrackingProgressStepperProps {
  orderStatus: OrderStatus;
  createdAt: string;
  shipments: PublicShipmentDTO[];
  selectedShipmentId?: string | null;
}

const STEP_LABELS = [
  { key: 'placed', label: 'Pesanan Dibuat', Icon: ClipboardList },
  { key: 'packed', label: 'Dikemas Gudang', Icon: Package },
  { key: 'picked_up', label: 'Dijemput Kurir', Icon: ClipboardCheck },
  { key: 'in_transit', label: 'Dalam Pengiriman', Icon: Truck },
  { key: 'delivered', label: 'Tiba di Tujuan', Icon: Home },
] as const;

function resolveCompletedStepCount(
  orderStatus: OrderStatus,
  shipments: PublicShipmentDTO[],
  selectedShipmentId?: string | null
): number {
  if (orderStatus === 'cancelled' || orderStatus === 'refunded') {
    return 0;
  }

  if (orderStatus === 'delivered' || orderStatus === 'completed') {
    return 5;
  }

  if (selectedShipmentId) {
    const selected = shipments.find((s) => s.id === selectedShipmentId);
    if (selected) {
      const idx = getShipmentStepIndex(selected.current_status);
      // packed(0)->2, picked_up(1)->3, in_transit(2)/out_for_delivery(3)->4, delivered(4)->5
      if (idx === 0) return 2;
      if (idx === 1) return 3;
      if (idx === 2 || idx === 3) return 4;
      if (idx === 4) return 5;
    }
  }

  if (shipments.length > 0) {
    const maxShipmentIdx = Math.max(
      ...shipments.map((s) => getShipmentStepIndex(s.current_status))
    );
    if (maxShipmentIdx === 0) return 2;
    if (maxShipmentIdx === 1) return 3;
    if (maxShipmentIdx === 2 || maxShipmentIdx === 3) return 4;
    if (maxShipmentIdx === 4 && orderStatus === 'partially_shipped') return 4;
    return 4;
  }

  switch (orderStatus) {
    case 'pending_payment':
      return 1;
    case 'paid':
    case 'processing':
      return 2;
    case 'partially_shipped':
    case 'shipped':
      return 4;
    default:
      return 1;
  }
}

function getStepTimestamp(
  stepIndex: number,
  createdAt: string,
  shipments: PublicShipmentDTO[],
  selectedShipmentId?: string | null
): string | null {
  if (stepIndex === 0) {
    return formatDateTime(createdAt);
  }

  const targetShipments = selectedShipmentId
    ? shipments.filter((s) => s.id === selectedShipmentId)
    : shipments;

  const allEvents = targetShipments.flatMap((s) => s.events);
  const matchingStatuses: ShipmentStatus[] =
    stepIndex === 1
      ? ['packed']
      : stepIndex === 2
        ? ['picked_up']
        : stepIndex === 3
          ? ['out_for_delivery', 'in_transit']
          : ['delivered'];

  for (const status of matchingStatuses) {
    const found = allEvents.find((ev) => ev.status === status);
    if (found) {
      return formatDateTime(found.event_time);
    }
  }

  const eta = targetShipments.find((s) => s.estimated_delivery)?.estimated_delivery;
  if (stepIndex === 4 && eta) {
    return `Est. ${formatDate(eta)}`;
  }

  return null;
}

export function TrackingProgressStepper({
  orderStatus,
  createdAt,
  shipments,
  selectedShipmentId,
}: TrackingProgressStepperProps) {
  if (orderStatus === 'cancelled' || orderStatus === 'refunded') {
    return (
      <div className="bg-rose-50/80 rounded-2xl border border-rose-200 p-5 sm:p-6 flex items-center gap-3.5 text-rose-800">
        <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
          <XCircle className="w-5 h-5 text-rose-600" />
        </div>
        <div>
          <p className="text-sm font-bold">
            {orderStatus === 'refunded'
              ? 'Dana Pesanan Telah Dikembalikan'
              : 'Pesanan Dibatalkan'}
          </p>
          <p className="text-xs text-rose-700 mt-0.5">
            Transaksi ini telah dihentikan dan tidak diproses untuk pengiriman.
          </p>
        </div>
      </div>
    );
  }

  const completedCount = resolveCompletedStepCount(
    orderStatus,
    shipments,
    selectedShipmentId
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-8 shadow-xs">
      <div className="grid grid-cols-5 relative gap-1 sm:gap-2">
        {/* Progress Connector */}
        <div
          className="absolute left-[10%] right-[10%] top-[68px] sm:top-[74px] h-1 -translate-y-1/2 flex pointer-events-none"
          aria-hidden="true"
        >
          {[0, 1, 2, 3].map((segmentIdx) => {
            const isSegmentDone = completedCount > segmentIdx + 1;
            return (
              <div
                key={segmentIdx}
                className={`w-1/4 h-1 transition-colors duration-300 ${
                  isSegmentDone ? 'bg-[#1E3A2B]' : 'bg-[#E5E7EB]'
                }`}
              />
            );
          })}
        </div>

        {STEP_LABELS.map((step, index) => {
          const isCompleted = index < completedCount;
          const isCurrent = index === completedCount - 1;
          const StepIcon = step.Icon;
          const stepTime = getStepTimestamp(
            index,
            createdAt,
            shipments,
            selectedShipmentId
          );

          return (
            <div
              key={step.key}
              className="flex flex-col items-center text-center relative z-10 space-y-2.5 sm:space-y-3"
            >
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-colors ${
                  isCompleted
                    ? 'bg-[#FAB836]/25 text-[#1E3A2B]'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                <StepIcon className="w-5 h-5" strokeWidth={1.8} />
              </div>

              <span
                className={`text-[10px] sm:text-xs leading-tight min-h-[28px] flex items-center ${
                  isCompleted
                    ? 'font-bold text-gray-900'
                    : 'font-medium text-gray-400'
                }`}
              >
                {step.label}
              </span>

              <div
                className={`w-6 h-6 rounded-md sm:rounded-lg flex items-center justify-center transition-all ${
                  isCompleted
                    ? isCurrent
                      ? 'bg-[#1E3A2B] text-white ring-4 ring-[#1E3A2B]/15 shadow-xs'
                      : 'bg-[#1E3A2B] text-white shadow-xs'
                    : 'bg-[#E5E7EB] text-gray-400'
                }`}
              >
                <Check
                  className={`w-3.5 h-3.5 ${
                    isCompleted ? 'stroke-[3]' : 'stroke-[2]'
                  }`}
                />
              </div>

              <div className="text-[10px] sm:text-[11px] leading-tight pt-0.5 min-h-[26px]">
                {stepTime ? (
                  <span className="text-gray-700 font-semibold block">
                    {stepTime}
                  </span>
                ) : (
                  <span className="text-gray-400">Menunggu</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
