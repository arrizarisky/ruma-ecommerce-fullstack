'use client';

import { useState } from 'react';
import {
  ArrowLeftRightIcon,
  CheckIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon,
  RulerDimensionIcon,
  SquareRoomIcon,
} from '@/components/ui/RumaIcons';
import {
  computeFloorplanGeometry,
  CUTOUT_CORNER_OPTIONS,
  inferPresetKeyFromFloorplan,
  MAX_ROOM_DIM_CM,
  MIN_ARM_CM,
  MIN_CUTOUT_CM,
  MIN_ROOM_DIM_CM,
  ROOM_DIM_STEP_CM,
  ROOM_PRESETS,
  snapCm,
} from '@/lib/moodboard/floorplan';
import type {
  MoodboardCutoutCorner,
  MoodboardFloorplanConfig,
  MoodboardRoomShape,
} from '@/types/catalog';

interface DimensionStepperFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  accentColor?: 'sage' | 'terracotta';
  onChange: (nextValue: number) => void;
}

function DimensionStepperField({
  id,
  label,
  value,
  min,
  max,
  step = ROOM_DIM_STEP_CM,
  accentColor = 'sage',
  onChange,
}: DimensionStepperFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(String(value));

  const commitDraft = (raw: string) => {
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && raw.trim() !== '') {
      const snapped = snapCm(parsed, step);
      onChange(Math.min(max, Math.max(min, snapped)));
    }
    setIsEditing(false);
  };

  const displayValue = isEditing ? draftText : String(value);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[11px] font-bold text-[#1A241E] flex items-center gap-1.5"
        >
          <span>{label}</span>
          <span className="text-[10px] font-mono font-medium text-[#6B7280]">
            ({(value / 100).toFixed(1)} m)
          </span>
        </label>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onChange(Math.max(min, value - step))}
            disabled={value <= min}
            aria-label={`Kurangi ${label} ${step} cm`}
            className="w-7 h-7 rounded-lg bg-[#F3F4F6] hover:bg-[#E5E7EB] disabled:opacity-40 text-[#1A241E] flex items-center justify-center cursor-pointer transition-colors"
          >
            <MinusIcon className="w-3.5 h-3.5" />
          </button>

          <div className="relative flex items-center">
            <input
              id={id}
              type="number"
              min={min}
              max={max}
              step={step}
              value={displayValue}
              onFocus={() => {
                setDraftText(String(value));
                setIsEditing(true);
              }}
              onChange={(e) => {
                const raw = e.target.value;
                setDraftText(raw);
                const parsed = Number(raw);
                if (
                  raw.trim() !== '' &&
                  Number.isFinite(parsed) &&
                  parsed >= min &&
                  parsed <= max &&
                  parsed % step === 0
                ) {
                  onChange(parsed);
                }
              }}
              onBlur={() => commitDraft(draftText)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  commitDraft(draftText);
                  (e.currentTarget as HTMLInputElement).blur();
                }
              }}
              className="w-16 px-2 py-1 text-center font-mono text-xs font-bold text-[#1A241E] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#97A87A]"
            />
            <span className="ml-1 text-[10px] font-mono text-[#6B7280]">
              cm
            </span>
          </div>

          <button
            type="button"
            onClick={() => onChange(Math.min(max, value + step))}
            disabled={value >= max}
            aria-label={`Tambah ${label} ${step} cm`}
            className="w-7 h-7 rounded-lg bg-[#F3F4F6] hover:bg-[#E5E7EB] disabled:opacity-40 text-[#1A241E] flex items-center justify-center cursor-pointer transition-colors"
          >
            <PlusIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={`Slider ${label}`}
        className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-[#E5E7EB] ${
          accentColor === 'terracotta'
            ? 'accent-[#DB9558]'
            : 'accent-[#97A87A]'
        }`}
      />
      <div className="flex justify-between text-[10px] font-mono text-[#9CA3AF]">
        <span>{min} cm</span>
        <span>{max} cm</span>
      </div>
    </div>
  );
}

function CornerMiniIcon({ corner }: { corner: MoodboardCutoutCorner }) {
  const cutoutPos =
    corner === 'top-left'
      ? 'x="2" y="2"'
      : corner === 'top-right'
        ? 'x="12" y="2"'
        : corner === 'bottom-left'
          ? 'x="2" y="12"'
          : 'x="12" y="12"';

  const d =
    corner === 'top-left'
      ? 'M11 2 H22 V22 H2 V11 H11 Z'
      : corner === 'top-right'
        ? 'M2 2 H13 V11 H22 V22 H2 Z'
        : corner === 'bottom-left'
          ? 'M2 2 H22 V22 H11 V13 H2 Z'
          : 'M2 2 H22 V13 H13 V22 H2 Z';

  return (
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5 shrink-0"
      aria-hidden="true"
    >
      <rect
        x={cutoutPos.includes('x="2"') ? 2 : 12}
        y={cutoutPos.includes('y="2"') ? 2 : 12}
        width="10"
        height="10"
        rx="1.5"
        fill="#FEE2E2"
        stroke="#DB9558"
        strokeWidth="1"
        strokeDasharray="2 1.5"
      />
      <path
        d={d}
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface MoodboardFloorplanDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  floorplan: MoodboardFloorplanConfig;
  onUpdateFloorplan: (patch: Partial<MoodboardFloorplanConfig>) => void;
  onApplyPreset: (widthCm: number, lengthCm: number) => void;
}

/**
 * Slide-over floorplan sizing & shape configurator ("Atur Denah").
 * Lives inside `containerRef` (`z-[45]`) so it works seamlessly in Normal Mode,
 * Native Fullscreen, and CSS Landscape Fallback (`rotate-90`) on mobile devices.
 */
export function MoodboardFloorplanDrawer({
  isOpen,
  onClose,
  floorplan,
  onUpdateFloorplan,
  onApplyPreset,
}: MoodboardFloorplanDrawerProps) {
  if (!isOpen) return null;

  const geometry = computeFloorplanGeometry(floorplan);
  const activePresetKey = inferPresetKeyFromFloorplan(floorplan);

  const previewScale = Math.min(
    64 / floorplan.widthCm,
    64 / floorplan.lengthCm
  );
  const previewW = floorplan.widthCm * previewScale;
  const previewH = floorplan.lengthCm * previewScale;
  const previewOffsetX = (72 - previewW) / 2;
  const previewOffsetY = (72 - previewH) / 2;
  const previewPoints = geometry.polygonPoints
    .map(
      (pt) =>
        `${(previewOffsetX + pt.x * previewScale).toFixed(1)},${(
          previewOffsetY +
          pt.y * previewScale
        ).toFixed(1)}`
    )
    .join(' ');

  const maxCutoutW = Math.max(MIN_CUTOUT_CM, floorplan.widthCm - MIN_ARM_CM);
  const maxCutoutL = Math.max(MIN_CUTOUT_CM, floorplan.lengthCm - MIN_ARM_CM);

  return (
    <div
      className="fixed inset-0 z-[45] flex justify-end overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Atur Ukuran dan Bentuk Denah Ruangan"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="pointer-events-auto relative z-10 w-[90%] max-w-[390px] h-full bg-white shadow-2xl border-l border-[#F3F4F6] flex flex-col animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="px-4 py-3 border-b border-[#F3F4F6] bg-[#FCFBF8] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <RulerDimensionIcon className="w-4 h-4 text-[#97A87A] shrink-0" />
              <h2 className="font-extrabold text-sm sm:text-base text-[#1A241E] truncate">
                Atur Denah Ruangan
              </h2>
            </div>
            <p className="text-[11px] text-[#6B7280] mt-0.5 font-mono truncate">
              {floorplan.widthCm} × {floorplan.lengthCm} cm •{' '}
              {geometry.areaM2.toFixed(2)} m²
              {floorplan.shape === 'l-shape' ? ' (Bentuk L)' : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pengaturan Denah"
            className="p-2 rounded-xl bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#1A241E] hover:bg-[#F3F4F6] transition-colors cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body (works comfortably on 360px-tall landscape mobile) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-4">
          {/* Live Preview + Net Area Summary */}
          <div className="bg-[#FCFBF8] border border-[#E5E7EB] rounded-2xl p-3 flex items-center gap-3">
            <svg
              viewBox="0 0 72 72"
              className="w-18 h-18 rounded-xl bg-white border border-[#E5E7EB] shrink-0"
              aria-hidden="true"
            >
              {geometry.cutoutRect && (
                <rect
                  x={previewOffsetX + geometry.cutoutRect.x * previewScale}
                  y={previewOffsetY + geometry.cutoutRect.y * previewScale}
                  width={geometry.cutoutRect.width * previewScale}
                  height={geometry.cutoutRect.height * previewScale}
                  fill="#FEF3C7"
                  stroke="#DB9558"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              )}
              <polygon
                points={previewPoints}
                fill="#ECFDF5"
                stroke="#1A241E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>

            <div className="min-w-0 space-y-1">
              <div className="text-[11px] font-semibold text-[#6B7280]">
                Luas Lantai Efektif
              </div>
              <div className="text-xl font-extrabold text-[#1A241E] font-mono leading-none">
                {geometry.areaM2.toFixed(2)} m²
              </div>
              <div className="text-[11px] text-[#4B5563]">
                Batas luar{' '}
                <span className="font-mono font-semibold text-[#1A241E]">
                  {(floorplan.widthCm / 100).toFixed(1)} ×{' '}
                  {(floorplan.lengthCm / 100).toFixed(1)} m
                </span>
              </div>
              {floorplan.shape === 'l-shape' && (
                <div className="text-[10px] text-[#B45309] font-medium">
                  Potongan {floorplan.cutoutWidthCm}×{floorplan.cutoutLengthCm}{' '}
                  cm (-{geometry.cutoutAreaM2.toFixed(2)} m²)
                </div>
              )}
            </div>
          </div>

          {/* Preset Ukuran Cepat */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#1A241E]">
              Preset Ukuran Cepat
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ROOM_PRESETS.map((preset) => {
                const isActive = activePresetKey === preset.key;
                const area = (preset.widthCm * preset.lengthCm) / 10_000;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() =>
                      onApplyPreset(preset.widthCm, preset.lengthCm)
                    }
                    className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#1A241E] text-white border-[#1A241E] shadow-xs'
                        : 'bg-white text-[#1A241E] border-[#E5E7EB] hover:border-[#97A87A] hover:bg-[#FCFBF8]'
                    }`}
                  >
                    <div className="text-xs font-bold flex items-center justify-between gap-1">
                      <span className="truncate">{preset.label}</span>
                      {isActive && (
                        <CheckIcon className="w-3.5 h-3.5 text-[#97A87A] shrink-0" />
                      )}
                    </div>
                    <div
                      className={`text-[10px] font-mono mt-0.5 ${
                        isActive ? 'text-white/75' : 'text-[#6B7280]'
                      }`}
                    >
                      {preset.widthCm}×{preset.lengthCm} cm ({area.toFixed(0)}{' '}
                      m²)
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ukuran Bebas (200-1000 cm, kelipatan 10 cm) */}
          <div className="space-y-3 pt-2 border-t border-[#F3F4F6]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#1A241E]">
                  Ukuran Bebas (Kelipatan 10 cm)
                </div>
                <div className="text-[10px] text-[#6B7280]">
                  Rentang 200 – 1000 cm per sisi
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onUpdateFloorplan({
                    widthCm: floorplan.lengthCm,
                    lengthCm: floorplan.widthCm,
                    cutoutWidthCm: floorplan.cutoutLengthCm,
                    cutoutLengthCm: floorplan.cutoutWidthCm,
                  })
                }
                className="px-2.5 py-1.5 rounded-xl bg-[#F3F4F6] hover:bg-[#E5E7EB] text-[#1A241E] text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                title="Tukar Lebar & Panjang Ruangan"
              >
                <ArrowLeftRightIcon className="w-3 h-3 text-[#97A87A]" />
                <span>Tukar</span>
              </button>
            </div>

            <DimensionStepperField
              id="floorplan-width-input"
              label="Lebar (Sumbu X)"
              value={floorplan.widthCm}
              min={MIN_ROOM_DIM_CM}
              max={MAX_ROOM_DIM_CM}
              onChange={(nextW) => onUpdateFloorplan({ widthCm: nextW })}
            />

            <DimensionStepperField
              id="floorplan-length-input"
              label="Panjang (Sumbu Y)"
              value={floorplan.lengthCm}
              min={MIN_ROOM_DIM_CM}
              max={MAX_ROOM_DIM_CM}
              onChange={(nextL) => onUpdateFloorplan({ lengthCm: nextL })}
            />
          </div>

          {/* Bentuk Denah Ruangan */}
          <div className="space-y-2.5 pt-2 border-t border-[#F3F4F6]">
            <div className="text-xs font-bold text-[#1A241E]">
              Bentuk Denah Ruangan
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  {
                    key: 'rectangle',
                    title: 'Persegi Panjang',
                    desc: '4 dinding standar',
                  },
                  {
                    key: 'l-shape',
                    title: 'Bentuk L',
                    desc: 'Potongan sudut kamar mandi/balkon',
                  },
                ] as Array<{
                  key: MoodboardRoomShape;
                  title: string;
                  desc: string;
                }>
              ).map((option) => {
                const isSelected = floorplan.shape === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => onUpdateFloorplan({ shape: option.key })}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2 ${
                      isSelected
                        ? 'bg-[#ECFDF5] border-[#97A87A] ring-2 ring-[#97A87A]/20 text-[#1A241E]'
                        : 'bg-white border-[#E5E7EB] hover:border-[#97A87A] text-[#4B5563]'
                    }`}
                  >
                    {option.key === 'rectangle' ? (
                      <SquareRoomIcon className="w-4 h-4 mt-0.5 text-[#1A241E] shrink-0" />
                    ) : (
                      <CornerMiniIcon corner={floorplan.cutoutCorner} />
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1A241E]">
                        {option.title}
                      </div>
                      <div className="text-[10px] text-[#6B7280] leading-snug">
                        {option.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pengaturan Potongan L */}
          {floorplan.shape === 'l-shape' && (
            <div className="space-y-3 p-3 rounded-2xl bg-[#FFFBEB]/60 border border-[#FDE68A]">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-[#1A241E]">
                  Posisi Sudut Potongan
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {CUTOUT_CORNER_OPTIONS.map((opt) => {
                    const active = floorplan.cutoutCorner === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() =>
                          onUpdateFloorplan({ cutoutCorner: opt.key })
                        }
                        className={`px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#1A241E] text-white border-[#1A241E] shadow-2xs'
                            : 'bg-white text-[#1A241E] border-[#E5E7EB] hover:border-[#DB9558]'
                        }`}
                      >
                        <CornerMiniIcon corner={opt.key} />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <DimensionStepperField
                id="floorplan-cutout-width-input"
                label="Lebar Potongan (X)"
                value={floorplan.cutoutWidthCm}
                min={MIN_CUTOUT_CM}
                max={maxCutoutW}
                accentColor="terracotta"
                onChange={(nextCW) =>
                  onUpdateFloorplan({ cutoutWidthCm: nextCW })
                }
              />

              <DimensionStepperField
                id="floorplan-cutout-length-input"
                label="Panjang Potongan (Y)"
                value={floorplan.cutoutLengthCm}
                min={MIN_CUTOUT_CM}
                max={maxCutoutL}
                accentColor="terracotta"
                onChange={(nextCL) =>
                  onUpdateFloorplan({ cutoutLengthCm: nextCL })
                }
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#F3F4F6] bg-[#FCFBF8] flex items-center justify-between gap-3 shrink-0">
          <p className="text-[11px] text-[#6B7280] leading-snug">
            Tarik garis dinding di kanvas untuk ubah ukuran langsung.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-bold cursor-pointer shrink-0"
          >
            Selesai
          </button>
        </div>
      </aside>
    </div>
  );
}
