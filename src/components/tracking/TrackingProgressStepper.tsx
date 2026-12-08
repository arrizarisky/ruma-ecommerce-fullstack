'use client';

import { CheckIcon, XCircleIcon } from '@/components/ui/RumaIcons';
import { getShipmentStepIndex } from '@/lib/constants/shipment-simulator';
import { formatDate } from '@/lib/formatters';
import type { OrderStatus, ShipmentStatus } from '@/types/database';
import type { PublicShipmentDTO } from '@/types/tracking';

interface TrackingProgressStepperProps {
  orderStatus: OrderStatus;
  createdAt: string;
  shipments: PublicShipmentDTO[];
  selectedShipmentId?: string | null;
}

interface StepTimestampDisplay {
  topLine: string;
  bottomLine: string;
  isExpected: boolean;
}

function formatTimeWib(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).format(date)} WIB`;
}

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

function getStepTimestampDisplay(
  stepIndex: number,
  isCompleted: boolean,
  createdAt: string,
  shipments: PublicShipmentDTO[],
  selectedShipmentId?: string | null
): StepTimestampDisplay {
  if (stepIndex === 0) {
    return {
      topLine: formatDate(createdAt),
      bottomLine: formatTimeWib(createdAt),
      isExpected: false,
    };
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
      return {
        topLine: formatDate(found.event_time),
        bottomLine: formatTimeWib(found.event_time),
        isExpected: false,
      };
    }
  }

  if (stepIndex === 1 && isCompleted) {
    return {
      topLine: formatDate(createdAt),
      bottomLine: formatTimeWib(createdAt),
      isExpected: false,
    };
  }

  const eta = targetShipments.find(
    (s) => s.estimated_delivery
  )?.estimated_delivery;
  if (stepIndex === 4 && eta) {
    return {
      topLine: 'Expected',
      bottomLine: formatDate(eta),
      isExpected: true,
    };
  }

  return {
    topLine: 'Expected',
    bottomLine: eta && stepIndex >= 2 ? formatDate(eta) : 'Menunggu',
    isExpected: true,
  };
}

function StepArtwork({
  stepIndex,
  isCompleted,
}: {
  stepIndex: number;
  isCompleted: boolean;
}) {
  const strokeClass = isCompleted ? 'text-[#1A241E]' : 'text-[#6B7280]';
  const accentFill = isCompleted ? '#DB9558' : 'none';

  switch (stepIndex) {
    case 0:
      // Order Placed — Clipboard with golden accent clip (legacy-ui TrackOrderPage)
      return (
        <svg
          className={`w-7 h-7 ${strokeClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          aria-hidden="true"
        >
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <rect
            x="8"
            y="2"
            width="8"
            height="4"
            rx="1"
            fill={accentFill}
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <line x1="9" y1="12" x2="15" y2="12" strokeWidth="1.75" />
          <line x1="9" y1="16" x2="13" y2="16" strokeWidth="1.75" />
        </svg>
      );
    case 1:
      // Accepted — Clipboard with checkmark & golden accent clip (legacy-ui TrackOrderPage)
      return (
        <svg
          className={`w-7 h-7 ${strokeClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          aria-hidden="true"
        >
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <rect
            x="8"
            y="2"
            width="8"
            height="4"
            rx="1"
            fill={accentFill}
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path d="m9 14 2 2 4-4" strokeWidth="1.75" />
        </svg>
      );
    case 2:
      // In Progress — 3D Isometric Parcel Box (legacy-ui TrackOrderPage)
      return (
        <svg
          className={`w-7 h-7 ${strokeClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={isCompleted ? '1.75' : '1.5'}
          aria-hidden="true"
        >
          {isCompleted && (
            <path d="M12 2.2 20.6 7 12 12 3.4 7 12 2.2Z" fill="#DB9558" stroke="none" />
          )}
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      );
    case 3:
      // On the Way — Cargo Box Truck (legacy-ui TrackOrderPage)
      return (
        <svg
          className={`w-7 h-7 ${strokeClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={isCompleted ? '1.75' : '1.5'}
          aria-hidden="true"
        >
          <rect
            x="1"
            y="3"
            width="15"
            height="13"
            rx="1"
            fill={isCompleted ? '#FEF3C7' : 'none'}
          />
          <polygon
            points="16 8 20 8 23 11 23 16 16 16 16 8"
            fill={accentFill}
          />
          <circle cx="5.5" cy="18.5" r="2.5" fill="#FFFFFF" />
          <circle cx="18.5" cy="18.5" r="2.5" fill="#FFFFFF" />
        </svg>
      );
    default:
      // Delivered — Cargo Truck with Checkmark (legacy-ui TrackOrderPage)
      return (
        <svg
          className={`w-7 h-7 ${strokeClass}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={isCompleted ? '1.75' : '1.5'}
          aria-hidden="true"
        >
          <rect
            x="1"
            y="3"
            width="14"
            height="13"
            rx="1"
            fill={isCompleted ? '#FEF3C7' : 'none'}
          />
          <polygon
            points="15 8 19 8 22 11 22 16 15 16 15 8"
            fill={accentFill}
          />
          <circle cx="5" cy="18.5" r="2.5" fill="#FFFFFF" />
          <circle cx="17.5" cy="18.5" r="2.5" fill="#FFFFFF" />
          <path d="m5 9 2 2 4-4" strokeWidth="1.75" />
        </svg>
      );
  }
}

const STEP_DEFINITIONS = [
  { key: 'placed', label: 'Order Placed' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'on_the_way', label: 'On the Way' },
  { key: 'delivered', label: 'Delivered' },
] as const;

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
          <XCircleIcon className="w-5 h-5 text-rose-600" />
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
    <div className="bg-white rounded-2xl border border-[#F3F4F6] p-5 sm:p-8 shadow-xs">
      <div className="grid grid-cols-5 relative gap-1 sm:gap-2">
        {/* Progress Connector — centered directly behind the 24x24 check pills (40 + 10 + 28 + 10 + 12 = 100px) */}
        <div
          className="absolute left-[10%] right-[10%] top-[100px] h-1 -translate-y-1/2 flex pointer-events-none"
          aria-hidden="true"
        >
          {[0, 1, 2, 3].map((segmentIdx) => {
            const isSegmentDone = completedCount > segmentIdx + 1;
            return (
              <div
                key={segmentIdx}
                className={`w-1/4 h-1 transition-colors duration-300 ${
                  isSegmentDone ? 'bg-[#1A241E]' : 'bg-[#E5E7EB]'
                }`}
              />
            );
          })}
        </div>

        {STEP_DEFINITIONS.map((step, index) => {
          const isCompleted = index < completedCount;
          const isCurrent = index === completedCount - 1;
          const timestamp = getStepTimestampDisplay(
            index,
            isCompleted,
            createdAt,
            shipments,
            selectedShipmentId
          );

          return (
            <div
              key={step.key}
              className="flex flex-col items-center text-center relative z-10 gap-2.5"
            >
              {/* Top Custom Legacy SVG Artwork (40px fixed height) */}
              <div className="w-10 h-10 flex items-center justify-center shrink-0">
                <StepArtwork stepIndex={index} isCompleted={isCompleted} />
              </div>

              {/* Step Label (28px fixed height so check pill center stays at 100px) */}
              <span
                className={`h-7 flex items-center justify-center text-[10.5px] sm:text-xs leading-tight ${
                  isCompleted
                    ? 'font-semibold text-[#1A241E]'
                    : 'font-medium text-[#6B7280]'
                }`}
              >
                {step.label}
              </span>

              {/* Check Square Pill (24px fixed height) */}
              <div
                className={`w-6 h-6 rounded-md sm:rounded-lg flex items-center justify-center transition-all shrink-0 ${
                  isCompleted
                    ? isCurrent
                      ? 'bg-[#1A241E] text-white ring-4 ring-[#DB9558]/25 shadow-xs'
                      : 'bg-[#1A241E] text-white shadow-xs'
                    : 'bg-[#E5E7EB] text-[#9CA3AF]'
                }`}
              >
                <CheckIcon
                  className={`w-3.5 h-3.5 ${
                    isCompleted ? 'opacity-100' : 'opacity-70'
                  }`}
                />
              </div>

              {/* 2-Line Timestamp matching legacy-ui */}
              <div className="text-[10px] sm:text-[11px] leading-tight pt-0.5 min-h-[28px]">
                {timestamp.isExpected ? (
                  <>
                    <div className="text-[#9CA3AF] font-normal">
                      {timestamp.topLine}
                    </div>
                    <div className="font-semibold text-[#4B5563]">
                      {timestamp.bottomLine}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-[#1A241E] font-semibold">
                      {timestamp.topLine}
                    </div>
                    <div className="text-[#6B7280] font-normal">
                      {timestamp.bottomLine}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
