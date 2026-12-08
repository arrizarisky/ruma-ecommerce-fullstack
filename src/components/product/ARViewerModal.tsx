'use client';

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import Image from 'next/image';
import {
  CameraARIcon,
  CheckIcon,
  MoveIcon,
  PackageBoxIcon,
  RotateCwIcon,
  RulerDimensionIcon,
  ShieldWarrantyIcon,
  CartBagIcon,
  CloseIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from '@/components/ui/RumaIcons';
import { useCart } from '@/components/checkout/CartContext';
import { formatDimensions, formatRupiah } from '@/lib/formatters';
import type { CatalogProduct, CatalogVariant } from '@/types/catalog';

export interface ARViewerModalProps {
  product: CatalogProduct | null;
  initialVariant?: CatalogVariant;
  isOpen: boolean;
  onClose: () => void;
}

export function ARViewerModal({
  product,
  initialVariant,
  isOpen,
  onClose,
}: ARViewerModalProps) {
  const { buyNow, mutatingVariantIds } = useCart();
  const defaultVariant = initialVariant ?? product?.defaultVariant ?? null;
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    defaultVariant?.id ?? ''
  );
  const [hasCamera, setHasCamera] = useState<boolean | null>(null);
  const [rotation, setRotation] = useState<number>(0);
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [snapshotTaken, setSnapshotTaken] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const openSyncKey = `${isOpen}:${product?.id ?? ''}:${initialVariant?.id ?? ''}`;
  const [prevOpenSyncKey, setPrevOpenSyncKey] = useState(openSyncKey);
  if (prevOpenSyncKey !== openSyncKey) {
    setPrevOpenSyncKey(openSyncKey);
    if (isOpen && product) {
      setSelectedVariantId(
        initialVariant?.id ?? product.defaultVariant.id
      );
      setRotation(0);
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  }

  // Acquire camera stream when modal opens; clean up tracks on close/unmount
  useEffect(() => {
    if (!isOpen || !product) {
      return;
    }

    let cancelled = false;

    async function startCamera() {
      try {
        if (
          typeof navigator === 'undefined' ||
          !navigator.mediaDevices ||
          !navigator.mediaDevices.getUserMedia
        ) {
          if (!cancelled) setHasCamera(false);
          return;
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        setHasCamera(true);
      } catch {
        if (!cancelled) setHasCamera(false);
      }
    }

    void startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      setHasCamera(null);
    };
  }, [isOpen, product]);

  // Attach MediaStream only after the <video> element mounts (`hasCamera === true`)
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!hasCamera || !videoEl || !streamRef.current) {
      return;
    }

    videoEl.srcObject = streamRef.current;
    void videoEl.play().catch(() => {
      // Autoplay might still be paused by browser power policy; ignore silently
    });

    return () => {
      videoEl.srcObject = null;
    };
  }, [hasCamera]);

  if (!isOpen || !product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.defaultVariant;

  const handleCaptureSnapshot = () => {
    setIsCapturing(true);
    setTimeout(() => {
      setIsCapturing(false);
      setSnapshotTaken(true);
      setTimeout(() => setSnapshotTaken(false), 3000);
    }, 500);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPosition({
      x: Math.max(-240, Math.min(240, dragRef.current.origX + dx)),
      y: Math.max(-200, Math.min(200, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black flex flex-col animate-in fade-in duration-200 select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau AR ${product.name}`}
    >
      {/* Top Floating Header */}
      <div className="absolute top-0 left-0 right-0 z-30 p-4 flex items-center justify-between bg-linear-to-b from-black/80 via-black/40 to-transparent text-white">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[#97A87A] flex items-center justify-center shrink-0">
            <CameraARIcon className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#DB9558]">
                AR Ruang Nyata 1:1
              </span>
              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">
                {hasCamera ? 'Kamera Hidup' : 'Simulasi Ruang'}
              </span>
              {product.arModelUrl && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] bg-[#97A87A]/30 text-white px-2 py-0.5 rounded-full">
                  <PackageBoxIcon className="w-3 h-3" />
                  Model 3D
                </span>
              )}
            </div>
            <h2 className="text-sm font-bold text-white truncate max-w-xs sm:max-w-md">
              {product.name}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Pratinjau AR"
          className="w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Main AR Stage */}
      <div className="relative flex-1 w-full h-full flex items-center justify-center overflow-hidden">
        {hasCamera ? (
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        ) : (
          <div
            className="absolute inset-0 w-full h-full bg-[#1A241E] flex flex-col justify-end"
            style={{
              backgroundImage: `
                linear-gradient(to bottom, rgba(20,28,23,0.85), rgba(26,36,30,0.95)),
                repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 40px),
                repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 40px)
              `,
            }}
          >
            <div
              className="w-full h-1/2 opacity-30 pointer-events-none"
              style={{
                perspective: '600px',
                background:
                  'radial-gradient(ellipse at center, rgba(151, 168, 122, 0.4) 0%, transparent 70%)',
              }}
            />
          </div>
        )}

        {/* Draggable AR Bounding Box */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-20 flex flex-col items-center justify-center transition-transform duration-75 touch-none cursor-grab active:cursor-grabbing"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          }}
        >
          <div className="relative group">
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#1A241E]/85 backdrop-blur-md border border-white/20 text-white text-[11px] font-mono flex items-center gap-2 shadow-xl whitespace-nowrap">
              <RulerDimensionIcon className="w-3.5 h-3.5 text-[#DB9558]" />
              <span>
                {formatDimensions({
                  length: activeVariant.lengthCm,
                  width: activeVariant.widthCm,
                  height: activeVariant.heightCm,
                })}
              </span>
            </div>

            <div
              className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-64 h-24 bg-black/50 rounded-full blur-md pointer-events-none"
              style={{ transform: `rotate(${rotation}deg)` }}
            />

            <div
              className="w-72 sm:w-84 aspect-4/3 rounded-2xl overflow-hidden bg-white/10 backdrop-blur-xs p-2 border border-white/30 shadow-2xl relative"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              <div className="relative w-full h-full rounded-xl overflow-hidden bg-white/5">
                <Image
                  src={activeVariant.imageUrl}
                  alt={`${product.name} - ${activeVariant.colorName}`}
                  fill
                  sizes="340px"
                  className="object-cover pointer-events-none"
                />
              </div>

              <div className="absolute bottom-4 left-4 bg-[#97A87A] text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-md flex items-center gap-1">
                <MoveIcon className="w-3 h-3" />
                <span>Skala 1:1</span>
              </div>
            </div>

            <div className="absolute -bottom-3 -left-3 w-6 h-6 border-b-2 border-l-2 border-[#DB9558]" />
            <div className="absolute -bottom-3 -right-3 w-6 h-6 border-b-2 border-r-2 border-[#DB9558]" />
            <div className="absolute -top-3 -left-3 w-6 h-6 border-t-2 border-l-2 border-[#DB9558]" />
            <div className="absolute -top-3 -right-3 w-6 h-6 border-t-2 border-r-2 border-[#DB9558]" />
          </div>
        </div>

        {/* Room Fit Verdict Badge */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 max-w-sm w-11/12 bg-white/90 backdrop-blur-md rounded-xl p-2.5 text-center shadow-lg border border-white/30 pointer-events-none">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#1A241E]">
            <ShieldWarrantyIcon className="w-4 h-4 text-[#97A87A]" />
            <span>
              Dimensi Aktif: {activeVariant.lengthCm} × {activeVariant.widthCm}{' '}
              × {activeVariant.heightCm} cm
            </span>
          </div>
          <p className="text-[11px] text-[#6B7280] mt-0.5">
            Geser, putar, atau ubah skala furnitur untuk memeriksa kecocokan
            ruang Anda.
          </p>
        </div>

        {isCapturing && (
          <div className="absolute inset-0 bg-white/80 z-40 pointer-events-none" />
        )}

        {snapshotTaken && (
          <div className="absolute bottom-32 left-1/2 -translate-x-1/2 z-40 bg-[#97A87A] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-2xl flex items-center gap-2">
            <CheckIcon className="w-4 h-4" />
            <span>Pratinjau snapshot AR berhasil ditangkap!</span>
          </div>
        )}
      </div>

      {/* Bottom Floating Control Bar */}
      <div className="relative z-30 p-4 bg-linear-to-t from-black via-black/85 to-transparent space-y-3">
        {/* Variant Switcher inside AR */}
        {product.variants.length > 1 && (
          <div className="max-w-md mx-auto flex items-center justify-center gap-2 flex-wrap">
            {product.variants.map((v) => {
              const isSelected = v.id === activeVariant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white text-[#1A241E] shadow-sm'
                      : 'bg-white/15 text-white/85 hover:bg-white/25'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/20"
                    style={{ backgroundColor: v.colorHex }}
                  />
                  <span>{v.colorName}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* AR Adjustment Tools */}
        <div className="max-w-md mx-auto flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRotation((r) => r - 45)}
            className="p-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors cursor-pointer"
            title="Putar ke Kiri"
            aria-label="Putar ke Kiri"
          >
            <RotateCwIcon className="w-4 h-4 -scale-x-100" />
          </button>

          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.7, Number((s - 0.1).toFixed(2))))}
            className="p-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors cursor-pointer"
            title="Kecilkan Skala"
            aria-label="Kecilkan Skala"
          >
            <ZoomOutIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleCaptureSnapshot}
            className="w-14 h-14 rounded-full border-4 border-white bg-white/20 hover:bg-white/40 flex items-center justify-center text-white transition-transform active:scale-90 shadow-2xl cursor-pointer"
            title="Ambil Foto Snapshot"
            aria-label="Ambil Foto Snapshot"
          >
            <div className="w-10 h-10 rounded-full bg-white text-[#1A241E] flex items-center justify-center">
              <CameraARIcon className="w-5 h-5 text-[#1A241E]" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => setScale((s) => Math.min(1.4, Number((s + 0.1).toFixed(2))))}
            className="p-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors cursor-pointer"
            title="Besarkan Skala"
            aria-label="Besarkan Skala"
          >
            <ZoomInIcon className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setRotation((r) => r + 45)}
            className="p-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-colors cursor-pointer"
            title="Putar ke Kanan"
            aria-label="Putar ke Kanan"
          >
            <RotateCwIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Direct Action Bar */}
        <div className="max-w-md mx-auto flex items-center justify-between gap-3 bg-white/10 backdrop-blur-md p-2.5 rounded-xl border border-white/20 text-white">
          <div className="truncate">
            <div className="text-[11px] text-white/70">
              {activeVariant.colorName} • SKU {activeVariant.sku}
            </div>
            <div className="text-sm font-bold">
              {formatRupiah(activeVariant.price)}
            </div>
          </div>

          <button
            type="button"
            disabled={
              activeVariant.stock <= 0 ||
              mutatingVariantIds.includes(activeVariant.id)
            }
            onClick={async () => {
              const res = await buyNow({
                variantId: activeVariant.id,
                quantity: 1,
                includeAssembly: false,
                productName: product.name,
              });
              if (res.ok || res.redirectedToLogin) {
                onClose();
              }
            }}
            className="px-5 py-2.5 rounded-xl bg-[#DB9558] hover:bg-[#DB9558]/90 text-white font-bold text-xs shadow-lg transition-all flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <CartBagIcon className="w-4 h-4" />
            <span>
              {activeVariant.stock <= 0 ? 'Stok Habis' : 'Beli Sekarang'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
