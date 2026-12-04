'use client';

import { useMemo, useState } from 'react';
import {
  ChevronDown,
  MessageSquare,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate } from '@/lib/formatters';
import type { VerifiedProductReview } from '@/types/catalog';

interface VerifiedReviewsProps {
  reviews: VerifiedProductReview[];
}

export function VerifiedReviews({ reviews }: VerifiedReviewsProps) {
  const [sortBy, setSortBy] = useState<'newest' | 'highest' | 'lowest'>(
    'newest'
  );
  const [activeMediaPreview, setActiveMediaPreview] = useState<string | null>(
    null
  );

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }, [reviews]);

  const starDistribution = useMemo(() => {
    const counts = new Map<number, number>([
      [5, 0],
      [4, 0],
      [3, 0],
      [2, 0],
      [1, 0],
    ]);
    for (const r of reviews) {
      counts.set(r.rating, (counts.get(r.rating) ?? 0) + 1);
    }
    return [5, 4, 3, 2, 1].map((star) => {
      const count = counts.get(star) ?? 0;
      const percent =
        reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
      return { star, count, percent };
    });
  }, [reviews]);

  const sortedReviews = useMemo(() => {
    const list = [...reviews];
    if (sortBy === 'highest') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'lowest') {
      list.sort((a, b) => a.rating - b.rating);
    } else {
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return list;
  }, [reviews, sortBy]);

  if (reviews.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-[#F8F9FA] rounded-3xl border border-gray-200/80 p-8 sm:p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 flex items-center justify-center mx-auto text-[#1E3A2B] shadow-2xs">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">
            Belum Ada Ulasan Terverifikasi
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
            Ulasan bertag ukuran ruangan hanya dapat dikirim oleh pembeli yang
            pesanannya telah berstatus <strong>Delivered / Completed</strong>{' '}
            (formulir ulasan purna jual aktif di Fase 4).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl border border-gray-200/80 p-6 sm:p-10 shadow-xs space-y-8">
        {/* Top Rating Summary */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center py-2">
          <div className="md:col-span-4 flex flex-col items-start justify-center pl-1 sm:pl-2">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
                {(averageRating ?? 0).toFixed(1)}
              </span>
              <span className="text-sm font-semibold text-gray-600">
                out of 5
              </span>
            </div>
            <div className="flex items-center gap-1 mt-2.5 text-[#F6A925]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    averageRating !== null && i < Math.round(averageRating)
                      ? 'fill-[#F6A925] text-[#F6A925]'
                      : 'text-gray-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs sm:text-sm text-gray-500 mt-2 font-medium">
              ({reviews.length} Ulasan Pembeli Terverifikasi)
            </span>
          </div>

          <div className="hidden md:block w-px bg-gray-200/70 self-stretch my-2" />

          <div className="md:col-span-7 space-y-2.5 w-full">
            {starDistribution.map((row) => (
              <div
                key={row.star}
                className="flex items-center gap-3 text-xs sm:text-sm"
              >
                <span className="w-12 text-gray-700 font-medium shrink-0">
                  {row.star} Star
                </span>
                <div className="flex-1 bg-gray-100 h-2 sm:h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-[#F6A925] h-full rounded-full transition-all duration-500"
                    style={{ width: `${row.percent}%` }}
                  />
                </div>
                <span className="w-8 text-right text-xs text-gray-500 font-mono">
                  {row.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200/80" />

        {/* Review List Header & Sort */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                Ulasan Pembeli Terverifikasi
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 font-medium mt-0.5">
                Menampilkan 1–{sortedReviews.length} dari {sortedReviews.length}{' '}
                ulasan
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
              <span className="text-gray-500 font-medium">Urutkan:</span>
              <div className="relative">
                <select
                  aria-label="Urutkan ulasan"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as 'newest' | 'highest' | 'lowest'
                    )
                  }
                  className="appearance-none border border-gray-200 rounded-full pl-3.5 pr-8 py-1.5 text-xs font-semibold text-gray-800 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#1E3A2B]/20 cursor-pointer"
                >
                  <option value="newest">Terbaru</option>
                  <option value="highest">Rating Tertinggi</option>
                  <option value="lowest">Rating Terendah</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {sortedReviews.map((rev) => (
              <div
                key={rev.id}
                className="pt-4 pb-8 border-b border-gray-100 space-y-3 last:border-b-0"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#1E3A2B] text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {rev.authorInitials}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm sm:text-base text-gray-900 leading-snug">
                        {rev.authorDisplayName}
                      </h4>
                      <p className="text-xs text-[#1E3A2B] font-medium mt-0.5 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Pembeli Terverifikasi</span>
                      </p>
                    </div>
                  </div>

                  <span className="text-xs text-gray-400 font-medium shrink-0 pt-1">
                    {formatDate(rev.createdAt)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <div className="flex items-center text-[#F6A925]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating
                            ? 'fill-[#F6A925] text-[#F6A925]'
                            : 'text-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-gray-800 ml-1">
                    {rev.rating.toFixed(1)}
                  </span>
                  {rev.roomSizeTag && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#C27A62]/10 text-[#C27A62]">
                      Ruang: {rev.roomSizeTag}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-3xl">
                  {rev.comment}
                </p>

                {rev.mediaUrls.length > 0 && (
                  <div className="flex items-center gap-3 pt-2 overflow-x-auto pb-1">
                    {rev.mediaUrls.map((url, idx) => (
                      <button
                        key={`${rev.id}-media-${idx}`}
                        type="button"
                        onClick={() => setActiveMediaPreview(url)}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#F6F7F9] relative overflow-hidden border border-gray-100 shrink-0 group cursor-pointer"
                      >
                        <ImageWithSkeleton
                          src={url}
                          alt={`Foto ulasan ${rev.authorDisplayName}`}
                          objectFit="cover"
                          sizes="112px"
                          className="group-hover:scale-105 transition-transform duration-300"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Lightbox */}
        {activeMediaPreview && (
          <div
            onClick={() => setActiveMediaPreview(null)}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full h-[75vh] bg-black rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center p-4"
            >
              <button
                type="button"
                onClick={() => setActiveMediaPreview(null)}
                aria-label="Tutup pratinjau foto ulasan"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/90 transition-colors z-10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative w-full h-full">
                <ImageWithSkeleton
                  src={activeMediaPreview}
                  alt="Lampiran foto ulasan pembeli"
                  objectFit="contain"
                  sizes="90vw"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
