import { formatDate } from '@/lib/formatters';
import type { OrderStatus, ShipmentStatus } from '@/types/database';
import type {
  PublicShipmentDTO,
  PublicShipmentEventDTO,
} from '@/types/tracking';

export type LatLngTuple = [number, number];

interface GeoPlace {
  key: string;
  label: string;
  coords: LatLngTuple;
  aliases: readonly string[];
}

export const RUMA_WAREHOUSE_ORIGIN: GeoPlace = {
  key: 'warehouse_tangerang',
  label: 'Warehouse Pusat RUMA, Tangerang',
  coords: [-6.2289, 106.6258],
  aliases: ['warehouse pusat ruma', 'gudang ruma', 'warehouse tangerang'],
};

const TANGERANG_SORT_HUB: GeoPlace = {
  key: 'hub_tangerang',
  label: 'Hub Sortir Kargo Tangerang',
  coords: [-6.2088, 106.689],
  aliases: ['hub kargo', 'bitung', 'cikupa'],
};

const INDONESIA_PLACES: readonly GeoPlace[] = [
  {
    key: 'jakarta_selatan',
    label: 'Jakarta Selatan',
    coords: [-6.2615, 106.8106],
    aliases: ['jakarta selatan', 'jaksel', 'kebayoran', 'senopati', 'kemang'],
  },
  {
    key: 'jakarta_pusat',
    label: 'Jakarta Pusat',
    coords: [-6.1865, 106.8341],
    aliases: ['jakarta pusat', 'jakpus', 'menteng', 'tanah abang', 'sudirman'],
  },
  {
    key: 'jakarta_barat',
    label: 'Jakarta Barat',
    coords: [-6.1674, 106.7637],
    aliases: ['jakarta barat', 'jakbar', 'kebon jeruk', 'puri'],
  },
  {
    key: 'jakarta_timur',
    label: 'Jakarta Timur',
    coords: [-6.225, 106.9004],
    aliases: ['jakarta timur', 'jaktim', 'cawang', 'cakung'],
  },
  {
    key: 'jakarta_utara',
    label: 'Jakarta Utara',
    coords: [-6.1384, 106.8639],
    aliases: ['jakarta utara', 'jakut', 'kelapa gading', 'sunter', 'priok'],
  },
  {
    key: 'tangerang_selatan',
    label: 'Kota Tangerang Selatan',
    coords: [-6.2886, 106.7179],
    aliases: ['tangerang selatan', 'tangsel', 'bintaro', 'bsd', 'serpong'],
  },
  {
    key: 'tangerang',
    label: 'Kota Tangerang',
    coords: [-6.1783, 106.6319],
    aliases: ['kota tangerang', 'tangerang'],
  },
  {
    key: 'bekasi',
    label: 'Kota Bekasi',
    coords: [-6.2383, 106.9756],
    aliases: ['kota bekasi', 'bekasi', 'cikarang'],
  },
  {
    key: 'depok',
    label: 'Kota Depok',
    coords: [-6.4025, 106.7942],
    aliases: ['kota depok', 'depok', 'margonda'],
  },
  {
    key: 'bogor',
    label: 'Kota Bogor',
    coords: [-6.5971, 106.806],
    aliases: ['kota bogor', 'bogor', 'sentul'],
  },
  {
    key: 'bandung',
    label: 'Kota Bandung',
    coords: [-6.9175, 107.6191],
    aliases: ['kota bandung', 'bandung', 'cimahi'],
  },
  {
    key: 'surabaya',
    label: 'Kota Surabaya',
    coords: [-7.2575, 112.7521],
    aliases: ['kota surabaya', 'surabaya', 'sidoarjo'],
  },
  {
    key: 'semarang',
    label: 'Kota Semarang',
    coords: [-6.9667, 110.4167],
    aliases: ['kota semarang', 'semarang'],
  },
  {
    key: 'yogyakarta',
    label: 'Kota Yogyakarta',
    coords: [-7.7956, 110.3695],
    aliases: ['kota yogyakarta', 'yogyakarta', 'jogja', 'sleman'],
  },
  {
    key: 'surakarta',
    label: 'Kota Surakarta (Solo)',
    coords: [-7.5755, 110.8243],
    aliases: ['surakarta', 'solo'],
  },
  {
    key: 'malang',
    label: 'Kota Malang',
    coords: [-7.9666, 112.6326],
    aliases: ['kota malang', 'malang', 'batu'],
  },
  {
    key: 'denpasar',
    label: 'Kota Denpasar',
    coords: [-8.6705, 115.2126],
    aliases: ['kota denpasar', 'denpasar', 'bali', 'badung'],
  },
  {
    key: 'medan',
    label: 'Kota Medan',
    coords: [3.5952, 98.6722],
    aliases: ['kota medan', 'medan'],
  },
  {
    key: 'palembang',
    label: 'Kota Palembang',
    coords: [-2.9761, 104.7754],
    aliases: ['kota palembang', 'palembang'],
  },
  {
    key: 'makassar',
    label: 'Kota Makassar',
    coords: [-5.1477, 119.4327],
    aliases: ['kota makassar', 'makassar'],
  },
  {
    key: 'balikpapan',
    label: 'Kota Balikpapan',
    coords: [-1.2379, 116.8529],
    aliases: ['kota balikpapan', 'balikpapan'],
  },
  // Major intermediate highway & ferry hubs
  {
    key: 'cikampek',
    label: 'Cikampek',
    coords: [-6.4167, 107.4561],
    aliases: ['cikampek', 'karawang'],
  },
  {
    key: 'cirebon',
    label: 'Cirebon',
    coords: [-6.732, 108.5523],
    aliases: ['cirebon', 'palimanan'],
  },
  {
    key: 'tegal',
    label: 'Tegal',
    coords: [-6.8694, 109.1402],
    aliases: ['tegal', 'brebes'],
  },
  {
    key: 'pekalongan',
    label: 'Pekalongan',
    coords: [-6.8898, 109.6746],
    aliases: ['pekalongan', 'batang'],
  },
  {
    key: 'ngawi',
    label: 'Ngawi',
    coords: [-7.4038, 111.4461],
    aliases: ['ngawi', 'madiun'],
  },
  {
    key: 'mojokerto',
    label: 'Mojokerto',
    coords: [-7.4722, 112.4336],
    aliases: ['mojokerto', 'jombang'],
  },
  {
    key: 'lampung',
    label: 'Bandar Lampung',
    coords: [-5.4292, 105.261],
    aliases: ['bandar lampung', 'lampung', 'bakauheni'],
  },
  {
    key: 'jambi',
    label: 'Jambi',
    coords: [-1.6101, 103.6131],
    aliases: ['jambi'],
  },
  {
    key: 'pekanbaru',
    label: 'Pekanbaru',
    coords: [0.5071, 101.4478],
    aliases: ['pekanbaru', 'riau'],
  },
  {
    key: 'jakarta',
    label: 'DKI Jakarta',
    coords: [-6.2088, 106.8456],
    aliases: ['jakarta'],
  },
] as const;

