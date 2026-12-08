'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  LayersIcon,
  LocateFixedIcon,
  MaximizeIcon,
  NavigationIcon,
} from '@/components/ui/RumaIcons';
import type {
  LatLngTuple,
  ResolvedCargoMapState,
} from '@/lib/constants/indonesia-geo';
import { formatDateTime } from '@/lib/formatters';

interface CargoLeafletCanvasProps {
  mapState: ResolvedCargoMapState;
}

type MapVisualStyle = 'modern' | 'osm';

const OSM_TILE_CONFIG = {
  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
  subdomains: 'abc',
} as const;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Custom crisp SVG illustration of RUMA Cargo Mobil Box (BlindVan / Box Truck)
 * anchored directly on the live geographic coordinate.
 */
function buildMobileBoxMarkerHtml(mapState: ResolvedCargoMapState): string {
  const safeBadgeTitle = escapeHtml(
    mapState.isDelivered ? 'Mobil Box Tiba' : 'Mobil Box Kargo'
  );
  const safeSubline = escapeHtml(
    `${mapState.trackingNumber ?? mapState.fleet.vehiclePlate} • ${mapState.truckStatusBadge}`
  );
  const flipStyle =
    mapState.truckFacing === 'west' ? 'transform: scaleX(-1);' : '';
  const radarRing = mapState.isLiveMoving
    ? `<span class="ruma-radar-ping" style="position:absolute;left:50%;bottom:5px;width:28px;height:28px;border-radius:9999px;background:rgba(26,36,30,0.38);pointer-events:none;"></span>`
    : '';

  return `
    <div style="position:relative;width:210px;height:106px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;pointer-events:auto;cursor:pointer;">
      <!-- Floating Dark Charcoal-Pine Callout Pill -->
      <div style="background:#1A241E;color:#FFFFFF;padding:5px 10px;border-radius:11px;border:1.5px solid rgba(255,255,255,0.28);box-shadow:0 8px 18px -4px rgba(26,36,30,0.38);display:flex;align-items:center;gap:6px;white-space:nowrap;margin-bottom:4px;">
        <span style="width:7px;height:7px;border-radius:9999px;background:${mapState.isDelivered ? '#97A87A' : '#DB9558'};flex-shrink:0;"></span>
        <div style="line-height:1.15;text-align:left;">
          <div style="font-size:10px;font-weight:800;letter-spacing:0.01em;">${safeBadgeTitle}</div>
          <div style="font-size:8.5px;color:#D1D5DB;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${safeSubline}</div>
        </div>
      </div>

      <!-- Detailed Mobil Box SVG Illustration -->
      <div style="position:relative;z-index:2;filter:drop-shadow(0 5px 6px rgba(26,36,30,0.34));${flipStyle}">
        <svg width="68" height="40" viewBox="0 0 68 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <!-- Ground Shadow -->
          <ellipse cx="34" cy="36.5" rx="28" ry="2.6" fill="rgba(26,36,30,0.24)" />
          <!-- Cargo Box Container -->
          <rect x="4" y="4" width="38" height="24" rx="3.5" fill="#FFFFFF" stroke="#1A241E" stroke-width="2" />
          <!-- Top Roof Highlight -->
          <path d="M6 6.5H40" stroke="#F3F4F6" stroke-width="2" stroke-linecap="round" />
          <!-- Golden Cargo Protection Stripe -->
          <rect x="5" y="20" width="36" height="5" fill="#DB9558" />
          <!-- RUMA Brand Mark on Box -->
          <text x="23" y="16.2" text-anchor="middle" fill="#1A241E" font-size="7.5" font-weight="900" font-family="system-ui,sans-serif" letter-spacing="0.4">RUMA.</text>
          <!-- Box Panel Seam -->
          <line x1="42" y1="6" x2="42" y2="27" stroke="#1A241E" stroke-width="1.5" />
          <!-- Truck Cab Body -->
          <path d="M42 10H54.2C55.7 10 57 10.9 57.6 12.2L62.5 21.5C62.8 22.1 63 22.8 63 23.5V28C63 29.1 62.1 30 61 30H42V10Z" fill="#1A241E" stroke="#111914" stroke-width="1.6" stroke-linejoin="round" />
          <!-- Cab Windshield -->
          <path d="M45 12.8H53.4C54.3 12.8 55.1 13.3 55.5 14.1L58.8 20H45V12.8Z" fill="#DCEEF3" />
          <!-- Windshield Glare -->
          <path d="M47 18.8L51.5 13.8" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity="0.85" />
          <!-- Front Headlight -->
          <rect x="59.6" y="23.2" width="3.4" height="2.8" rx="1" fill="#DB9558" />
          <!-- Chassis Frame -->
          <rect x="4" y="27.5" width="58" height="3.2" rx="1.5" fill="#111914" />
          <!-- Rear Wheel -->
          <circle cx="16.5" cy="31" r="5.2" fill="#1F2937" stroke="#FFFFFF" stroke-width="1.4" />
          <circle cx="16.5" cy="31" r="2.1" fill="#D1D5DB" />
          <!-- Front Wheel -->
          <circle cx="51.5" cy="31" r="5.2" fill="#1F2937" stroke="#FFFFFF" stroke-width="1.4" />
          <circle cx="51.5" cy="31" r="2.1" fill="#D1D5DB" />
        </svg>
      </div>

      <!-- Exact Coordinate Anchor Pin + Pulsing GPS Radar -->
      ${radarRing}
      <span style="position:relative;z-index:1;width:12px;height:12px;border-radius:9999px;background:#1A241E;border:2.5px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,0.35);margin-top:-4px;"></span>
    </div>
  `;
}

