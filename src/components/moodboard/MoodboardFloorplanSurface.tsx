'use client';

import { useId, type PointerEvent as ReactPointerEvent } from 'react';
import type { FloorplanGeometry } from '@/lib/moodboard/floorplan';
import type { MoodboardFloorplanConfig } from '@/types/catalog';

export type WallHandleKind =
  | 'east'
  | 'south'
  | 'southeast'
  | 'cutout-width'
  | 'cutout-length'
  | 'cutout-corner';

interface MoodboardFloorplanSurfaceProps {
  floorplan: MoodboardFloorplanConfig;
  geometry: FloorplanGeometry;
  pxPerCm: number;
  floorPxW: number;
  floorPxH: number;
  snapToGrid: boolean;
  activeWallHandle: WallHandleKind | null;
  onWallHandlePointerDown: (
    e: ReactPointerEvent<HTMLButtonElement>,
    handle: WallHandleKind
  ) => void;
}

/**
 * Renders the dynamic room floor polygon (Rectangle or L-Shape),
 * 20cm/100cm architectural grid, cutout hatch zone, edge dimension rulers,
 * and interactive wall/cutout resize handles.
 */
export function MoodboardFloorplanSurface({
  floorplan,
  geometry,
  pxPerCm,
  floorPxW,
  floorPxH,
  snapToGrid,
  activeWallHandle,
  onWallHandlePointerDown,
}: MoodboardFloorplanSurfaceProps) {
  const uid = useId().replace(/:/g, '');
  const grid20Id = `${uid}-grid-20`;
  const grid100Id = `${uid}-grid-100`;
  const hatchId = `${uid}-cutout-hatch`;

  const grid20Px = Math.max(4, 20 * pxPerCm);
  const grid100Px = Math.max(20, 100 * pxPerCm);

  const polygonPointsAttr = geometry.polygonPoints
    .map((pt) => `${(pt.x * pxPerCm).toFixed(2)},${(pt.y * pxPerCm).toFixed(2)}`)
    .join(' ');

  const cutoutPx = geometry.cutoutRect
    ? {
        x: geometry.cutoutRect.x * pxPerCm,
        y: geometry.cutoutRect.y * pxPerCm,
        w: geometry.cutoutRect.width * pxPerCm,
        h: geometry.cutoutRect.height * pxPerCm,
      }
    : null;

  return (
    <>
      {/* SVG Floor Polygon, Grids, Cutout Zone, and Architectural Walls */}
      <svg
        width={floorPxW}
        height={floorPxH}
        viewBox={`0 0 ${floorPxW} ${floorPxH}`}
        className="absolute inset-0 pointer-events-none overflow-visible drop-shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={grid20Id}
            width={grid20Px}
            height={grid20Px}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${grid20Px} 0 L 0 0 0 ${grid20Px}`}
              fill="none"
              stroke="#E5E7EB"
              strokeWidth={0.8}
              strokeOpacity={snapToGrid ? 0.95 : 0.45}
            />
          </pattern>

          <pattern
            id={grid100Id}
            width={grid100Px}
            height={grid100Px}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${grid100Px} 0 L 0 0 0 ${grid100Px}`}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth={1.1}
              strokeOpacity={0.65}
            />
          </pattern>

          <pattern
            id={hatchId}
            width="10"
            height="10"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="10"
              stroke="#D97706"
              strokeWidth="1.5"
              strokeOpacity="0.22"
            />
          </pattern>
        </defs>

        {/* L-Shape Cutout Hatch Area (Balkon / Kamar Mandi / Pilar) */}
        {cutoutPx && (
          <g>
            <rect
              x={cutoutPx.x}
              y={cutoutPx.y}
              width={cutoutPx.w}
              height={cutoutPx.h}
              fill={`url(#${hatchId})`}
              stroke="#DB9558"
              strokeOpacity={0.55}
              strokeWidth={1.25}
              strokeDasharray="5 4"
            />
          </g>
        )}

        {/* Solid Floor Surface + Scale Grids */}
        <polygon points={polygonPointsAttr} fill="#FFFFFF" />
        <polygon points={polygonPointsAttr} fill={`url(#${grid20Id})`} />
        <polygon points={polygonPointsAttr} fill={`url(#${grid100Id})`} />

        {/* Crisp Architectural Outer & Inner Walls */}
        <polygon
          points={polygonPointsAttr}
          fill="none"
          stroke="#1A241E"
          strokeWidth={3}
          strokeLinejoin="miter"
        />
      </svg>

      {/* Cutout Area Label */}
      {cutoutPx && cutoutPx.w >= 58 && cutoutPx.h >= 34 && (
        <div
          className="absolute pointer-events-none flex flex-col items-center justify-center text-center px-1"
          style={{
            left: `${cutoutPx.x}px`,
            top: `${cutoutPx.y}px`,
            width: `${cutoutPx.w}px`,
            height: `${cutoutPx.h}px`,
          }}
        >
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#B45309] bg-white/90 px-1.5 py-0.5 rounded-md border border-[#FDE68A]">
            Area Potongan
          </span>
          <span className="text-[10px] font-mono font-semibold text-[#92400E] mt-0.5 bg-white/85 px-1.5 rounded">
            {floorplan.cutoutWidthCm}×{floorplan.cutoutLengthCm} cm
          </span>
        </div>
      )}

      {/* Top Dimension Ruler (Width X) */}
      <div
        className="absolute -top-7 left-0 right-0 h-5 pointer-events-none flex items-center"
        aria-hidden="true"
      >
        <div className="w-full h-px bg-[#9CA3AF] relative flex items-center justify-center">
          <span className="absolute left-0 -top-1.5 h-3 w-px bg-[#6B7280]" />
          <span className="absolute right-0 -top-1.5 h-3 w-px bg-[#6B7280]" />
          <span className="px-2 py-0.5 rounded-full bg-white/95 border border-[#E5E7EB] shadow-2xs text-[10px] sm:text-[11px] font-mono font-bold text-[#1A241E] whitespace-nowrap">
            {floorplan.widthCm} cm ({(floorplan.widthCm / 100).toFixed(1)} m)
          </span>
        </div>
      </div>

      {/* Left Dimension Ruler (Length Y) */}
      <div
        className="absolute top-0 bottom-0 -left-7 w-5 pointer-events-none flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="h-full w-px bg-[#9CA3AF] relative flex items-center justify-center">
          <span className="absolute top-0 -left-1.5 w-3 h-px bg-[#6B7280]" />
          <span className="absolute bottom-0 -left-1.5 w-3 h-px bg-[#6B7280]" />
          <span className="-rotate-90 px-2 py-0.5 rounded-full bg-white/95 border border-[#E5E7EB] shadow-2xs text-[10px] sm:text-[11px] font-mono font-bold text-[#1A241E] whitespace-nowrap">
            {floorplan.lengthCm} cm ({(floorplan.lengthCm / 100).toFixed(1)} m)
          </span>
        </div>
      </div>

      {/* Live Drag Dimension HUD while dragging any wall handle */}
      {activeWallHandle && (
        <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-3 py-1 rounded-full bg-[#1A241E] text-white text-[11px] font-mono font-bold shadow-xl border border-white/15 whitespace-nowrap">
          {activeWallHandle.startsWith('cutout')
            ? `Potongan L: ${floorplan.cutoutWidthCm} × ${floorplan.cutoutLengthCm} cm • Lantai ${geometry.areaM2.toFixed(2)} m²`
            : `Ruangan: ${floorplan.widthCm} × ${floorplan.lengthCm} cm • ${geometry.areaM2.toFixed(2)} m²`}
        </div>
      )}

      {/* Outer Wall Resize Handle: East (Right Wall -> widthCm) */}
      <button
        type="button"
        onPointerDown={(e) => onWallHandlePointerDown(e, 'east')}
        aria-label="Geser dinding kanan untuk mengubah lebar ruangan"
        title="Tarik untuk ubah lebar ruangan (snap 10 cm)"
        className="absolute -translate-x-1/2 -translate-y-1/2 z-30 p-2.5 touch-none cursor-ew-resize group focus:outline-none"
        style={{
          left: `${geometry.handles.east.x * pxPerCm}px`,
          top: `${geometry.handles.east.y * pxPerCm}px`,
        }}
      >
        <span
          className={`flex flex-col items-center justify-center gap-0.5 w-3.5 h-10 rounded-full border-2 border-white shadow-md transition-colors ${
            activeWallHandle === 'east'
              ? 'bg-[#DB9558] scale-110'
              : 'bg-[#1A241E] group-hover:bg-[#97A87A]'
          }`}
        >
          <span className="w-0.5 h-3.5 rounded-full bg-white/85" />
        </span>
      </button>

      {/* Outer Wall Resize Handle: South (Bottom Wall -> lengthCm) */}
      <button
        type="button"
        onPointerDown={(e) => onWallHandlePointerDown(e, 'south')}
        aria-label="Geser dinding bawah untuk mengubah panjang ruangan"
        title="Tarik untuk ubah panjang ruangan (snap 10 cm)"
        className="absolute -translate-x-1/2 -translate-y-1/2 z-30 p-2.5 touch-none cursor-ns-resize group focus:outline-none"
        style={{
          left: `${geometry.handles.south.x * pxPerCm}px`,
          top: `${geometry.handles.south.y * pxPerCm}px`,
        }}
      >
        <span
          className={`flex items-center justify-center w-10 h-3.5 rounded-full border-2 border-white shadow-md transition-colors ${
            activeWallHandle === 'south'
              ? 'bg-[#DB9558] scale-110'
              : 'bg-[#1A241E] group-hover:bg-[#97A87A]'
          }`}
        >
          <span className="h-0.5 w-3.5 rounded-full bg-white/85" />
        </span>
      </button>

      {/* Outer Corner Handle: Southeast (widthCm + lengthCm simultaneously) */}
      {geometry.handles.southeast && (
        <button
          type="button"
          onPointerDown={(e) => onWallHandlePointerDown(e, 'southeast')}
          aria-label="Geser sudut kanan bawah untuk mengubah lebar dan panjang ruangan"
          title="Tarik sudut untuk ubah lebar & panjang sekaligus"
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 p-2.5 touch-none cursor-nwse-resize group focus:outline-none"
          style={{
            left: `${geometry.handles.southeast.x * pxPerCm}px`,
            top: `${geometry.handles.southeast.y * pxPerCm}px`,
          }}
        >
          <span
            className={`block w-4 h-4 rounded-full border-2 border-white shadow-md transition-transform ${
              activeWallHandle === 'southeast'
                ? 'bg-[#DB9558] scale-125'
                : 'bg-[#1A241E] group-hover:bg-[#97A87A] group-hover:scale-110'
            }`}
          />
        </button>
      )}

      {/* Inner L-Cutout Handles (Vertical Edge, Horizontal Edge, Inner Corner) */}
      {geometry.handles.cutoutVertical && (
        <button
          type="button"
          onPointerDown={(e) => onWallHandlePointerDown(e, 'cutout-width')}
          aria-label="Geser dinding dalam potongan L untuk mengubah lebar potongan"
          title="Tarik untuk ubah lebar potongan L (snap 10 cm)"
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 p-2.5 touch-none cursor-ew-resize group focus:outline-none"
          style={{
            left: `${geometry.handles.cutoutVertical.x * pxPerCm}px`,
            top: `${geometry.handles.cutoutVertical.y * pxPerCm}px`,
          }}
        >
          <span
            className={`flex items-center justify-center w-3.5 h-8 rounded-full border-2 border-white shadow-md transition-colors ${
              activeWallHandle === 'cutout-width'
                ? 'bg-[#1A241E] scale-110'
                : 'bg-[#DB9558] group-hover:bg-[#B45309]'
            }`}
          >
            <span className="w-0.5 h-3 rounded-full bg-white/90" />
          </span>
        </button>
      )}

      {geometry.handles.cutoutHorizontal && (
        <button
          type="button"
          onPointerDown={(e) => onWallHandlePointerDown(e, 'cutout-length')}
          aria-label="Geser dinding dalam potongan L untuk mengubah panjang potongan"
          title="Tarik untuk ubah panjang potongan L (snap 10 cm)"
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 p-2.5 touch-none cursor-ns-resize group focus:outline-none"
          style={{
            left: `${geometry.handles.cutoutHorizontal.x * pxPerCm}px`,
            top: `${geometry.handles.cutoutHorizontal.y * pxPerCm}px`,
          }}
        >
          <span
            className={`flex items-center justify-center w-8 h-3.5 rounded-full border-2 border-white shadow-md transition-colors ${
              activeWallHandle === 'cutout-length'
                ? 'bg-[#1A241E] scale-110'
                : 'bg-[#DB9558] group-hover:bg-[#B45309]'
            }`}
          >
            <span className="h-0.5 w-3 rounded-full bg-white/90" />
          </span>
        </button>
      )}

      {geometry.handles.cutoutCorner && (
        <button
          type="button"
          onPointerDown={(e) => onWallHandlePointerDown(e, 'cutout-corner')}
          aria-label="Geser sudut dalam potongan L"
          title="Tarik sudut dalam L untuk ubah lebar & panjang potongan"
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 p-2.5 touch-none cursor-move group focus:outline-none"
          style={{
            left: `${geometry.handles.cutoutCorner.x * pxPerCm}px`,
            top: `${geometry.handles.cutoutCorner.y * pxPerCm}px`,
          }}
        >
          <span
            className={`block w-4.5 h-4.5 rounded-full border-2 border-white shadow-md transition-transform ${
              activeWallHandle === 'cutout-corner'
                ? 'bg-[#1A241E] scale-125'
                : 'bg-[#DB9558] group-hover:bg-[#B45309] group-hover:scale-110'
            }`}
          />
        </button>
      )}
    </>
  );
}