const PLACE_BY_KEY = new Map<string, GeoPlace>(
  INDONESIA_PLACES.map((p) => [p.key, p])
);

/**
 * Realistic Indonesian cargo corridors (Tol Jakarta-Tangerang, Cipularang,
 * Trans-Jawa, Trans-Sumatera, and Inter-Island Priok cargo lanes).
 */
const CORRIDOR_WAYPOINTS: Record<string, readonly LatLngTuple[]> = {
  jakarta_selatan: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.2255, 106.752],
    [-6.2615, 106.8106],
  ],
  jakarta_pusat: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.1925, 106.768],
    [-6.1865, 106.8341],
  ],
  jakarta_barat: [
    [-6.2289, 106.6258],
    [-6.204, 106.682],
    [-6.1835, 106.729],
    [-6.1674, 106.7637],
  ],
  jakarta_timur: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.2295, 106.808],
    [-6.225, 106.9004],
  ],
  jakarta_utara: [
    [-6.2289, 106.6258],
    [-6.189, 106.695],
    [-6.153, 106.789],
    [-6.1384, 106.8639],
  ],
  tangerang: [
    [-6.2289, 106.6258],
    [-6.207, 106.643],
    [-6.191, 106.641],
    [-6.1783, 106.6319],
  ],
  tangerang_selatan: [
    [-6.2289, 106.6258],
    [-6.249, 106.659],
    [-6.271, 106.691],
    [-6.2886, 106.7179],
  ],
  bekasi: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.229, 106.835],
    [-6.2383, 106.9756],
  ],
  depok: [
    [-6.2289, 106.6258],
    [-6.265, 106.698],
    [-6.332, 106.758],
    [-6.4025, 106.7942],
  ],
  bogor: [
    [-6.2289, 106.6258],
    [-6.268, 106.742],
    [-6.435, 106.834],
    [-6.5971, 106.806],
  ],
  bandung: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.2846, 107.1705],
    [-6.4167, 107.4561],
    [-6.5569, 107.4433],
    [-6.9175, 107.6191],
  ],
  semarang: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.4167, 107.4561],
    [-6.732, 108.5523],
    [-6.8694, 109.1402],
    [-6.8898, 109.6746],
    [-6.9667, 110.4167],
  ],
  yogyakarta: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.4167, 107.4561],
    [-6.732, 108.5523],
    [-6.9667, 110.4167],
    [-7.3305, 110.5084],
    [-7.7956, 110.3695],
  ],
  surakarta: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.4167, 107.4561],
    [-6.732, 108.5523],
    [-6.9667, 110.4167],
    [-7.3305, 110.5084],
    [-7.5755, 110.8243],
  ],
  surabaya: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.4167, 107.4561],
    [-6.732, 108.5523],
    [-6.9667, 110.4167],
    [-7.4038, 111.4461],
    [-7.4722, 112.4336],
    [-7.2575, 112.7521],
  ],
  malang: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.4167, 107.4561],
    [-6.732, 108.5523],
    [-6.9667, 110.4167],
    [-7.4038, 111.4461],
    [-7.4722, 112.4336],
    [-7.9666, 112.6326],
  ],
  denpasar: [
    [-6.2289, 106.6258],
    [-6.2088, 106.689],
    [-6.732, 108.5523],
    [-6.9667, 110.4167],
    [-7.4722, 112.4336],
    [-7.7543, 113.2159],
    [-8.2192, 114.3691],
    [-8.6705, 115.2126],
  ],
  palembang: [
    [-6.2289, 106.6258],
    [-5.9304, 105.9987],
    [-5.8692, 105.7525],
    [-5.4292, 105.261],
    [-4.12, 105.05],
    [-2.9761, 104.7754],
  ],
  medan: [
    [-6.2289, 106.6258],
    [-5.9304, 105.9987],
    [-5.4292, 105.261],
    [-2.9761, 104.7754],
    [-1.6101, 103.6131],
    [0.5071, 101.4478],
    [3.5952, 98.6722],
  ],
  makassar: [
    [-6.2289, 106.6258],
    [-6.1045, 106.8861],
    [-5.85, 112.6],
    [-5.1477, 119.4327],
  ],
  balikpapan: [
    [-6.2289, 106.6258],
    [-6.1045, 106.8861],
    [-3.75, 112.2],
    [-1.2379, 116.8529],
  ],
};

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(a: LatLngTuple, b: LatLngTuple): number {
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function matchGeoPlaceFromText(text: string): GeoPlace | null {
  const normalized = text.trim().toLowerCase();
  if (!normalized) return null;

  for (const place of INDONESIA_PLACES) {
    if (place.aliases.some((alias) => normalized.includes(alias))) {
      return place;
    }
  }
  return null;
}

function splitPolylineAtRatio(
  points: readonly LatLngTuple[],
  rawRatio: number
): {
  currentCoords: LatLngTuple;
  traveledPath: LatLngTuple[];
  remainingPath: LatLngTuple[];
  totalDistanceKm: number;
  remainingDistanceKm: number;
  facing: 'east' | 'west';
} {
  const ratio = Math.max(0, Math.min(1, rawRatio));
  if (points.length === 0) {
    return {
      currentCoords: RUMA_WAREHOUSE_ORIGIN.coords,
      traveledPath: [RUMA_WAREHOUSE_ORIGIN.coords],
      remainingPath: [RUMA_WAREHOUSE_ORIGIN.coords],
      totalDistanceKm: 0,
      remainingDistanceKm: 0,
      facing: 'east',
    };
  }

  if (points.length === 1) {
    return {
      currentCoords: points[0],
      traveledPath: [points[0]],
      remainingPath: [points[0]],
      totalDistanceKm: 0,
      remainingDistanceKm: 0,
      facing: 'east',
    };
  }

  const segLengths: number[] = [];
  let totalDistanceKm = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    const d = haversineDistanceKm(points[i], points[i + 1]);
    segLengths.push(d);
    totalDistanceKm += d;
  }

  const targetDist = totalDistanceKm * ratio;
  let traversed = 0;

  for (let i = 0; i < segLengths.length; i += 1) {
    const segLen = segLengths[i];
    const start = points[i];
    const end = points[i + 1];

    if (traversed + segLen >= targetDist || i === segLengths.length - 1) {
      const localRatio =
        segLen > 0 ? Math.max(0, Math.min(1, (targetDist - traversed) / segLen)) : 0;
      const currentCoords: LatLngTuple = [
        start[0] + (end[0] - start[0]) * localRatio,
        start[1] + (end[1] - start[1]) * localRatio,
      ];
      const traveledPath = [...points.slice(0, i + 1), currentCoords];
      const remainingPath = [currentCoords, ...points.slice(i + 1)];
      const facing: 'east' | 'west' =
        end[1] - start[1] < -0.001 ? 'west' : 'east';

      return {
        currentCoords,
        traveledPath,
        remainingPath,
        totalDistanceKm,
        remainingDistanceKm: Math.max(0, totalDistanceKm - targetDist),
        facing,
      };
    }

    traversed += segLen;
  }

  const last = points[points.length - 1];
  const prev = points[points.length - 2];
  return {
    currentCoords: last,
    traveledPath: [...points],
    remainingPath: [last],
    totalDistanceKm,
    remainingDistanceKm: 0,
    facing: last[1] - prev[1] < -0.001 ? 'west' : 'east',
  };
}

