'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  AlertInfoIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CloseIcon,
  ImageIcon,
  MapPinIcon,
  MoveIcon,
  PlusIcon,
  SearchIcon,
  SpinnerIcon,
  TrashDeleteIcon,
  UploadIcon,
} from '@/components/ui/RumaIcons';
import { formatRupiah } from '@/lib/formatters';
import type {
  AdminRoomProductOption,
  AdminRoomSceneDTO,
} from '@/types/admin-rooms';

export type RoomModalState =
  | { mode: 'create' }
  | { mode: 'edit'; scene: AdminRoomSceneDTO };

interface DraftHotspot {
  clientId: string;
  product_id: string;
  variant_id: string | null;
  x_percent: number;
  y_percent: number;
  note: string;
}

interface RoomSceneEditorModalProps {
  modalState: RoomModalState | null;
  catalogProducts: AdminRoomProductOption[];
  defaultSortOrder: number;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

const DEFAULT_STAGE_IMAGE =
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1400&q=80';

function clampCoord(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.round(Math.min(98, Math.max(2, value)) * 100) / 100;
}

function isNextConfiguredImageSrc(src: string): boolean {
  if (src.startsWith('/')) return true;
  try {
    const parsed = new URL(src);
    if (parsed.hostname === 'images.unsplash.com') return true;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      const supabaseHost = new URL(supabaseUrl).hostname;
      if (
        parsed.hostname === supabaseHost &&
        parsed.pathname.startsWith('/storage/v1/object/public/')
      ) {
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

export function RoomSceneEditorModal({
  modalState,
  catalogProducts,
  defaultSortOrder,
  onClose,
  onSuccess,
}: RoomSceneEditorModalProps) {
  const existingScene =
    modalState?.mode === 'edit' ? modalState.scene : null;

  const fallbackProduct = useMemo(
    () =>
      catalogProducts.find((p) => p.is_active && p.variants.length > 0) ??
      catalogProducts[0] ??
      null,
    [catalogProducts]
  );

  const [title, setTitle] = useState<string>(existingScene?.title ?? '');
  const [subtitle, setSubtitle] = useState<string>(
    existingScene?.subtitle ?? ''
  );
  const [dimensionsLabel, setDimensionsLabel] = useState<string>(
    existingScene?.dimensions_label ?? ''
  );
  const [description, setDescription] = useState<string>(
    existingScene?.description ?? ''
  );
  const [imageUrl, setImageUrl] = useState<string>(
    existingScene?.image_url ?? DEFAULT_STAGE_IMAGE
  );
  const [bundleDiscountPercent, setBundleDiscountPercent] = useState<string>(
    String(existingScene?.bundle_discount_percent ?? 10)
  );
  const [sortOrder, setSortOrder] = useState<string>(
    String(existingScene?.sort_order ?? defaultSortOrder)
  );
  const [isActive, setIsActive] = useState<boolean>(
    existingScene?.is_active ?? true
  );

  const [hotspots, setHotspots] = useState<DraftHotspot[]>(() =>
    (existingScene?.hotspots ?? []).map((h, idx) => ({
      clientId: h.id || `hs-init-${idx}`,
      product_id: h.product_id,
      variant_id: h.variant_id,
      x_percent: clampCoord(h.x_percent),
      y_percent: clampCoord(h.y_percent),
      note: h.note ?? '',
    }))
  );
  const [selectedPinId, setSelectedPinId] = useState<string | null>(
    () => existingScene?.hotspots[0]?.id ?? null
  );
  const [draggingPinId, setDraggingPinId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState<string>('');
  const [imageLoadError, setImageLoadError] = useState<string | null>(null);

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const didDragRef = useRef(false);
  const dragStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const pinIdSeqRef = useRef(1);

  const productMap = useMemo(
    () => new Map(catalogProducts.map((p) => [p.id, p])),
    [catalogProducts]
  );

  const filteredProductOptions = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return catalogProducts;
    return catalogProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category_name.toLowerCase().includes(q) ||
        p.variants.some((v) => v.sku.toLowerCase().includes(q))
    );
  }, [catalogProducts, productSearch]);

  useEffect(() => {
    if (!draggingPinId) return;

    const updatePinPosition = (clientX: number, clientY: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const xPercent = clampCoord(((clientX - rect.left) / rect.width) * 100);
      const yPercent = clampCoord(((clientY - rect.top) / rect.height) * 100);

      setHotspots((prev) =>
        prev.map((pin) =>
          pin.clientId === draggingPinId
            ? { ...pin, x_percent: xPercent, y_percent: yPercent }
            : pin
        )
      );
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (dragStartPosRef.current) {
        const dx = e.clientX - dragStartPosRef.current.x;
        const dy = e.clientY - dragStartPosRef.current.y;
        if (Math.hypot(dx, dy) > 2) {
          didDragRef.current = true;
        }
      }
      updatePinPosition(e.clientX, e.clientY);
    };

    const handlePointerUp = () => {
      setDraggingPinId(null);
      dragStartPosRef.current = null;
      setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [draggingPinId]);

  if (!modalState) return null;

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMessage(null);
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(
        file.type.toLowerCase()
      )
    ) {
      setErrorMessage(
        'Foto ruangan wajib berformat JPEG, PNG, atau WebP.'
      );
      return;
    }
    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      setErrorMessage('Ukuran foto ruangan maksimal 5 MB.');
      return;
    }

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'room-scenes');

      const res = await fetch('/api/admin/rooms', {
        method: 'POST',
        body: formData,
      });
      const body = (await res.json().catch(() => ({}))) as {
        data?: { publicUrl: string };
        error?: string;
      };
      if (!res.ok || !body.data?.publicUrl) {
        setErrorMessage(
          body.error ?? 'Gagal mengunggah foto ruangan ke product-media.'
        );
        return;
      }
      setImageLoadError(null);
      setImageUrl(body.data.publicUrl);
    } catch {
      setErrorMessage('Gagal menghubungi server untuk unggah foto ruangan.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-hotspot-pin="true"]')) return;

