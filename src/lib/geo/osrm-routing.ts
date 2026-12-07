import {
  haversineDistanceKm,
  type LatLngTuple,
  type RoadRouteInput,
} from '@/lib/constants/indonesia-geo';

const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving';
const OSRM_REQUEST_TIMEOUT_MS = 6_000;
const MAX_RENDERED_VERTICES = 650;

interface OsrmRouteLeg {
  distance?: number;
}

interface OsrmRouteResponse {
  code?: string;
  routes?: Array<{
    distance?: number;
    legs?: OsrmRouteLeg[];
    geometry?: {
      type?: string;
      coordinates?: Array<[number, number]>;
    };
  }>;
}

const roadRouteCache = new Map<string, RoadRouteInput>();

export function buildRoadRouteCacheKey(
  waypoints: readonly LatLngTuple[]
): string {
  return waypoints
    .map(([lat, lng]) => `${lat.toFixed(4)},${lng.toFixed(4)}`)
    .join('|');
}

export function getCachedRoadRoute(
  waypoints: readonly LatLngTuple[]
): RoadRouteInput | null {
  if (waypoints.length < 2) return null;
  return roadRouteCache.get(buildRoadRouteCacheKey(waypoints)) ?? null;
}

function perpendicularDistanceDeg(
  point: LatLngTuple,
  lineStart: LatLngTuple,
  lineEnd: LatLngTuple
): number {
  const dLng = lineEnd[1] - lineStart[1];
  const dLat = lineEnd[0] - lineStart[0];
  if (dLng === 0 && dLat === 0) {
    return Math.hypot(point[0] - lineStart[0], point[1] - lineStart[1]);
  }
  const t =
    ((point[1] - lineStart[1]) * dLng + (point[0] - lineStart[0]) * dLat) /
    (dLng * dLng + dLat * dLat);
  const clamped = Math.max(0, Math.min(1, t));
  const projLat = lineStart[0] + clamped * dLat;
  const projLng = lineStart[1] + clamped * dLng;
  return Math.hypot(point[0] - projLat, point[1] - projLng);
}

/**
 * Iterative Douglas-Peucker simplification (explicit stack avoids call-stack
 * overflow on 20k-50k cross-island OSRM vertex arrays).
 */
function douglasPeucker(
  points: readonly LatLngTuple[],
  toleranceDeg: number
): LatLngTuple[] {
  if (points.length <= 2) return [...points];

  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;

  const stack: Array<[number, number]> = [[0, points.length - 1]];

  while (stack.length > 0) {
    const range = stack.pop();
    if (!range) break;
    const [startIdx, endIdx] = range;
    if (endIdx - startIdx <= 1) continue;

    let maxDist = 0;
    let maxIdx = -1;
    const startPt = points[startIdx];
    const endPt = points[endIdx];

    for (let i = startIdx + 1; i < endIdx; i += 1) {
      const dist = perpendicularDistanceDeg(points[i], startPt, endPt);
      if (dist > maxDist) {
        maxDist = dist;
        maxIdx = i;
      }
    }

    if (maxDist > toleranceDeg && maxIdx !== -1) {
      keep[maxIdx] = 1;
      stack.push([startIdx, maxIdx], [maxIdx, endIdx]);
    }
  }

  const simplified: LatLngTuple[] = [];
  for (let i = 0; i < points.length; i += 1) {
    if (keep[i] === 1) {
      simplified.push(points[i]);
    }
  }
  return simplified;
}

function simplifyRoadGeometry(points: readonly LatLngTuple[]): LatLngTuple[] {
  if (points.length <= MAX_RENDERED_VERTICES) {
    return [...points];
  }

  let tolerance = 0.00035;
  let result = douglasPeucker(points, tolerance);
  for (let attempt = 0; attempt < 6 && result.length > MAX_RENDERED_VERTICES; attempt += 1) {
    tolerance *= 1.8;
    result = douglasPeucker(result, tolerance);
  }
  return result;
}