function getStageProgressRatio(status: ShipmentStatus): number {
  switch (status) {
    case 'packed':
      return 0.0;
    case 'picked_up':
      return 0.16;
    case 'in_transit':
      return 0.58;
    case 'out_for_delivery':
      return 0.88;
    case 'delivered':
      return 1.0;
  }
}

export interface CargoMapCheckpoint {
  id: string;
  status: string;
  location: string;
  description: string;
  eventTime: string;
  coords: LatLngTuple;
}

export interface CargoFleetMeta {
  driverInitials: string;
  fleetName: string;
  vehiclePlate: string;
  vehicleLabel: string;
  trafficStatus: string;
}

export interface RoadRouteInput {
  points: readonly LatLngTuple[];
  explicitHubRatio?: number;
  roadDistanceKm?: number;
}

export interface ResolvedCargoMapState {
  originLabel: string;
  originSubtitle: string;
  originCoords: LatLngTuple;
  destinationLabel: string;
  destinationSubtitle: string;
  destinationCoords: LatLngTuple;
  hasKnownDestination: boolean;
  routingWaypoints: LatLngTuple[];
  isRoadRouted: boolean;
  truckCoords: LatLngTuple;
  truckFacing: 'east' | 'west';
  isLiveMoving: boolean;
  isDelivered: boolean;
  traveledPath: LatLngTuple[];
  remainingPath: LatLngTuple[];
  checkpoints: CargoMapCheckpoint[];
  remainingDistanceKm: number;
  totalDistanceKm: number;
  progressPercent: number;
  etaBadgeText: string;
  routeSummaryText: string;
  truckStatusBadge: string;
  truckLocationLabel: string;
  courierName: string;
  trackingNumber: string | null;
  packageLabel: string;
  latestEventDescription: string;
  fleet: CargoFleetMeta;
}

