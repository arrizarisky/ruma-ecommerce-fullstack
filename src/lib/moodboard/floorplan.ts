import type {
  MoodboardCutoutCorner,
  MoodboardFloorplanConfig,
  MoodboardRoomShape,
  UserMoodboard,
} from '@/types/catalog';

export const MIN_ROOM_DIM_CM = 200;
export const MAX_ROOM_DIM_CM = 1000;
export const ROOM_DIM_STEP_CM = 10;
export const MIN_CUTOUT_CM = 60;
export const MIN_ARM_CM = 100;
export const DEFAULT_CUTOUT_CM = 120;

export const ROOM_PRESETS = [
  { key: 'kos-3x3', label: 'Kos 3×3 m', widthCm: 300, lengthCm: 300 },
  { key: 'kos-3x4', label: 'Kos 3×4 m', widthCm: 300, lengthCm: 400 },
  { key: 'studio-4x5', label: 'Studio 4×5 m', widthCm: 400, lengthCm: 500 },
  {
    key: 'ruang-tamu-5x6',
    label: 'Ruang Tamu 5×6 m',
    widthCm: 500,
    lengthCm: 600,
  },
] as const;

export type RoomPresetKey = (typeof ROOM_PRESETS)[number]['key'];

export const CUTOUT_CORNER_OPTIONS: Array<{
  key: MoodboardCutoutCorner;
  label: string;
  shortLabel: string;
}> = [
  { key: 'top-left', label: 'Kiri Atas', shortLabel: 'Kiri Atas' },
  { key: 'top-right', label: 'Kanan Atas', shortLabel: 'Kanan Atas' },
  { key: 'bottom-left', label: 'Kiri Bawah', shortLabel: 'Kiri Bawah' },
  { key: 'bottom-right', label: 'Kanan Bawah', shortLabel: 'Kanan Bawah' },
];

export const DEFAULT_FLOORPLAN_CONFIG: MoodboardFloorplanConfig = {
  widthCm: 300,
  lengthCm: 300,
  shape: 'rectangle',
  cutoutCorner: 'top-right',
  cutoutWidthCm: DEFAULT_CUTOUT_CM,
  cutoutLengthCm: DEFAULT_CUTOUT_CM,
};

export interface FloorPointCm {
  x: number;
  y: number;
}

