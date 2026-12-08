'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertInfoIcon,
  CameraARIcon,
  CloseIcon,
  ShieldWarrantyIcon,
  SpinnerIcon,
  StarRatingIcon,
  TrashDeleteIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { ROOM_SIZE_PRESETS } from '@/lib/validators/review';
import type { AuthenticatedOrderItemDetailDTO } from '@/types/tracking';

interface WriteReviewModalProps {
  item: AuthenticatedOrderItemDetailDTO | null;
  onClose: () => void;
  onSubmitted: (orderItemId: string) => void;
}

interface PhotoPreviewEntry {
  id: string;
  file: File;
  previewUrl: string;
}

const ALLOWED_CLIENT_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const MAX_CLIENT_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PHOTO_COUNT = 3;

const RATING_LABELS: Record<number, string> = {
  1: 'Sangat Kurang',
  2: 'Kurang Memuaskan',
  3: 'Cukup Baik',
  4: 'Puas & Nyaman',
  5: 'Sangat Memuaskan',
};

export function WriteReviewModal({
  item,
  onClose,
  onSubmitted,
}: WriteReviewModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [roomSizeTag, setRoomSizeTag] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [photos, setPhotos] = useState<PhotoPreviewEntry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef<PhotoPreviewEntry[]>([]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      for (const entry of photosRef.current) {
        URL.revokeObjectURL(entry.previewUrl);
      }
    };
  }, []);

  if (!item) return null;

  const displayRating = hoverRating ?? rating;
  const trimmedComment = comment.trim();
  const isCommentValid =
    trimmedComment.length >= 10 && trimmedComment.length <= 1000;

  const handleSelectPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (fileList.length === 0) return;

    setErrorMessage(null);
    const remainingSlots = MAX_PHOTO_COUNT - photos.length;
    if (remainingSlots <= 0) {
      setErrorMessage(`Maksimal ${MAX_PHOTO_COUNT} foto per ulasan.`);
      return;
    }

    const nextEntries: PhotoPreviewEntry[] = [];
    for (const file of fileList.slice(0, remainingSlots)) {
      if (!ALLOWED_CLIENT_IMAGE_TYPES.has(file.type.toLowerCase())) {
        setErrorMessage('Hanya foto JPEG, PNG, atau WebP yang diizinkan.');
        continue;
      }
      if (file.size <= 0 || file.size > MAX_CLIENT_IMAGE_BYTES) {
        setErrorMessage('Ukuran setiap foto maksimal 5 MB.');
        continue;
      }
      nextEntries.push({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (fileList.length > remainingSlots) {
      setErrorMessage(`Maksimal ${MAX_PHOTO_COUNT} foto per ulasan.`);
    }

    if (nextEntries.length > 0) {
      setPhotos((prev) => [...prev, ...nextEntries]);
    }
  };

  const handleRemovePhoto = (photoId: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === photoId);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((p) => p.id !== photoId);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCommentValid || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const formData = new FormData();
      formData.append('order_item_id', item.id);
      formData.append('rating', String(rating));
      formData.append('comment', trimmedComment);
      if (roomSizeTag.trim().length > 0) {
        formData.append('room_size_tag', roomSizeTag.trim());
      }
      for (const entry of photos) {
        formData.append('photos', entry.file);
      }

      const response = await fetch('/api/reviews', {
        method: 'POST',
        body: formData,
      });

      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setErrorMessage(body.error ?? 'Gagal mengirim ulasan terverifikasi.');
        return;
      }

      onSubmitted(item.id);
      onClose();
    } catch {
      setErrorMessage('Koneksi terganggu. Mohon coba beberapa saat lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Tulis ulasan untuk ${item.product_name_snapshot}`}
    >
      <div
        className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-[#F3F4F6] max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1A241E] text-white p-5 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#DB9558] text-[#1A241E] flex items-center justify-center shrink-0">
              <ShieldWarrantyIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-lg leading-tight truncate">
                Ulasan Pembeli Terverifikasi
              </h3>
              <p className="text-xs text-[#9CA3AF] truncate">
                {item.product_name_snapshot}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal ulasan"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="p-5 sm:p-7 overflow-y-auto space-y-5 text-xs sm:text-sm"
        >
          {/* Product Snapshot */}
          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6]">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-[#E5E7EB] shrink-0 relative">
              {item.image_url && (
                <ImageWithSkeleton
                  src={item.image_url}
                  alt={item.product_name_snapshot}
                  objectFit="cover"
                  sizes="48px"
                />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-[#1A241E] truncate">
                {item.product_name_snapshot}
              </p>
              <p className="text-xs text-[#6B7280] truncate">
                Varian: {item.variant_label_snapshot} • Qty: {item.quantity}
              </p>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2"
            >
              <AlertInfoIcon className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Star Rating */}
          <div className="space-y-2">
            <label className="block font-bold text-[#1A241E]">
              Penilaian Produk <span className="text-rose-500">*</span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <div
                className="flex items-center gap-1"
                onMouseLeave={() => setHoverRating(null)}
              >
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const active = starValue <= displayRating;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onMouseEnter={() => setHoverRating(starValue)}
                      onClick={() => setRating(starValue)}
                      aria-label={`Beri ${starValue} bintang`}
                      className="p-1 rounded-lg hover:scale-110 transition-transform cursor-pointer"
                    >
                      <StarRatingIcon
                        filled={active}
                        className={`w-7 h-7 transition-colors ${
                          active ? 'text-[#F59E0B]' : 'text-[#D1D5DB]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="px-3 py-1 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-xs font-bold text-[#92400E]">
                {displayRating}/5 — {RATING_LABELS[displayRating]}
              </span>
            </div>
          </div>

          {/* Room Size Tag */}
          <div className="space-y-2">
            <label
              htmlFor="review-room-size-input"
              className="block font-bold text-[#1A241E]"
            >
              Label Ukuran Ruang{' '}
              <span className="text-[#9CA3AF] font-normal">(Opsional)</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ROOM_SIZE_PRESETS.map((preset) => {
                const isSelected = roomSizeTag === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      setRoomSizeTag(isSelected ? '' : preset)
                    }
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1A241E] text-white border-[#1A241E]'
                        : 'bg-[#FCFBF8] text-[#4B5563] border-[#E5E7EB] hover:border-[#D1D5DB]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              id="review-room-size-input"
              type="text"
              maxLength={60}
              value={roomSizeTag}
              onChange={(e) => setRoomSizeTag(e.target.value)}
              placeholder="Contoh: Kamar Kos 3x3m, Studio 21m²..."
              className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs sm:text-sm text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E]"
            />
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="review-comment-input"
                className="block font-bold text-[#1A241E]"
              >
                Ceritakan Pengalaman Anda <span className="text-rose-500">*</span>
              </label>
              <span
                className={`text-[11px] font-medium ${
                  trimmedComment.length < 10
                    ? 'text-[#DB9558]'
                    : 'text-[#9CA3AF]'
                }`}
              >
                {trimmedComment.length}/1000 (min. 10)
              </span>
            </div>
            <textarea
              id="review-comment-input"
              required
              rows={4}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Bagaimana kesesuaian dimensi, kekokohan rangka, proses perakitan, atau kenyamanan di ruangan Anda?"
              className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs sm:text-sm text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] resize-none leading-relaxed"
            />
          </div>

          {/* Optional Photos */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#1A241E]">
                Foto di Ruangan Anda{' '}
                <span className="text-[#9CA3AF] font-normal">
                  (Opsional, maks. 3 foto)
                </span>
              </span>
              <span className="text-[11px] text-[#9CA3AF]">
                JPEG/PNG/WebP ≤ 5 MB
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative w-20 h-20 rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#F3F4F6] group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.previewUrl}
                    alt="Pratinjau foto ulasan"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(photo.id)}
                    aria-label="Hapus foto ulasan"
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-rose-600 transition-colors cursor-pointer"
                  >
                    <TrashDeleteIcon className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {photos.length < MAX_PHOTO_COUNT && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-20 h-20 rounded-2xl border-2 border-dashed border-[#D1D5DB] hover:border-[#DB9558] bg-[#FCFBF8] hover:bg-white text-[#6B7280] hover:text-[#1A241E] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <CameraARIcon className="w-5 h-5" />
                  <span className="text-[10px] font-semibold">Tambah</span>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleSelectPhotos}
              className="hidden"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 border-t border-[#F3F4F6] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#4B5563] font-semibold text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              id="submit-verified-review-btn"
              disabled={!isCommentValid || isSubmitting}
              className="px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting && <SpinnerIcon className="w-4 h-4 animate-spin" />}
              <span>{isSubmitting ? 'Mengirim...' : 'Kirim Ulasan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