function deriveDeterministicFleet(
  seed: string,
  courierName: string,
  status: ShipmentStatus | null
): CargoFleetMeta {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  const plateNum = 9001 + (hash % 950);
  const upperCourier = courierName.toUpperCase();
  let suffix = 'RMA';
  let fleetName = 'Armada Kargo RUMA Express';

  if (upperCourier.includes('JNE') || upperCourier.includes('JTR')) {
    suffix = 'JTR';
    fleetName = 'Armada JNE Trucking Kargo';
  } else if (upperCourier.includes('SICEPAT') || upperCourier.includes('GOKIL')) {
    suffix = 'GKL';
    fleetName = 'Armada SiCepat Gokil';
  } else if (upperCourier.includes('LALAMOVE')) {
    suffix = 'LMV';
    fleetName = 'Armada Lalamove BlindVan';
  } else if (upperCourier.includes('J&T') || upperCourier.includes('JNT')) {
    suffix = 'JTC';
    fleetName = 'Armada J&T Cargo';
  }

  const words = fleetName.split(' ').filter(Boolean);
  const driverInitials =
    words.length >= 2
      ? `${words[0][0] ?? 'R'}${words[1][0] ?? 'M'}`.toUpperCase()
      : 'RM';

  return {
    driverInitials,
    fleetName,
    vehiclePlate: `B ${plateNum} ${suffix}`,
    vehicleLabel: 'Mobil Box BlindVan Proteksi Kayu',
    trafficStatus:
      status === 'delivered'
        ? 'Paket Diterima'
        : status === 'packed' || status === null
          ? 'Antrean Muat Gudang'
          : 'Lancar • GPS Aktif',
  };
}