    if (!fallbackProduct) {
      setErrorMessage(
        'Belum ada produk di katalog untuk dipasang sebagai pin hotspot.'
      );
      return;
    }

    if (hotspots.length >= 20) {
      setErrorMessage('Maksimal 20 pin hotspot per ruangan.');
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const xPercent = clampCoord(((e.clientX - rect.left) / rect.width) * 100);
    const yPercent = clampCoord(((e.clientY - rect.top) / rect.height) * 100);
    const defaultVariant =
      fallbackProduct.variants.find((v) => v.stock > 0) ??
      fallbackProduct.variants[0] ??
      null;

    const nextId = `pin-draft-${Date.now()}-${pinIdSeqRef.current++}`;
    const newPin: DraftHotspot = {
      clientId: nextId,
      product_id: fallbackProduct.id,
      variant_id: defaultVariant?.id ?? null,
      x_percent: xPercent,
      y_percent: yPercent,
      note: '',
    };

    setErrorMessage(null);
    setHotspots((prev) => [...prev, newPin]);
    setSelectedPinId(nextId);
  };

  const handleSelectProduct = (clientId: string, productId: string) => {
    const prod = productMap.get(productId);
    const defaultVariant =
      prod?.variants.find((v) => v.stock > 0) ?? prod?.variants[0] ?? null;

    setHotspots((prev) =>
      prev.map((pin) =>
        pin.clientId === clientId
          ? {
              ...pin,
              product_id: productId,
              variant_id: defaultVariant?.id ?? null,
            }
          : pin
      )
    );
  };

