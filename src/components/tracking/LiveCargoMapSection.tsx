'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  CheckIcon,
  ClockTimerIcon,
  CopyIcon,
  MapPinIcon,
  PhoneIcon,
  TruckDeliveryIcon,
} from '@/components/ui/RumaIcons';
import {
  resolveCargoMapRoute,
  type RoadRouteInput,
} from '@/lib/constants/indonesia-geo';
import {
  buildRoadRouteCacheKey,
  fetchOsrmRoadRoute,
} from '@/lib/geo/osrm-routing';
import type { OrderStatus } from '@/types/database';
import type { PublicShipmentDTO } from '@/types/tracking';

function CargoMapSkeleton() {
  return (
    <div className="relative w-full h-80 sm:h-96 rounded-xl overflow-hidden border border-[#E5E7EB] bg-[#FCFBF8] flex flex-col items-center justify-center gap-2.5">
      <div className="w-11 h-11 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] text-[#DB9558] flex items-center justify-center animate-pulse">
        <TruckDeliveryIcon className="w-5 h-5" />
      </div>
      <p className="text-xs font-semibold text-[#4B5563]">
        Memuat peta interaktif Leaflet &amp; posisi Mobil Box...
      </p>
    </div>
  );
}

const LazyCargoLeafletCanvas = dynamic(
  () => import('./CargoLeafletCanvas').then((mod) => mod.CargoLeafletCanvas),
  {
    ssr: false,
    loading: () => <CargoMapSkeleton />,
  }
);

interface LiveCargoMapSectionProps {
  orderCode: string;
  orderStatus: OrderStatus;
  courierService: string;
  shipments: PublicShipmentDTO[];
  selectedShipmentId?: string | null;
  destinationCityName?: string;
}