function resolveDestinationPlace(
  activeShipment: PublicShipmentDTO | null,
  allShipments: readonly PublicShipmentDTO[],
  destinationCityName?: string
): { place: GeoPlace; known: boolean } {
  const tryMatchCity = (raw: string | undefined): GeoPlace | null => {
    if (!raw) return null;
    const matched = matchGeoPlaceFromText(raw);
    if (!matched) return null;
    return {
      ...matched,
      label: raw.trim() || matched.label,
    };
  };

  const directShipmentPlace = tryMatchCity(activeShipment?.destination_city);
  if (directShipmentPlace) {
    return { place: directShipmentPlace, known: true };
  }

  const fallbackOrderPlace = tryMatchCity(destinationCityName);
  if (fallbackOrderPlace) {
    return { place: fallbackOrderPlace, known: true };
  }

  // Try extracting destination city from recorded events across active or sibling shipments
  const orderedShipments = activeShipment
    ? [activeShipment, ...allShipments.filter((s) => s.id !== activeShipment.id)]
    : allShipments;

  for (const shipment of orderedShipments) {
    const shipmentPlace = tryMatchCity(shipment.destination_city);
    if (shipmentPlace) {
      return { place: shipmentPlace, known: true };
    }

    for (const ev of shipment.events) {
      if (
        ev.status === 'delivered' ||
        ev.status === 'out_for_delivery' ||
        ev.status === 'in_transit'
      ) {
        const matched = matchGeoPlaceFromText(ev.location);
        if (matched && matched.key !== 'tangerang') {
          return { place: matched, known: true };
        }
      }
    }
  }

  // Fallback destination hub (Jabodetabek distribution center) when order has 0 shipments yet
  const fallbackJakarta = PLACE_BY_KEY.get('jakarta_selatan') ?? {
    key: 'jakarta_selatan',
    label: 'Hub Distribusi Jabodetabek',
    coords: [-6.2615, 106.8106] as LatLngTuple,
    aliases: [],
  };
  return {
    place: {
      ...fallbackJakarta,
      label: 'Kota Tujuan Pengiriman',
    },
    known: false,
  };
}

