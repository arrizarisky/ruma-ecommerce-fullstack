'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Loader2,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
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
      setErrorMessage('Gagal menghubungi server. Coba beberapa saat lagi.');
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
        className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1E3A2B] text-white p-5 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FAB836] text-[#1E3A2B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base sm:text-lg leading-tight truncate">
                Ulasan Pembeli Terverifikasi
              </h3>
              <p className="text-xs text-emerald-100 truncate">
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
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="p-5 sm:p-7 overflow-y-auto space-y-5 text-xs sm:text-sm"
        >
          {/* Product Snapshot */}
          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#F7F8FA] border border-gray-100">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-gray-200 shrink-0 relative">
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
              <p className="font-bold text-gray-900 truncate">
                {item.product_name_snapshot}
              </p>
              <p className="text-xs text-gray-500 truncate">
                Varian: {item.variant_label_snapshot} • Qty: {item.quantity}
              </p>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Star Rating */}
          <div className="space-y-2">
            <label className="block font-bold text-gray-900">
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
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          active
                            ? 'fill-[#FAB836] text-[#FAB836]'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="px-3 py-1 rounded-full bg-[#FFFBF0] border border-[#FAB836]/40 text-xs font-bold text-[#92400E]">
                {displayRating}/5 — {RATING_LABELS[displayRating]}
              </span>
            </div>
          </div>

          {/* Room Size Tag */}
          <div className="space-y-2">
            <label
              htmlFor="review-room-size-input"
              className="block font-bold text-gray-900"
            >
              Label Ukuran Ruang{' '}
              <span className="text-gray-400 font-normal">(Opsional)</span>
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
                        ? 'bg-[#1E3A2B] text-white border-[#1E3A2B]'
                        : 'bg-[#F7F8FA] text-gray-700 border-gray-200 hover:border-gray-300'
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
              className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#1E3A2B]"
            />
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="review-comment-input"
                className="block font-bold text-gray-900"
              >
                Ceritakan Pengalaman Anda <span className="text-rose-500">*</span>
              </label>
              <span
                className={`text-[11px] font-medium ${
                  trimmedComment.length < 10
                    ? 'text-amber-600'
                    : 'text-gray-400'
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
              className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white text-xs sm:text-sm text-gray-900 focus:outline-none focus:border-[#1E3A2B] resize-none leading-relaxed"
            />
          </div>

          {/* Optional Photos */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-900">
                Foto di Ruangan Anda{' '}
                <span className="text-gray-400 font-normal">
                  (Opsional, maks. 3 foto)
                </span>
              </span>
              <span className="text-[11px] text-gray-400">
                JPEG/PNG/WebP ≤ 5 MB
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative w-20 h-20 rounded-2xl overflow-hidden border border-gray-200 bg-gray-50 group"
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
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {photos.length < MAX_PHOTO_COUNT && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-20 h-20 rounded-2xl border-2 border-dashed border-gray-300 hover:border-[#1E3A2B] bg-[#F7F8FA] hover:bg-white text-gray-500 hover:text-[#1E3A2B] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Camera className="w-5 h-5" />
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
          <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              id="submit-verified-review-btn"
              disabled={!isCommentValid || isSubmitting}
              className="px-6 py-2.5 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isSubmitting ? 'Mengirim...' : 'Kirim Ulasan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