  const handleMovePinOrder = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= hotspots.length) return;
    setHotspots((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIdx];
      next[targetIdx] = temp;
      return next;
    });
  };

  const handleRemovePin = (clientId: string) => {
    setHotspots((prev) => prev.filter((pin) => pin.clientId !== clientId));
    if (selectedPinId === clientId) {
      setSelectedPinId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isUploadingImage) return;

    const parsedDiscount = Number(bundleDiscountPercent);
    const parsedSort = Number(sortOrder);

    if (
      !Number.isInteger(parsedDiscount) ||
      parsedDiscount < 0 ||
      parsedDiscount > 50
    ) {
      setErrorMessage('Diskon paket ruangan wajib bilangan bulat 0–50%.');
      return;
    }

    if (!Number.isInteger(parsedSort) || parsedSort < 0 || parsedSort > 999) {
      setErrorMessage('Urutan tampil wajib bilangan bulat 0–999.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const payload = {
        title: title.trim(),
        subtitle: subtitle.trim(),
        dimensions_label: dimensionsLabel.trim(),
        description: description.trim(),
        image_url: imageUrl.trim(),
        bundle_discount_percent: parsedDiscount,
        sort_order: parsedSort,
        is_active: isActive,
        hotspots: hotspots.map((pin, idx) => ({
          product_id: pin.product_id,
          variant_id: pin.variant_id || null,
          x_percent: clampCoord(pin.x_percent),
          y_percent: clampCoord(pin.y_percent),
          sort_order: idx + 1,
          note: pin.note.trim() || null,
        })),
      };

      const isEdit = modalState.mode === 'edit';
      const endpoint = isEdit
        ? `/api/admin/rooms/${encodeURIComponent(modalState.scene.id)}`
        : '/api/admin/rooms';

      const res = await fetch(endpoint, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMessage(body.error ?? 'Gagal menyimpan data ruangan.');
        return;
      }

      onSuccess(
        isEdit
          ? `Ruangan "${title.trim()}" dan ${hotspots.length} pin hotspot berhasil diperbarui.`
          : `Ruangan "${title.trim()}" berhasil ditambahkan ke Shop by Room.`
      );
      onClose();
    } catch {
      setErrorMessage('Gagal menghubungi server. Coba beberapa saat lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const trimmedImageUrl = imageUrl.trim();
  const hasValidPreviewUrl =
    trimmedImageUrl.startsWith('/images/') ||
    trimmedImageUrl.startsWith('https://');
  const previewSrc = hasValidPreviewUrl ? trimmedImageUrl : DEFAULT_STAGE_IMAGE;
  const canUseOptimizedImage = isNextConfiguredImageSrc(previewSrc);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={
        modalState.mode === 'edit'
          ? `Edit Ruangan: ${modalState.scene.title}`
          : 'Tambah Ruangan Shop by Room'
      }
    >
      <div
        className="bg-white w-full max-w-6xl rounded-3xl overflow-hidden shadow-2xl border border-[#F3F4F6] max-h-[94vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1A241E] text-white px-5 py-4 sm:px-7 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="font-bold text-base sm:text-lg truncate">
              {modalState.mode === 'edit'
                ? `Edit Ruangan & Pin Visual: ${modalState.scene.title}`
                : 'Tambah Ruangan Shop by Room Baru'}
            </h2>
            <p className="text-[11px] text-white/75 truncate">
              Klik pada foto ruangan untuk menambah pin baru atau seret pin
              bernomor untuk menyesuaikan posisi secara presisi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor ruangan"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 text-xs sm:text-sm"
        >
          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2"
            >
              <AlertInfoIcon className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Room Metadata Fields */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-bold text-[#1A241E] text-xs">
                  Judul Tab Ruangan *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Apartemen Studio (Jakarta)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-[#1A241E] text-xs">
                  Subjudul Konsep Ruangan *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={200}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Contoh: Apartemen Studio 21 m² — Urban Work & Rest"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="block font-bold text-[#1A241E] text-xs">
                  Label Dimensi Ruang
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={dimensionsLabel}
                  onChange={(e) => setDimensionsLabel(e.target.value)}
                  placeholder="Contoh: 21 m² atau 3x3.5 m"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-[#1A241E] text-xs">
                  Diskon Paket Bundle (0–50%) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={50}
                  value={bundleDiscountPercent}
                  onChange={(e) => setBundleDiscountPercent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] font-bold text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-bold text-[#1A241E] text-xs">
                  Urutan Tampil *
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    required
                    min={0}
                    max={999}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-24 px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] font-bold text-xs sm:text-sm"
                  />
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A241E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="accent-[#1A241E] w-4 h-4"
                    />
                    <span>Tampilkan Aktif</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-6 space-y-1">
                <label className="block font-bold text-[#1A241E] text-xs">
                  Deskripsi Tata Letak (Opsional)
                </label>
                <textarea
                  rows={2}
                  maxLength={600}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan prinsip penataan dan sirkulasi ruangan ini..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs resize-none"
                />
              </div>

              <div className="lg:col-span-6 space-y-1.5">
                <label className="block font-bold text-[#1A241E] text-xs">
                  Foto Ruangan (Bucket <code>product-media</code> / HTTPS) *
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={imageUrl}
                    onChange={(e) => {
                      setImageLoadError(null);
                      setImageUrl(e.target.value);
                    }}
                    placeholder="https://..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] font-mono text-[11px]"
                  />
                  <button
                    type="button"
                    disabled={isUploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FCF9EA] text-xs font-bold text-[#1A241E] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {isUploadingImage ? (
                      <SpinnerIcon className="w-3.5 h-3.5 animate-spin text-[#DB9558]" />
                    ) : (
                      <UploadIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                    )}
                    <span>
                      {isUploadingImage ? 'Mengunggah...' : 'Unggah Foto'}
                    </span>
                  </button>
                </div>
                <p className="text-[11px] text-[#6B7280]">
                  Format JPEG/PNG/WebP maksimal 5 MB. Foto langsung diperbarui
                  pada kanvas editor pin di bawah.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleUploadImage(e)}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Interactive Click & Drag Hotspot Stage + Pin List */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Interactive Photo Canvas */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1A241E]">
                  <MapPinIcon className="w-4 h-4 text-[#DB9558]" />
                  <span>Kanvas Pin Visual (Klik Foto = Tambah Pin, Seret Pin = Geser)</span>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FCF9EA] border border-[#FDE68A] text-[#92400E]">
                  {hotspots.length}/20 Pin Terpasang
                </span>
              </div>

              <div className="p-3 rounded-3xl bg-[#FCFBF8] border border-[#E5E7EB] shadow-2xs">
                <div
                  ref={stageRef}
                  onClick={handleStageClick}
                  className="relative aspect-16/10 w-full rounded-2xl overflow-hidden bg-[#F3F4F6] select-none cursor-crosshair"
                >
                  {imageLoadError === previewSrc ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#6B7280] gap-2 p-4 text-center">
                      <ImageIcon className="w-8 h-8 text-[#9CA3AF]" />
                      <p className="text-xs font-semibold">
                        Foto pratinjau gagal dimuat. Periksa URL atau unggah
                        foto baru.
                      </p>
                    </div>
                  ) : (
                    <Image
                      src={previewSrc}
                      alt={title || 'Pratinjau foto ruangan'}
                      fill
                      unoptimized={!canUseOptimizedImage}
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      onError={() => setImageLoadError(previewSrc)}
                      className="object-cover pointer-events-none select-none"
                    />
                  )}

                  <div className="absolute inset-0 bg-black/10 pointer-events-none" />

                  {hotspots.map((pin, idx) => {
                    const isSelected = selectedPinId === pin.clientId;
                    const isDragging = draggingPinId === pin.clientId;
                    const linkedProduct = productMap.get(pin.product_id);

                    return (
                      <div
                        key={pin.clientId}
                        data-hotspot-pin="true"
                        className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                          isSelected || isDragging ? 'z-30' : 'z-10'
                        }`}
                        style={{
                          left: `${pin.x_percent}%`,
                          top: `${pin.y_percent}%`,
                        }}
                      >
                        <button
                          type="button"
                          data-hotspot-pin="true"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            setSelectedPinId(pin.clientId);
                            setDraggingPinId(pin.clientId);
                            dragStartPosRef.current = {
                              x: e.clientX,
                              y: e.clientY,
                            };
                            didDragRef.current = false;
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPinId(pin.clientId);
                          }}
                          title={`Pin #${idx + 1}: ${linkedProduct?.name ?? 'Pilih produk'} (${pin.x_percent}%, ${pin.y_percent}%)`}
                          className={`relative w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-extrabold border-2 border-white shadow-lg transition-transform touch-none ${
                            isDragging
                              ? 'bg-[#DB9558] scale-125 cursor-grabbing ring-4 ring-[#DB9558]/40'
                              : isSelected
                                ? 'bg-[#DB9558] scale-115 cursor-grab ring-3 ring-[#DB9558]/30'
                                : 'bg-[#1A241E] hover:scale-110 cursor-grab'
                          }`}
                        >
                          {idx + 1}
                        </button>

                        {(isSelected || isDragging) && (
                          <div className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-2 py-0.5 rounded-lg bg-[#1A241E] text-white text-[10px] font-mono whitespace-nowrap shadow-md">
                            X {pin.x_percent.toFixed(1)}% • Y{' '}
                            {pin.y_percent.toFixed(1)}%
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-2.5 px-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                  <span className="inline-flex items-center gap-1.5">
                    <MoveIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                    <span>
                      Tip: Klik titik kosong untuk menambah pin; seret pin ke
                      posisi furnitur.
                    </span>
                  </span>
                  {fallbackProduct && (
                    <button
                      type="button"
                      onClick={() => {
                        if (hotspots.length >= 20) return;
                        const defaultVar =
                          fallbackProduct.variants.find((v) => v.stock > 0) ??
                          fallbackProduct.variants[0] ??
                          null;
                        const nextId = `pin-draft-${Date.now()}-${pinIdSeqRef.current++}`;
                        setHotspots((prev) => [
                          ...prev,
                          {
                            clientId: nextId,
                            product_id: fallbackProduct.id,
                            variant_id: defaultVar?.id ?? null,
                            x_percent: 50,
                            y_percent: 50,
                            note: '',
                          },
                        ]);
                        setSelectedPinId(nextId);
                      }}
                      className="inline-flex items-center gap-1 font-bold text-[#1A241E] hover:text-[#DB9558] cursor-pointer"
                    >
                      <PlusIcon className="w-3.5 h-3.5" />
                      <span>Tambah Pin di Tengah</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Attached Hotspots & Product/Variant Pickers */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-xs sm:text-sm text-[#1A241E]">
                  Daftar Pin Terpasang ({hotspots.length})
                </h3>
                <div className="relative w-44 sm:w-52">
                  <SearchIcon className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Filter opsi produk..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[11px] text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#1A241E]"
                  />
                </div>
              </div>

              {hotspots.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-[#E5E7EB] bg-[#FCFBF8] text-center space-y-2">
                  <MapPinIcon className="w-7 h-7 text-[#D1D5DB] mx-auto" />
                  <p className="text-xs font-bold text-[#1A241E]">
                    Belum ada pin hotspot
                  </p>
                  <p className="text-[11px] text-[#6B7280]">
                    Klik di mana saja pada foto ruangan di sebelah kiri untuk
                    menandai furnitur.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
                  {hotspots.map((pin, idx) => {
                    const isSelected = selectedPinId === pin.clientId;
                    const currentProduct = productMap.get(pin.product_id);
                    const variants = currentProduct?.variants ?? [];
                    const optionsForPin =
                      currentProduct &&
                      !filteredProductOptions.some(
                        (p) => p.id === currentProduct.id
                      )
                        ? [currentProduct, ...filteredProductOptions]
                        : filteredProductOptions;

                    return (
                      <div
                        key={pin.clientId}
                        onClick={() => setSelectedPinId(pin.clientId)}
                        className={`p-3.5 rounded-2xl border transition-all space-y-2.5 cursor-pointer ${
                          isSelected
                            ? 'border-[#DB9558] bg-[#FCF9EA] shadow-2xs'
                            : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-6 h-6 rounded-full text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                                isSelected ? 'bg-[#DB9558]' : 'bg-[#1A241E]'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span className="text-[11px] font-mono font-semibold text-[#4B5563]">
                              X: {pin.x_percent.toFixed(1)}% • Y:{' '}
                              {pin.y_percent.toFixed(1)}%
                            </span>
                          </div>

                          <div
                            className="flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMovePinOrder(idx, -1)}
                              title="Geser pin ke atas"
                              aria-label={`Geser pin ${idx + 1} ke atas`}
                              className="p-1 rounded-lg border border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#1A241E] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUpIcon className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === hotspots.length - 1}
                              onClick={() => handleMovePinOrder(idx, 1)}
                              title="Geser pin ke bawah"
                              aria-label={`Geser pin ${idx + 1} ke bawah`}
                              className="p-1 rounded-lg border border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#1A241E] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDownIcon className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemovePin(pin.clientId)}
                              title="Hapus pin ini"
                              aria-label={`Hapus pin ${idx + 1}`}
                              className="p-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                            >
                              <TrashDeleteIcon className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <div
                          className="space-y-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div>
                            <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                              Produk Terkait
                            </label>
                            <select
                              aria-label={`Produk untuk pin ${idx + 1}`}
                              value={pin.product_id}
                              onChange={(e) =>
                                handleSelectProduct(pin.clientId, e.target.value)
                              }
                              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-xs font-semibold text-[#1A241E]"
                            >
                              {optionsForPin.map((prod) => (
                                <option key={prod.id} value={prod.id}>
                                  {prod.name} ({prod.category_name}) —{' '}
                                  {formatRupiah(prod.base_price)}
                                  {!prod.is_active ? ' [Nonaktif]' : ''}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-[#6B7280] mb-1">
                              Varian SKU Default
                            </label>
                            <select
                              aria-label={`Varian untuk pin ${idx + 1}`}
                              value={pin.variant_id ?? ''}
                              onChange={(e) =>
                                setHotspots((prev) =>
                                  prev.map((item) =>
                                    item.clientId === pin.clientId
                                      ? {
                                          ...item,
                                          variant_id: e.target.value || null,
                                        }
                                      : item
                                  )
                                )
                              }
                              className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-xs text-[#1A241E]"
                            >
                              {variants.length === 0 ? (
                                <option value="">
                                  Gunakan varian default produk
                                </option>
                              ) : (
                                variants.map((v) => (
                                  <option key={v.id} value={v.id}>
                                    {v.color_name} • {v.material_name} ({v.sku})
                                    {' — '}
                                    {formatRupiah(v.price)} (Stok {v.stock})
                                  </option>
                                ))
                              )}
                            </select>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-[#6B7280] mb-0.5">
                                X (2–98%)
                              </label>
                              <input
                                type="number"
                                step="0.5"
                                min={2}
                                max={98}
                                value={pin.x_percent}
                                onChange={(e) =>
                                  setHotspots((prev) =>
                                    prev.map((item) =>
                                      item.clientId === pin.clientId
                                        ? {
                                            ...item,
                                            x_percent: clampCoord(
                                              Number(e.target.value)
                                            ),
                                          }
                                        : item
                                    )
                                  )
                                }
                                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-[11px] font-mono text-[#1A241E]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-[#6B7280] mb-0.5">
                                Y (2–98%)
                              </label>
                              <input
                                type="number"
                                step="0.5"
                                min={2}
                                max={98}
                                value={pin.y_percent}
                                onChange={(e) =>
                                  setHotspots((prev) =>
                                    prev.map((item) =>
                                      item.clientId === pin.clientId
                                        ? {
                                            ...item,
                                            y_percent: clampCoord(
                                              Number(e.target.value)
                                            ),
                                          }
                                        : item
                                    )
                                  )
                                }
                                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-[11px] font-mono text-[#1A241E]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-[#6B7280] mb-0.5">
                                Label Pin
                              </label>
                              <input
                                type="text"
                                maxLength={160}
                                value={pin.note}
                                onChange={(e) =>
                                  setHotspots((prev) =>
                                    prev.map((item) =>
                                      item.clientId === pin.clientId
                                        ? { ...item, note: e.target.value }
                                        : item
                                    )
                                  )
                                }
                                placeholder="Opsional"
                                className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-[11px] text-[#1A241E]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-[#F3F4F6] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#4B5563] font-semibold text-xs cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploadingImage}
              className="px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting && <SpinnerIcon className="w-4 h-4 animate-spin" />}
              <span>
                {isSubmitting
                  ? 'Menyimpan...'
                  : modalState.mode === 'edit'
                    ? 'Simpan Perubahan Ruangan'
                    : 'Buat Ruangan Shop by Room'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