function snapPointToPolyline(
  path: readonly LatLngTuple[],
  target: LatLngTuple,
  maxDistanceKm = 40
): LatLngTuple {
  if (path.length === 0) return target;
  let bestPoint = path[0];
  let bestDist = haversineDistanceKm(path[0], target);

  for (let i = 1; i < path.length; i += 1) {
    const dist = haversineDistanceKm(path[i], target);
    if (dist < bestDist) {
      bestDist = dist;
      bestPoint = path[i];
    }
  }

  return bestDist <= maxDistanceKm ? bestPoint : target;
}

function resolveEventCoords(
  event: PublicShipmentEventDTO,
  corridor: readonly LatLngTuple[],
  destinationKey: string,
  hasRoadGeometry: boolean
): LatLngTuple {
  if (event.status === 'packed') {
    return corridor[0] ?? RUMA_WAREHOUSE_ORIGIN.coords;
  }
  if (event.status === 'picked_up') {
    return splitPolylineAtRatio(corridor, 0.16).currentCoords;
  }
  if (event.status === 'delivered') {
    return corridor[corridor.length - 1] ?? RUMA_WAREHOUSE_ORIGIN.coords;
  }
  if (event.status === 'out_for_delivery') {
    return splitPolylineAtRatio(corridor, 0.88).currentCoords;
  }

  // For in_transit or custom event locations, check if a specific intermediate hub is named
  const matched = matchGeoPlaceFromText(event.location);
  if (
    matched &&
    matched.key !== destinationKey &&
    matched.key !== 'tangerang' &&
    matched.key !== 'warehouse_tangerang'
  ) {
    return hasRoadGeometry
      ? snapPointToPolyline(corridor, matched.coords)
      : matched.coords;
  }

  return splitPolylineAtRatio(corridor, 0.58).currentCoords;
}