export interface FloorRectCm {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface FloorCutoutRectCm {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FloorplanGeometry {
  polygonPoints: FloorPointCm[];
  cutoutRect: FloorCutoutRectCm | null;
  validRects: FloorRectCm[];
  innerCorner: FloorPointCm | null;
  handles: {
    east: FloorPointCm;
    south: FloorPointCm;
    southeast: FloorPointCm | null;
    cutoutVertical: FloorPointCm | null;
    cutoutHorizontal: FloorPointCm | null;
    cutoutCorner: FloorPointCm | null;
  };
  areaM2: number;
  cutoutAreaM2: number;
}

/**
 * Snaps any centimeter value to the specified increment (default 10 cm).
 */
export function snapCm(
  value: number,
  step: number = ROOM_DIM_STEP_CM
): number {
  if (!Number.isFinite(value)) return MIN_ROOM_DIM_CM;
  return Math.round(value / step) * step;
}

/**
 * Clamps a room outer dimension into [200, 1000] cm snapped to 10 cm increments.
 */
export function clampRoomDimCm(value: number): number {
  const snapped = snapCm(value, ROOM_DIM_STEP_CM);
  return Math.min(MAX_ROOM_DIM_CM, Math.max(MIN_ROOM_DIM_CM, snapped));
}

/**
 * Normalizes a floorplan config so outer dimensions (200-1000 cm, 10 cm step)
 * and L-shape cutout bounds (>= 60 cm, leaving >= 100 cm room arm) remain valid.
 */
export function normalizeFloorplanConfig(
  input?: Partial<MoodboardFloorplanConfig> | null
): MoodboardFloorplanConfig {
  const widthCm = clampRoomDimCm(
    input?.widthCm ?? DEFAULT_FLOORPLAN_CONFIG.widthCm
  );
  const lengthCm = clampRoomDimCm(
    input?.lengthCm ?? DEFAULT_FLOORPLAN_CONFIG.lengthCm
  );
  const shape: MoodboardRoomShape =
    input?.shape === 'l-shape' ? 'l-shape' : 'rectangle';
  const cutoutCorner: MoodboardCutoutCorner =
    input?.cutoutCorner === 'top-left' ||
    input?.cutoutCorner === 'top-right' ||
    input?.cutoutCorner === 'bottom-left' ||
    input?.cutoutCorner === 'bottom-right'
      ? input.cutoutCorner
      : 'top-right';

  const maxCutoutW = Math.max(MIN_CUTOUT_CM, widthCm - MIN_ARM_CM);
  const maxCutoutL = Math.max(MIN_CUTOUT_CM, lengthCm - MIN_ARM_CM);

  const rawCutoutW = snapCm(
    input?.cutoutWidthCm ?? DEFAULT_CUTOUT_CM,
    ROOM_DIM_STEP_CM
  );
  const rawCutoutL = snapCm(
    input?.cutoutLengthCm ?? DEFAULT_CUTOUT_CM,
    ROOM_DIM_STEP_CM
  );

  const cutoutWidthCm = Math.min(maxCutoutW, Math.max(MIN_CUTOUT_CM, rawCutoutW));
  const cutoutLengthCm = Math.min(
    maxCutoutL,
    Math.max(MIN_CUTOUT_CM, rawCutoutL)
  );

  return {
    widthCm,
    lengthCm,
    shape,
    cutoutCorner,
    cutoutWidthCm,
    cutoutLengthCm,
  };
}

/**
 * Derives the matching quick preset key from floorplan config without duplicating state.
 */
export function inferPresetKeyFromFloorplan(
  config: MoodboardFloorplanConfig
): RoomPresetKey | 'custom' {
  if (config.shape !== 'rectangle') return 'custom';
  const matched = ROOM_PRESETS.find(
    (preset) =>
      preset.widthCm === config.widthCm && preset.lengthCm === config.lengthCm
  );
  return matched ? matched.key : 'custom';
}

/**
 * Extracts normalized floorplan config from a saved `UserMoodboard` record
 * (backward-compatible with legacy rows where `roomWidthCm`/`roomLengthCm` are null).
 */
export function extractFloorplanFromMoodboard(
  board: Pick<
    UserMoodboard,
    | 'roomWidthCm'
    | 'roomLengthCm'
    | 'roomShape'
    | 'cutoutCorner'
    | 'cutoutWidthCm'
    | 'cutoutLengthCm'
  >
): MoodboardFloorplanConfig {
  return normalizeFloorplanConfig({
    widthCm: board.roomWidthCm ?? DEFAULT_FLOORPLAN_CONFIG.widthCm,
    lengthCm: board.roomLengthCm ?? DEFAULT_FLOORPLAN_CONFIG.lengthCm,
    shape: board.roomShape,
    cutoutCorner: board.cutoutCorner,
    cutoutWidthCm: board.cutoutWidthCm,
    cutoutLengthCm: board.cutoutLengthCm,
  });
}

/**
 * Computes net floor area in square meters (m²).
 */
export function computeRoomAreaM2(config: MoodboardFloorplanConfig): number {
  const grossCm2 = config.widthCm * config.lengthCm;
  if (config.shape !== 'l-shape') {
    return grossCm2 / 10_000;
  }
  const cutoutCm2 = config.cutoutWidthCm * config.cutoutLengthCm;
  return Math.max(0, grossCm2 - cutoutCm2) / 10_000;
}

/**
 * Computes polygon vertices, cutout rect, interior containment rects,
 * resize handle coordinates, and net area for the active room floorplan.
 */
export function computeFloorplanGeometry(
  rawConfig: MoodboardFloorplanConfig
): FloorplanGeometry {
  const config = normalizeFloorplanConfig(rawConfig);
  const {
    widthCm: W,
    lengthCm: L,
    shape,
    cutoutCorner,
    cutoutWidthCm: cw,
    cutoutLengthCm: cl,
  } = config;

  if (shape === 'rectangle') {
    return {
      polygonPoints: [
        { x: 0, y: 0 },
        { x: W, y: 0 },
        { x: W, y: L },
        { x: 0, y: L },
      ],
      cutoutRect: null,
      validRects: [{ minX: 0, maxX: W, minY: 0, maxY: L }],
      innerCorner: null,
      handles: {
        east: { x: W, y: L / 2 },
        south: { x: W / 2, y: L },
        southeast: { x: W, y: L },
        cutoutVertical: null,
        cutoutHorizontal: null,
        cutoutCorner: null,
      },
      areaM2: (W * L) / 10_000,
      cutoutAreaM2: 0,
    };
  }

  let polygonPoints: FloorPointCm[];
  let cutoutRect: FloorCutoutRectCm;
  let validRects: FloorRectCm[];
  let innerCorner: FloorPointCm;
  let eastY: number;
  let southX: number;
  let southeast: FloorPointCm | null = { x: W, y: L };
  let cutoutVertical: FloorPointCm;
  let cutoutHorizontal: FloorPointCm;

  switch (cutoutCorner) {
    case 'top-left': {
      polygonPoints = [
        { x: cw, y: 0 },
        { x: W, y: 0 },
        { x: W, y: L },
        { x: 0, y: L },
        { x: 0, y: cl },
        { x: cw, y: cl },
      ];
      cutoutRect = { x: 0, y: 0, width: cw, height: cl };
      validRects = [
        { minX: 0, maxX: W, minY: cl, maxY: L },
        { minX: cw, maxX: W, minY: 0, maxY: L },
      ];
      innerCorner = { x: cw, y: cl };
      eastY = L / 2;
      southX = W / 2;
      cutoutVertical = { x: cw, y: cl / 2 };
      cutoutHorizontal = { x: cw / 2, y: cl };
      break;
    }
    case 'top-right': {
      polygonPoints = [
        { x: 0, y: 0 },
        { x: W - cw, y: 0 },
        { x: W - cw, y: cl },
        { x: W, y: cl },
        { x: W, y: L },
        { x: 0, y: L },
      ];
      cutoutRect = { x: W - cw, y: 0, width: cw, height: cl };
      validRects = [
        { minX: 0, maxX: W, minY: cl, maxY: L },
        { minX: 0, maxX: W - cw, minY: 0, maxY: L },
      ];
      innerCorner = { x: W - cw, y: cl };
      eastY = (cl + L) / 2;
      southX = W / 2;
      cutoutVertical = { x: W - cw, y: cl / 2 };
      cutoutHorizontal = { x: W - cw / 2, y: cl };
      break;
    }
    case 'bottom-left': {
      polygonPoints = [
        { x: 0, y: 0 },
        { x: W, y: 0 },
        { x: W, y: L },
        { x: cw, y: L },
        { x: cw, y: L - cl },
        { x: 0, y: L - cl },
      ];
      cutoutRect = { x: 0, y: L - cl, width: cw, height: cl };
      validRects = [
        { minX: 0, maxX: W, minY: 0, maxY: L - cl },
        { minX: cw, maxX: W, minY: 0, maxY: L },
      ];
      innerCorner = { x: cw, y: L - cl };
      eastY = L / 2;
      southX = (cw + W) / 2;
      cutoutVertical = { x: cw, y: L - cl / 2 };
      cutoutHorizontal = { x: cw / 2, y: L - cl };
      break;
    }
    case 'bottom-right': {
      polygonPoints = [
        { x: 0, y: 0 },
        { x: W, y: 0 },
        { x: W, y: L - cl },
        { x: W - cw, y: L - cl },
        { x: W - cw, y: L },
        { x: 0, y: L },
      ];
      cutoutRect = { x: W - cw, y: L - cl, width: cw, height: cl };
      validRects = [
        { minX: 0, maxX: W, minY: 0, maxY: L - cl },
        { minX: 0, maxX: W - cw, minY: 0, maxY: L },
      ];
      innerCorner = { x: W - cw, y: L - cl };
      eastY = (L - cl) / 2;
      southX = (W - cw) / 2;
      southeast = null;
      cutoutVertical = { x: W - cw, y: L - cl / 2 };
      cutoutHorizontal = { x: W - cw / 2, y: L - cl };
      break;
    }
  }

  return {
    polygonPoints,
    cutoutRect,
    validRects,
    innerCorner,
    handles: {
      east: { x: W, y: eastY },
      south: { x: southX, y: L },
      southeast,
      cutoutVertical,
      cutoutHorizontal,
      cutoutCorner: innerCorner,
    },
    areaM2: Math.max(0, W * L - cw * cl) / 10_000,
    cutoutAreaM2: (cw * cl) / 10_000,
  };
}

/**
 * Computes the axis-aligned bounding box (in cm) of a furniture footprint
 * after applying visual `scale` and `rotation` (degrees).
 */
export function getRotatedAabbCm(
  lengthCm: number,
  widthCm: number,
  scale: number,
  rotationDeg: number
): { rawW: number; rawH: number; aabbW: number; aabbH: number } {
  const rawW = Math.max(10, lengthCm * scale);
  const rawH = Math.max(10, widthCm * scale);
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  return {
    rawW,
    rawH,
    aabbW: rawW * cos + rawH * sin,
    aabbH: rawW * sin + rawH * cos,
  };
}

function clampCenterInsideRect(
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
  rect: FloorRectCm
): { cx: number; cy: number; fits: boolean } {
  const rectW = rect.maxX - rect.minX;
  const rectH = rect.maxY - rect.minY;
  const fits = halfW * 2 <= rectW + 0.01 && halfH * 2 <= rectH + 0.01;

  const minCx = rect.minX + halfW;
  const maxCx = rect.maxX - halfW;
  const minCy = rect.minY + halfH;
  const maxCy = rect.maxY - halfH;

  return {
    cx: minCx <= maxCx ? Math.min(maxCx, Math.max(minCx, cx)) : (rect.minX + rect.maxX) / 2,
    cy: minCy <= maxCy ? Math.min(maxCy, Math.max(minCy, cy)) : (rect.minY + rect.maxY) / 2,
    fits,
  };
}

/**
 * Clamps a furniture item's top-left (x, y) in cm so its rotated bounding box
 * remains inside the valid floorplan area (supporting both Rectangle and L-Shape).
 */
export function clampNodeToFloorplan(
  node: {
    x: number;
    y: number;
    lengthCm: number;
    widthCm: number;
    scale: number;
    rotation: number;
  },
  config: MoodboardFloorplanConfig,
  precomputedGeometry?: FloorplanGeometry
): { x: number; y: number; overflowsFloor: boolean } {
  const geometry = precomputedGeometry ?? computeFloorplanGeometry(config);
  const { rawW, rawH, aabbW, aabbH } = getRotatedAabbCm(
    node.lengthCm,
    node.widthCm,
    node.scale,
    node.rotation
  );

  const halfW = aabbW / 2;
  const halfH = aabbH / 2;
  const origCx = node.x + rawW / 2;
  const origCy = node.y + rawH / 2;

  const candidates = geometry.validRects.map((rect) => {
    const clamped = clampCenterInsideRect(origCx, origCy, halfW, halfH, rect);
    const dx = clamped.cx - origCx;
    const dy = clamped.cy - origCy;
    return {
      ...clamped,
      distSq: dx * dx + dy * dy,
      area: (rect.maxX - rect.minX) * (rect.maxY - rect.minY),
    };
  });

  const fitting = candidates.filter((c) => c.fits);
  const chosen =
    fitting.length > 0
      ? fitting.reduce((best, curr) => (curr.distSq < best.distSq ? curr : best))
      : candidates.reduce((best, curr) => (curr.area > best.area ? curr : best));

  return {
    x: Math.round(chosen.cx - rawW / 2),
    y: Math.round(chosen.cy - rawH / 2),
    overflowsFloor: fitting.length === 0,
  };
}

/**
 * Remaps screen-space pointer deltas into canvas-local deltas,
 * handling the 90-degree clockwise CSS Landscape Fallback rotation.
 */
export function mapPointerDeltaToCanvas(
  rawDeltaX: number,
  rawDeltaY: number,
  isCssLandscapeFallback: boolean
): { deltaX: number; deltaY: number } {
  if (isCssLandscapeFallback) {
    return {
      deltaX: rawDeltaY,
      deltaY: -rawDeltaX,
    };
  }
  return {
    deltaX: rawDeltaX,
    deltaY: rawDeltaY,
  };
}

/**
 * Maps screen pointer coordinates to local coordinates inside an element's DOMRect,
 * accounting for the 90-degree clockwise CSS Landscape Fallback rotation.
 */
export function mapClientPointToLocal(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  isCssLandscapeFallback: boolean
): { localX: number; localY: number } {
  if (isCssLandscapeFallback) {
    return {
      localX: clientY - rect.top,
      localY: rect.right - clientX,
    };
  }
  return {
    localX: clientX - rect.left,
    localY: clientY - rect.top,
  };
}