export function LiveCargoMapSection({
  orderCode,
  orderStatus,
  courierService,
  shipments,
  selectedShipmentId,
  destinationCityName,
}: LiveCargoMapSectionProps) {
  const [copiedResi, setCopiedResi] = useState(false);
  const [roadRoutesByKey, setRoadRoutesByKey] = useState<
    Record<string, RoadRouteInput>
  >({});

  const activeShipment = useMemo(() => {
    if (shipments.length === 0) return null;
    if (selectedShipmentId) {
      const found = shipments.find((s) => s.id === selectedShipmentId);
      if (found) return found;
    }
    return shipments[0];
  }, [shipments, selectedShipmentId]);

  const baseMapState = useMemo(
    () =>
      resolveCargoMapRoute({
        orderCode,
        orderStatus,
        courierService,
        activeShipment,
        allShipments: shipments,
        destinationCityName,
      }),
    [
      orderCode,
      orderStatus,
      courierService,
      activeShipment,
      shipments,
      destinationCityName,
    ]
  );

  const routingKey = useMemo(
    () => buildRoadRouteCacheKey(baseMapState.routingWaypoints),
    [baseMapState.routingWaypoints]
  );

  useEffect(() => {
    if (
      !baseMapState.hasKnownDestination ||
      baseMapState.routingWaypoints.length < 2 ||
      !routingKey ||
      roadRoutesByKey[routingKey]
    ) {
      return;
    }

    const controller = new AbortController();
    void fetchOsrmRoadRoute(
      baseMapState.routingWaypoints,
      controller.signal
    ).then((roadRoute) => {
      if (controller.signal.aborted || !roadRoute) return;
      setRoadRoutesByKey((prev) =>
        prev[routingKey] ? prev : { ...prev, [routingKey]: roadRoute }
      );
    });

    return () => {
      controller.abort();
    };
  }, [
    baseMapState.hasKnownDestination,
    baseMapState.routingWaypoints,
    routingKey,
    roadRoutesByKey,
  ]);

  const activeRoadRoute = routingKey ? (roadRoutesByKey[routingKey] ?? null) : null;

  const mapState = useMemo(
    () =>
      activeRoadRoute
        ? resolveCargoMapRoute({
            orderCode,
            orderStatus,
            courierService,
            activeShipment,
            allShipments: shipments,
            destinationCityName,
            roadRoute: activeRoadRoute,
          })
        : baseMapState,
    [
      activeRoadRoute,
      baseMapState,
      orderCode,
      orderStatus,
      courierService,
      activeShipment,
      shipments,
      destinationCityName,
    ]
  );

  if (orderStatus === 'cancelled' || orderStatus === 'refunded') {
    return null;
  }

  const handleCopyResi = async () => {
    if (!mapState.trackingNumber) return;
    try {
      await navigator.clipboard.writeText(mapState.trackingNumber);
      setCopiedResi(true);
      setTimeout(() => setCopiedResi(false), 2000);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const whatsappText = encodeURIComponent(
    `Halo Tim Logistik RUMA, saya ingin menanyakan posisi Mobil Box untuk pesanan #${orderCode}${
      mapState.trackingNumber ? ` (Resi ${mapState.trackingNumber})` : ''
    }.`
  );

  return (
    <section
      aria-label="Live Tracking Armada Kargo"
      className="bg-white rounded-2xl border border-[#F3F4F6] p-5 sm:p-7 shadow-xs space-y-5"
    >
      {/* Maps Header Bar (Exact match to legacy-ui TrackOrderPage) */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F3F4F6]">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3 w-3 shrink-0">
              {mapState.isLiveMoving && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#97A87A] opacity-75" />
              )}
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${
                  mapState.isDelivered
                    ? 'bg-[#047857]'
                    : mapState.isLiveMoving
                      ? 'bg-[#97A87A]'
                      : 'bg-[#DB9558]'
                }`}
              />
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1A241E] tracking-tight">
              Live Tracking Armada Kargo
            </h3>
          </div>
          <p className="text-xs text-[#6B7280]">
            {mapState.routeSummaryText}
            {shipments.length > 1 && activeShipment
              ? ` • ${activeShipment.package_label}`
              : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#1A241E] text-white inline-flex items-center gap-1.5 shadow-2xs">
            <ClockTimerIcon className="w-3.5 h-3.5 text-[#DB9558]" />
            <span>{mapState.etaBadgeText}</span>
          </span>
        </div>
      </div>

      {/* Real Interactive Leaflet Map */}
      <LazyCargoLeafletCanvas mapState={mapState} />

      {/* Current Position Pill + Route Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#4B5563] px-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPinIcon className="w-3.5 h-3.5 text-[#DB9558] shrink-0" />
          <span className="truncate">
            Posisi Mobil Box:{' '}
            <strong className="text-[#1A241E]">
              {mapState.truckLocationLabel}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-1 rounded-full bg-[#1A241E]" />
            <span>Sudah Ditempuh</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-[#DB9558]" />
            <span>Sisa Rute</span>
          </span>
        </div>
      </div>

      {/* Driver & Armada Details Bar (Matches legacy-ui TrackOrderPage, strictly non-PII) */}
      <div className="p-4 rounded-xl bg-[#FCFBF8] border border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-full bg-[#1A241E] text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
            {mapState.fleet.driverInitials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-bold text-sm text-[#1A241E] truncate">
                {mapState.fleet.fleetName}
              </h4>
              <span className="text-[10px] bg-[#ECFDF5] text-[#047857] border border-[#D1FAE5] font-semibold px-2 py-0.5 rounded-full shrink-0">
                Armada Resmi
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7280] mt-0.5">
              <span>
                Kendaraan:{' '}
                <strong className="text-[#1A241E] font-mono">
                  {mapState.fleet.vehiclePlate}
                </strong>{' '}
                ({mapState.fleet.vehicleLabel})
              </span>
              {mapState.trackingNumber && (
                <button
                  type="button"
                  onClick={() => void handleCopyResi()}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-[#E5E7EB] hover:bg-[#FAFAF7] text-[11px] font-mono font-bold text-[#1A241E] transition-colors cursor-pointer"
                  title="Salin nomor resi"
                >
                  <span>{mapState.trackingNumber}</span>
                  {copiedResi ? (
                    <CheckIcon className="w-3 h-3 text-[#047857]" />
                  ) : (
                    <CopyIcon className="w-3 h-3 text-[#9CA3AF]" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="tel:+622150998800"
            className="px-4 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#1A241E] text-[#1A241E] font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <PhoneIcon className="w-3.5 h-3.5 text-[#DB9558]" />
            <span>Hubungi CS</span>
          </a>

          <a
            href={`https://wa.me/6281298761122?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg bg-[#97A87A] hover:bg-[#7A8B5E] text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