function anchorEndpoints(
  points: readonly LatLngTuple[],
  origin: LatLngTuple,
  destination: LatLngTuple
): LatLngTuple[] {
  const anchored = [...points];
  if (anchored.length === 0) return [origin, destination];

  if (haversineDistanceKm(origin, anchored[0]) > 0.01) {
    anchored.unshift(origin);
  } else {
    anchored[0] = origin;
  }

  const lastIdx = anchored.length - 1;
  if (haversineDistanceKm(anchored[lastIdx], destination) > 0.01) {
    anchored.push(destination);
  } else {
    anchored[lastIdx] = destination;
  }

  return anchored;
}

/**
 * Fetches real road-following driving geometry from OSRM (OpenStreetMap data)
 * and caches simplified [lat, lng] coordinates in memory.
 * Returns null gracefully if OSRM is unreachable or aborted.
 */
export async function fetchOsrmRoadRoute(
  waypoints: readonly LatLngTuple[],
  signal?: AbortSignal
): Promise<RoadRouteInput | null> {
  if (waypoints.length < 2) return null;

  const totalSpanKm = haversineDistanceKm(
    waypoints[0],
    waypoints[waypoints.length - 1]
  );
  if (totalSpanKm < 0.15) return null;

  const cacheKey = buildRoadRouteCacheKey(waypoints);
  const cached = roadRouteCache.get(cacheKey);
  if (cached) return cached;

  // OSRM expects longitude,latitude order
  const coordPath = waypoints
    .map(([lat, lng]) => `${lng.toFixed(5)},${lat.toFixed(5)}`)
    .join(';');
  const url = `${OSRM_BASE_URL}/${coordPath}?overview=full&geometries=geojson&steps=false`;

  const timeoutController = new AbortController();
  const timeoutId = setTimeout(
    () => timeoutController.abort(),
    OSRM_REQUEST_TIMEOUT_MS
  );
  const onParentAbort = () => timeoutController.abort();
  signal?.addEventListener('abort', onParentAbort, { once: true });

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: timeoutController.signal,
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as OsrmRouteResponse;
    const primaryRoute = payload.routes?.[0];
    const rawCoords = primaryRoute?.geometry?.coordinates;

    if (
      payload.code !== 'Ok' ||
      !primaryRoute ||
      !Array.isArray(rawCoords) ||
      rawCoords.length < 2
    ) {
      return null;
    }

    const latLngPoints: LatLngTuple[] = [];
    for (const pair of rawCoords) {
      if (
        Array.isArray(pair) &&
        pair.length >= 2 &&
        Number.isFinite(pair[0]) &&
        Number.isFinite(pair[1])
      ) {
        // Convert GeoJSON [lng, lat] -> Leaflet [lat, lng]
        latLngPoints.push([pair[1], pair[0]]);
      }
    }

    if (latLngPoints.length < 2) return null;

    const simplified = simplifyRoadGeometry(latLngPoints);
    const anchored = anchorEndpoints(
      simplified,
      waypoints[0],
      waypoints[waypoints.length - 1]
    );

    let explicitHubRatio: number | undefined;
    const legs = primaryRoute.legs;
    if (
      waypoints.length === 3 &&
      Array.isArray(legs) &&
      legs.length >= 2 &&
      typeof legs[0]?.distance === 'number'
    ) {
      const totalMeters =
        typeof primaryRoute.distance === 'number' && primaryRoute.distance > 0
          ? primaryRoute.distance
          : (legs[0].distance ?? 0) + (legs[1]?.distance ?? 0);
      if (totalMeters > 0) {
        explicitHubRatio = Math.max(
          0.05,
          Math.min(0.95, legs[0].distance / totalMeters)
        );
      }
    }

    const roadDistanceKm =
      typeof primaryRoute.distance === 'number' && primaryRoute.distance > 0
        ? primaryRoute.distance / 1000
        : undefined;

    const result: RoadRouteInput = {
      points: anchored,
      explicitHubRatio,
      roadDistanceKm,
    };

    roadRouteCache.set(cacheKey, result);
    return result;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onParentAbort);
  }
}