function buildOriginMarkerHtml(label: string, subtitle: string): string {
  return `
    <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
      <div style="background:rgba(255,255,255,0.96);backdrop-filter:blur(4px);border:1.5px solid #D1D5DB;border-radius:12px;padding:6px 9px;box-shadow:0 6px 14px -4px rgba(26,36,30,0.22);display:flex;align-items:center;gap:7px;white-space:nowrap;">
        <div style="width:22px;height:22px;border-radius:7px;background:#FCF9EA;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#DB9558" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/>
            <path d="m3.3 7 8.7 5 8.7-5"/>
            <path d="M12 22V12"/>
          </svg>
        </div>
        <div style="line-height:1.15;">
          <div style="font-size:10.5px;font-weight:800;color:#1A241E;">${escapeHtml(label)}</div>
          <div style="font-size:9px;color:#6B7280;font-weight:500;">${escapeHtml(subtitle)}</div>
        </div>
      </div>
      <span style="width:10px;height:10px;border-radius:9999px;background:#1A241E;border:2px solid #FFFFFF;box-shadow:0 2px 5px rgba(0,0,0,0.3);margin-top:3px;"></span>
    </div>
  `;
}

function buildDestinationMarkerHtml(label: string, subtitle: string): string {
  return `
    <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
      <div style="background:rgba(255,255,255,0.96);backdrop-filter:blur(4px);border:1.5px solid #FECDD3;border-radius:12px;padding:6px 9px;box-shadow:0 6px 14px -4px rgba(26,36,30,0.22);display:flex;align-items:center;gap:7px;white-space:nowrap;">
        <div style="width:22px;height:22px;border-radius:7px;background:#F43F5E;color:#FFFFFF;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
        <div style="line-height:1.15;">
          <div style="font-size:10.5px;font-weight:800;color:#1A241E;">${escapeHtml(label)}</div>
          <div style="font-size:9px;color:#4B5563;font-weight:600;max-width:140px;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(subtitle)}</div>
        </div>
      </div>
      <span style="width:11px;height:11px;border-radius:9999px;background:#F43F5E;border:2px solid #FFFFFF;box-shadow:0 2px 5px rgba(0,0,0,0.3);margin-top:3px;"></span>
    </div>
  `;
}

function buildCheckpointDotHtml(): string {
  return `
    <div style="width:12px;height:12px;border-radius:9999px;background:#97A87A;border:2.5px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,0.28);cursor:pointer;"></div>
  `;
}

function buildTruckPopupHtml(mapState: ResolvedCargoMapState): string {
  return `
    <div style="min-width:220px;max-width:265px;padding:12px 13px;background:#FFFFFF;color:#1A241E;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
        <span style="font-size:11px;font-weight:800;color:#1A241E;">${escapeHtml(mapState.fleet.fleetName)}</span>
        <span style="font-size:9.5px;font-weight:700;padding:2px 7px;border-radius:9999px;background:#ECFDF5;color:#047857;border:1px solid #D1FAE5;">${escapeHtml(mapState.truckStatusBadge)}</span>
      </div>
      <div style="font-size:11px;font-weight:700;color:#1A241E;margin-bottom:2px;">${escapeHtml(mapState.packageLabel)}</div>
      <div style="font-size:10.5px;color:#4B5563;margin-bottom:6px;">
        Lokasi terkini: <strong style="color:#1A241E;">${escapeHtml(mapState.truckLocationLabel)}</strong>
      </div>
      <div style="font-size:10px;color:#6B7280;line-height:1.45;padding-top:6px;border-top:1px solid #F3F4F6;">
        ${escapeHtml(mapState.latestEventDescription)}
      </div>
      ${
        mapState.trackingNumber
          ? `<div style="margin-top:7px;font-size:9.5px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#4B5563;background:#F9FAFB;padding:4px 7px;border-radius:6px;border:1px solid #E5E7EB;">Resi: <strong>${escapeHtml(mapState.trackingNumber)}</strong> • ${escapeHtml(mapState.fleet.vehiclePlate)}</div>`
          : ''
      }
    </div>
  `;
}

