'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { Check, Clock, Copy, MapPin, Phone, Truck } from 'lucide-react';
import { resolveCargoMapRoute } from '@/lib/constants/indonesia-geo';
import type { OrderStatus } from '@/types/database';
import type { PublicShipmentDTO } from '@/types/tracking';

function CargoMapSkeleton() {
  return (
    <div className="relative w-full h-80 sm:h-96 rounded-xl overflow-hidden border border-gray-200 bg-[#EBF0F5] flex flex-col items-center justify-center gap-2.5">
      <div className="w-11 h-11 rounded-2xl bg-[#1E3A2B]/10 text-[#1E3A2B] flex items-center justify-center animate-pulse">
        <Truck className="w-5 h-5" />
      </div>
      <p className="text-xs font-semibold text-gray-600">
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

  const activeShipment = useMemo(() => {
    if (shipments.length === 0) return null;
    if (selectedShipmentId) {
      const found = shipments.find((s) => s.id === selectedShipmentId);
      if (found) return found;
    }
    return shipments[0];
  }, [shipments, selectedShipmentId]);

  const mapState = useMemo(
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
      className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 shadow-xs space-y-5"
    >
      {/* Maps Header Bar (Exact match to legacy-ui TrackOrderPage) */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3 w-3 shrink-0">
              {mapState.isLiveMoving && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex rounded-full h-3 w-3 ${
                  mapState.isDelivered
                    ? 'bg-emerald-600'
                    : mapState.isLiveMoving
                      ? 'bg-emerald-600'
                      : 'bg-[#F6B73C]'
                }`}
              />
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-gray-900 tracking-tight">
              Live Tracking Armada Kargo
            </h3>
          </div>
          <p className="text-xs text-gray-500">
            {mapState.routeSummaryText}
            {shipments.length > 1 && activeShipment
              ? ` • ${activeShipment.package_label}`
              : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#1E3A2B] text-white inline-flex items-center gap-1.5 shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-[#F6B73C]" />
            <span>{mapState.etaBadgeText}</span>
          </span>
        </div>
      </div>

      {/* Real Interactive Leaflet Map */}
      <LazyCargoLeafletCanvas mapState={mapState} />

      {/* Current Position Pill + Route Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-gray-600 px-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-[#1E3A2B] shrink-0" />
          <span className="truncate">
            Posisi Mobil Box:{' '}
            <strong className="text-gray-900">
              {mapState.truckLocationLabel}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-1 rounded-full bg-[#1E3A2B]" />
            <span>Sudah Ditempuh</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-[#D99B16]" />
            <span>Sisa Rute</span>
          </span>
        </div>
      </div>

      {/* Driver & Armada Details Bar (Matches legacy-ui TrackOrderPage, strictly non-PII) */}
      <div className="p-4 rounded-xl bg-gray-50 border border-gray-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-full bg-[#1E3A2B] text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
            {mapState.fleet.driverInitials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-bold text-sm text-gray-900 truncate">
                {mapState.fleet.fleetName}
              </h4>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full shrink-0">
                Armada Resmi
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500 mt-0.5">
              <span>
                Kendaraan:{' '}
                <strong className="text-gray-800 font-mono">
                  {mapState.fleet.vehiclePlate}
                </strong>{' '}
                ({mapState.fleet.vehicleLabel})
              </span>
              {mapState.trackingNumber && (
                <button
                  type="button"
                  onClick={() => void handleCopyResi()}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-gray-200 hover:bg-gray-100 text-[11px] font-mono font-bold text-gray-800 transition-colors cursor-pointer"
                  title="Salin nomor resi"
                >
                  <span>{mapState.trackingNumber}</span>
                  {copiedResi ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Copy className="w-3 h-3 text-gray-400" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="tel:+622150998800"
            className="px-4 py-2 rounded-lg bg-white border border-gray-300 hover:border-gray-400 text-gray-800 font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <Phone className="w-3.5 h-3.5 text-[#1E3A2B]" />
            <span>Hubungi CS</span>
          </a>

          <a
            href={`https://wa.me/6281298761122?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