export function resolveCargoMapRoute(params: {
  orderCode: string;
  orderStatus: OrderStatus;
  courierService: string;
  activeShipment: PublicShipmentDTO | null;
  allShipments: readonly PublicShipmentDTO[];
  destinationCityName?: string;
  roadRoute?: RoadRouteInput | null;
}): ResolvedCargoMapState {
  const {
    orderCode,
    orderStatus,
    courierService,
    activeShipment,
    allShipments,
    destinationCityName,
    roadRoute,
  } = params;

  const { place: destPlace, known: hasKnownDestination } =
    resolveDestinationPlace(activeShipment, allShipments, destinationCityName);

  const fallbackCorridor: readonly LatLngTuple[] =
    CORRIDOR_WAYPOINTS[destPlace.key] ?? [
      RUMA_WAREHOUSE_ORIGIN.coords,
      TANGERANG_SORT_HUB.coords,
      destPlace.coords,
    ];

  const hasRoadGeometry = Boolean(roadRoute && roadRoute.points.length >= 2);
  const corridor: readonly LatLngTuple[] = hasRoadGeometry
    ? roadRoute!.points
    : fallbackCorridor;

  const effectiveStatus: ShipmentStatus | null = activeShipment
    ? activeShipment.current_status
    : orderStatus === 'delivered' || orderStatus === 'completed'
      ? 'delivered'
      : null;

  const courierName = activeShipment?.courier_name || courierService || 'Armada Kargo RUMA';
  const fleet = deriveDeterministicFleet(
    activeShipment?.tracking_number ?? orderCode,
    courierName,
    effectiveStatus
  );

  // Standby mode before any shipment package is created by Admin/Warehouse
  if (!activeShipment) {
    const rawStandbyDist =
      roadRoute?.roadDistanceKm ?? splitPolylineAtRatio(corridor, 0).totalDistanceKm;
    const standbyDist = hasKnownDestination
      ? Math.round(rawStandbyDist * 10) / 10
      : 0;

    return {
      originLabel: 'Hub Pusat Tangerang',
      originSubtitle:
        orderStatus === 'pending_payment'
          ? 'Menunggu Verifikasi Pembayaran'
          : 'Antrean QC & Peti Kayu',
      originCoords: RUMA_WAREHOUSE_ORIGIN.coords,
      destinationLabel: hasKnownDestination
        ? `Wilayah Tujuan • ${destPlace.label}`
        : 'Menunggu Penjadwalan Rute',
      destinationSubtitle: hasKnownDestination
        ? 'Titik Kota Tujuan (Privasi Terjaga)'
        : 'Rute aktif setelah paket dikemas gudang',
      destinationCoords: destPlace.coords,
      hasKnownDestination,
      routingWaypoints: hasKnownDestination
        ? [RUMA_WAREHOUSE_ORIGIN.coords, destPlace.coords]
        : [],
      isRoadRouted: hasRoadGeometry,
      truckCoords: RUMA_WAREHOUSE_ORIGIN.coords,
      truckFacing: 'east',
      isLiveMoving: false,
      isDelivered: orderStatus === 'delivered' || orderStatus === 'completed',
      traveledPath: [RUMA_WAREHOUSE_ORIGIN.coords],
      remainingPath: hasKnownDestination ? [...corridor] : [RUMA_WAREHOUSE_ORIGIN.coords],
      checkpoints: [],
      remainingDistanceKm: standbyDist,
      totalDistanceKm: standbyDist,
      progressPercent: orderStatus === 'pending_payment' ? 5 : 15,
      etaBadgeText:
        orderStatus === 'pending_payment'
          ? 'Menunggu Pembayaran'
          : 'Persiapan Gudang',
      routeSummaryText: `${courierName} • Armada Standby di Warehouse Pusat Tangerang`,
      truckStatusBadge:
        orderStatus === 'pending_payment'
          ? 'Standby Gudang'
          : 'Persiapan Muat Kargo',
      truckLocationLabel: 'Warehouse Pusat RUMA, Tangerang',
      courierName,
      trackingNumber: null,
      packageLabel: 'Persiapan Pengemasan Koli',
      latestEventDescription:
        orderStatus === 'pending_payment'
          ? 'Mobil box kargo akan ditugaskan otomatis setelah pembayaran Midtrans terverifikasi.'
          : 'Tim gudang Tangerang sedang menyelesaikan QC peti kayu sebelum paket dimuat ke mobil box.',
      fleet,
    };
  }

  const latestEvent = activeShipment.events[0] ?? null;
  const matchedExplicitHub =
    activeShipment.current_status === 'in_transit' && latestEvent
      ? matchGeoPlaceFromText(latestEvent.location)
      : null;
  const explicitHub =
    matchedExplicitHub &&
    matchedExplicitHub.key !== destPlace.key &&
    matchedExplicitHub.key !== 'tangerang' &&
    matchedExplicitHub.key !== 'warehouse_tangerang'
      ? matchedExplicitHub
      : null;

  const routingWaypoints: LatLngTuple[] = explicitHub
    ? [RUMA_WAREHOUSE_ORIGIN.coords, explicitHub.coords, destPlace.coords]
    : [RUMA_WAREHOUSE_ORIGIN.coords, destPlace.coords];

  const stageRatio = getStageProgressRatio(activeShipment.current_status);
  const splitRatio =
    hasRoadGeometry && roadRoute?.explicitHubRatio !== undefined
      ? roadRoute.explicitHubRatio
      : stageRatio;

  const split = splitPolylineAtRatio(corridor, splitRatio);

  let truckCoords = split.currentCoords;
  let traveledPath = split.traveledPath;
  let remainingPath = split.remainingPath;
  let remainingDistanceKm = split.remainingDistanceKm;

  // Fallback straight-hub placement only while OSRM road geometry is not yet available
  if (!hasRoadGeometry && explicitHub) {
    truckCoords = explicitHub.coords;
    traveledPath = [RUMA_WAREHOUSE_ORIGIN.coords, TANGERANG_SORT_HUB.coords, explicitHub.coords];
    remainingPath = [explicitHub.coords, destPlace.coords];
    remainingDistanceKm = haversineDistanceKm(explicitHub.coords, destPlace.coords);
  }

  const checkpoints: CargoMapCheckpoint[] = [...activeShipment.events]
    .reverse()
    .map((ev) => ({
      id: ev.id,
      status: ev.status,
      location: ev.location,
      description: ev.description,
      eventTime: ev.event_time,
      coords: resolveEventCoords(ev, corridor, destPlace.key, hasRoadGeometry),
    }));

  const isDelivered = activeShipment.current_status === 'delivered';
  const isLiveMoving =
    activeShipment.current_status === 'picked_up' ||
    activeShipment.current_status === 'in_transit' ||
    activeShipment.current_status === 'out_for_delivery';

  const etaBadgeText = isDelivered
    ? 'Paket Telah Tiba'
    : activeShipment.current_status === 'out_for_delivery'
      ? 'ETA: Segera Tiba Hari Ini'
      : activeShipment.estimated_delivery
        ? `ETA: ${formatDate(activeShipment.estimated_delivery)}`
        : activeShipment.current_status === 'packed'
          ? 'Siap Dijemput Kurir'
          : 'Dalam Perjalanan Kargo';

  const truckStatusBadge =
    activeShipment.current_status === 'packed'
      ? 'Muat di Gudang'
      : activeShipment.current_status === 'picked_up'
        ? 'Dijemput Kurir'
        : activeShipment.current_status === 'in_transit'
          ? 'Dalam Transit'
          : activeShipment.current_status === 'out_for_delivery'
            ? 'Menuju Alamat'
            : 'Tiba di Tujuan';

  return {
    originLabel: 'Hub Pusat Tangerang',
    originSubtitle: 'QC Peti Kayu Selesai',
    originCoords: RUMA_WAREHOUSE_ORIGIN.coords,
    destinationLabel: `Wilayah Tujuan`,
    destinationSubtitle: destPlace.label,
    destinationCoords: destPlace.coords,
    hasKnownDestination,
    routingWaypoints,
    isRoadRouted: hasRoadGeometry,
    truckCoords,
    truckFacing: split.facing,
    isLiveMoving,
    isDelivered,
    traveledPath,
    remainingPath,
    checkpoints,
    remainingDistanceKm: Math.round(remainingDistanceKm * 10) / 10,
    totalDistanceKm: Math.round(split.totalDistanceKm * 10) / 10,
    progressPercent: Math.round(stageRatio * 100),
    etaBadgeText,
    routeSummaryText: `${courierName} • Rute Hub Logistik Tangerang → ${destPlace.label}`,
    truckStatusBadge,
    truckLocationLabel:
      latestEvent?.location ||
      (isDelivered ? destPlace.label : 'Warehouse Pusat RUMA, Tangerang'),
    courierName,
    trackingNumber: activeShipment.tracking_number,
    packageLabel: activeShipment.package_label,
    latestEventDescription:
      latestEvent?.description ||
      'Paket furnitur sedang dalam penanganan armada kargo terproteksi peti kayu RUMA.',
    fleet,
  };
}