function coordsTooClose(a: LatLngTuple, b: LatLngTuple): boolean {
  return Math.abs(a[0] - b[0]) < 0.012 && Math.abs(a[1] - b[1]) < 0.012;
}

export function CargoLeafletCanvas({ mapState }: CargoLeafletCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const lastFittedKeyRef = useRef<string | null>(null);
  const lastFittedRoadRef = useRef<boolean>(false);
  const userDraggedRef = useRef<boolean>(false);
  const [mapStyle, setMapStyle] = useState<MapVisualStyle>('modern');

  // 1. Initialize Leaflet Map once on mount (StrictMode-safe cleanup via map.remove())
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: mapState.truckCoords,
      zoom: 11,
      zoomControl: false,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer(OSM_TILE_CONFIG.url, {
      attribution: OSM_TILE_CONFIG.attribution,
      subdomains: OSM_TILE_CONFIG.subdomains,
      maxZoom: 19,
    }).addTo(map);

    const overlayGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    overlayGroupRef.current = overlayGroup;

    map.on('dragstart', () => {
      userDraggedRef.current = true;
    });

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      overlayGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Synchronize route polylines, checkpoints, origin/destination, and Mobil Box marker
  useEffect(() => {
    const map = mapRef.current;
    const overlayGroup = overlayGroupRef.current;
    if (!map || !overlayGroup) return;

    overlayGroup.clearLayers();

    // Subtle backdrop casing along entire corridor for contrast on real streets
    const fullRoutePoints: LatLngTuple[] = [
      ...mapState.traveledPath,
      ...mapState.remainingPath.slice(1),
    ];

    if (fullRoutePoints.length >= 2) {
      L.polyline(fullRoutePoints, {
        color: '#FFFFFF',
        weight: 8,
        opacity: 0.85,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(overlayGroup);
    }

    // Completed Cargo Route Segment (Dark Charcoal-Pine #1A241E)
    if (mapState.traveledPath.length >= 2) {
      L.polyline(mapState.traveledPath, {
        color: '#1A241E',
        weight: 4.5,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(overlayGroup);
    }

    // Remaining Cargo Route Segment (Warm Amber Dashed #DB9558)
    if (mapState.remainingPath.length >= 2 && !mapState.isDelivered) {
      L.polyline(mapState.remainingPath, {
        color: '#DB9558',
        weight: 4,
        dashArray: '8, 9',
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(overlayGroup);
    }

    // Origin Warehouse Marker (hide overlapping badge if Mobil Box is parked right on top of origin)
    if (
      !coordsTooClose(mapState.originCoords, mapState.truckCoords) ||
      mapState.hasKnownDestination
    ) {
      const originIcon = L.divIcon({
        className: 'ruma-leaflet-div-icon',
        html: buildOriginMarkerHtml(
          mapState.originLabel,
          mapState.originSubtitle
        ),
        iconSize: [185, 48],
        iconAnchor: [92, 46],
        popupAnchor: [0, -44],
      });

      L.marker(mapState.originCoords, {
        icon: originIcon,
        zIndexOffset: 200,
      })
        .bindPopup(
          `<div style="padding:10px 12px;max-width:220px;"><div style="font-size:11px;font-weight:800;color:#1A241E;">${escapeHtml(mapState.originLabel)}</div><div style="font-size:10px;color:#4B5563;margin-top:2px;">${escapeHtml(mapState.originSubtitle)}</div></div>`,
          { className: 'ruma-leaflet-popup' }
        )
        .addTo(overlayGroup);
    }

    // Destination City Marker (Zero-PII city hub level)
    if (mapState.hasKnownDestination) {
      const destIcon = L.divIcon({
        className: 'ruma-leaflet-div-icon',
        html: buildDestinationMarkerHtml(
          mapState.destinationLabel,
          mapState.destinationSubtitle
        ),
        iconSize: [185, 48],
        iconAnchor: [92, 46],
        popupAnchor: [0, -44],
      });

      L.marker(mapState.destinationCoords, {
        icon: destIcon,
        zIndexOffset: 220,
      })
        .bindPopup(
          `<div style="padding:10px 12px;max-width:230px;"><div style="font-size:11px;font-weight:800;color:#BE123C;">${escapeHtml(mapState.destinationLabel)}</div><div style="font-size:10.5px;font-weight:700;color:#1A241E;margin-top:2px;">${escapeHtml(mapState.destinationSubtitle)}</div><div style="font-size:9.5px;color:#6B7280;margin-top:3px;">Titik wilayah kota tujuan ditampilkan tanpa alamat rumah demi menjaga privasi pembeli.</div></div>`,
          { className: 'ruma-leaflet-popup' }
        )
        .addTo(overlayGroup);
    }

    // Historical Event Checkpoints along the route
    for (const cp of mapState.checkpoints) {
      if (
        coordsTooClose(cp.coords, mapState.truckCoords) ||
        coordsTooClose(cp.coords, mapState.originCoords)
      ) {
        continue;
      }

      const cpIcon = L.divIcon({
        className: 'ruma-leaflet-div-icon',
        html: buildCheckpointDotHtml(),
        iconSize: [12, 12],
        iconAnchor: [6, 6],
        popupAnchor: [0, -8],
      });

      L.marker(cp.coords, { icon: cpIcon, zIndexOffset: 250 })
        .bindPopup(
          `<div style="padding:10px 12px;max-width:230px;">
            <div style="font-size:10.5px;font-weight:800;color:#1A241E;">${escapeHtml(cp.location)}</div>
            <div style="font-size:9.5px;color:#6B7280;margin-top:2px;">${escapeHtml(formatDateTime(cp.eventTime))} WIB</div>
            <div style="font-size:10px;color:#4B5563;margin-top:5px;line-height:1.4;">${escapeHtml(cp.description)}</div>
          </div>`,
          { className: 'ruma-leaflet-popup' }
        )
        .addTo(overlayGroup);
    }

    // Primary Live Mobil Box Cargo Marker (Highest zIndex)
    const truckIcon = L.divIcon({
      className: 'ruma-leaflet-div-icon',
      html: buildMobileBoxMarkerHtml(mapState),
      iconSize: [210, 106],
      iconAnchor: [105, 100],
      popupAnchor: [0, -96],
    });

    L.marker(mapState.truckCoords, {
      icon: truckIcon,
      zIndexOffset: 900,
    })
      .bindPopup(buildTruckPopupHtml(mapState), {
        className: 'ruma-leaflet-popup',
        maxWidth: 280,
      })
      .addTo(overlayGroup);

    // Fit map view cleanly when route/shipment changes (and once when road geometry arrives if user hasn't panned)
    const viewportKey = `${mapState.originCoords.join(',')}|${mapState.destinationCoords.join(',')}|${mapState.hasKnownDestination}|${mapState.packageLabel}|${mapState.truckStatusBadge}`;
    const isNewViewportKey = lastFittedKeyRef.current !== viewportKey;
    const isFirstRoadUpgrade =
      mapState.isRoadRouted && !lastFittedRoadRef.current && !userDraggedRef.current;

    if (isNewViewportKey) {
      userDraggedRef.current = false;
      lastFittedRoadRef.current = false;
    }

    if (isNewViewportKey || isFirstRoadUpgrade) {
      const boundsPoints: LatLngTuple[] =
        mapState.hasKnownDestination && fullRoutePoints.length >= 2
          ? fullRoutePoints
          : [
              mapState.originCoords,
              mapState.truckCoords,
              ...(mapState.hasKnownDestination ? [mapState.destinationCoords] : []),
            ];

      if (
        boundsPoints.length >= 2 &&
        !coordsTooClose(boundsPoints[0], boundsPoints[boundsPoints.length - 1])
      ) {
        const bounds = L.latLngBounds(boundsPoints);
        map.fitBounds(bounds, {
          paddingTopLeft: [70, 95],
          paddingBottomRight: [70, 75],
          maxZoom: 13,
          animate: true,
        });
      } else {
        map.setView(mapState.truckCoords, 13, { animate: true });
      }

      lastFittedKeyRef.current = viewportKey;
      if (mapState.isRoadRouted) {
        lastFittedRoadRef.current = true;
      }
    }
  }, [mapState]);

  const handleFocusTruck = () => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo(mapState.truckCoords, Math.max(map.getZoom(), 13), {
      duration: 0.7,
    });
  };

  const handleFitFullRoute = () => {
    const map = mapRef.current;
    if (!map) return;
    const routePts: LatLngTuple[] = [
      ...mapState.traveledPath,
      ...mapState.remainingPath.slice(1),
    ];
    const pts: LatLngTuple[] =
      mapState.hasKnownDestination && routePts.length >= 2
        ? routePts
        : [
            mapState.originCoords,
            mapState.truckCoords,
            ...(mapState.hasKnownDestination ? [mapState.destinationCoords] : []),
          ];
    if (pts.length >= 2) {
      map.flyToBounds(L.latLngBounds(pts), {
        paddingTopLeft: [70, 95],
        paddingBottomRight: [70, 75],
        maxZoom: 13,
        duration: 0.7,
      });
    } else {
      map.flyTo(mapState.truckCoords, 13, { duration: 0.6 });
    }
  };

  const distanceText = mapState.isDelivered
    ? 'Tiba di kota tujuan'
    : mapState.hasKnownDestination && mapState.remainingDistanceKm > 0
      ? `${mapState.remainingDistanceKm.toLocaleString('id-ID')} km lagi`
      : 'Standby di Warehouse Tangerang';

  return (
    <div
      className={`relative w-full h-80 sm:h-96 rounded-xl overflow-hidden border border-[#E5E7EB] bg-[#FCFBF8] isolate z-0 ${
        mapStyle === 'modern' ? 'ruma-map-modern' : 'ruma-map-osm'
      }`}
    >
      {/* Real Interactive Leaflet Map Mount Node (keep className static so Leaflet classes stay intact) */}
      <div
        ref={containerRef}
        id="ruma-cargo-leaflet-map"
        className="w-full h-full"
        aria-label="Peta interaktif lokasi Mobil Box kargo RUMA"
      />

      {/* Top-Right Interactive Map Controls */}
      <div className="absolute top-3 right-3 z-[450] flex flex-wrap items-center justify-end gap-1.5 pointer-events-auto">
        <button
          type="button"
          onClick={handleFocusTruck}
          title="Pusatkan peta ke posisi Mobil Box"
          className="px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-white text-[#1A241E] border border-[#E5E7EB] shadow-sm text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <LocateFixedIcon className="w-3.5 h-3.5 text-[#DB9558]" />
          <span className="hidden sm:inline">Posisi Mobil Box</span>
        </button>

        {mapState.hasKnownDestination && (
          <button
            type="button"
            onClick={handleFitFullRoute}
            title="Lihat seluruh rute pengiriman"
            className="px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-white text-[#4B5563] border border-[#E5E7EB] shadow-sm text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MaximizeIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lihat Rute</span>
          </button>
        )}

        <button
          type="button"
          onClick={() =>
            setMapStyle((prev) => (prev === 'modern' ? 'osm' : 'modern'))
          }
          title="Ganti gaya peta (OSM Modern / OSM Standar)"
          aria-pressed={mapStyle === 'modern'}
          className="px-2.5 py-1.5 rounded-lg bg-white/95 hover:bg-white text-[#4B5563] border border-[#E5E7EB] shadow-sm text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <LayersIcon className="w-3.5 h-3.5 text-[#97A87A]" />
          <span>{mapStyle === 'modern' ? 'Modern' : 'OSM'}</span>
        </button>
      </div>

      {/* Bottom-Left Live GPS Telemetry Mini Bar (Matches legacy-ui TrackOrderPage) */}
      <div className="absolute bottom-3 left-3 z-[450] max-w-[calc(100%-5rem)] bg-white/92 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-[#E5E7EB] shadow-sm text-[10.5px] text-[#4B5563] flex flex-wrap items-center gap-x-3 gap-y-1 pointer-events-auto">
        <span className="flex items-center gap-1.5">
          <NavigationIcon className="w-3 h-3 text-[#DB9558] shrink-0" />
          <span>
            Jarak Tempuh: <strong className="text-[#1A241E]">{distanceText}</strong>
          </span>
        </span>
        <span className="text-[#D1D5DB] hidden sm:inline">•</span>
        <span>
          Status Jalur:{' '}
          <strong className="text-[#1A241E]">
            {mapState.fleet.trafficStatus}
          </strong>
        </span>
        <span className="text-[#D1D5DB] hidden md:inline">•</span>
        <span className="hidden md:inline">
          Progres:{' '}
          <strong className="text-[#97A87A]">{mapState.progressPercent}%</strong>
        </span>
      </div>
    </div>
  );
}
