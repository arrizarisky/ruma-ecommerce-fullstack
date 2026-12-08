'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertInfoIcon,
  ClockTimerIcon,
  LockPrivacyIcon,
  PlayIcon,
  PlusIcon,
  RefreshIcon,
  ShieldWarrantyIcon,
  SpinnerIcon,
  TrashDeleteIcon,
  UploadIcon,
  VideoIcon,
} from '@/components/ui/RumaIcons';
import {
  CLAIM_TYPE_OPTIONS,
  getClaimStatusMeta,
  getClaimTypeLabel,
} from '@/lib/constants/claims';
import { formatDate, formatRupiah } from '@/lib/formatters';
import type {
  AccountOrderSummary,
  AccountWarrantyClaimSummary,
} from '@/types/account';
import type { ClaimType } from '@/types/database';

interface ClaimsTabProps {
  initialClaims: AccountWarrantyClaimSummary[];
  eligibleOrders: AccountOrderSummary[];
  preselectedOrderCode?: string | null;
  onFeedback?: (message: string, variant?: 'success' | 'error') => void;
}

interface SignedVideoState {
  signedUrl: string;
  expiresIn: number;
  loadedAt: number;
}

const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/webm']);
const MAX_VIDEO_BYTES = 30 * 1024 * 1024;

export function ClaimsTab({
  initialClaims,
  eligibleOrders,
  preselectedOrderCode = null,
  onFeedback,
}: ClaimsTabProps) {
  const router = useRouter();
  const [claims, setClaims] =
    useState<AccountWarrantyClaimSummary[]>(initialClaims);

  const defaultSelectedOrderId =
    (preselectedOrderCode
      ? eligibleOrders.find((o) => o.orderCode === preselectedOrderCode)?.id
      : undefined) ??
    eligibleOrders[0]?.id ??
    '';

  const [isFormOpen, setIsFormOpen] = useState<boolean>(
    Boolean(preselectedOrderCode && defaultSelectedOrderId)
  );
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    defaultSelectedOrderId
  );
  const [claimType, setClaimType] = useState<ClaimType>('sparepart_replacement');
  const [reason, setReason] = useState<string>('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [loadingVideoClaimIds, setLoadingVideoClaimIds] = useState<
    Record<string, boolean>
  >({});
  const [videoUrlsByClaimId, setVideoUrlsByClaimId] = useState<
    Record<string, SignedVideoState>
  >({});
  const [videoErrorByClaimId, setVideoErrorByClaimId] = useState<
    Record<string, string>
  >({});

  const videoInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    previewUrlRef.current = videoPreviewUrl;
  }, [videoPreviewUrl]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const clearSelectedVideo = () => {
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoFile(null);
    setVideoPreviewUrl(null);
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    e.target.value = '';
    setFormError(null);

    if (!file) return;

    const baseMime = file.type.split(';')[0]?.trim().toLowerCase() ?? '';
    if (!ALLOWED_VIDEO_MIMES.has(baseMime)) {
      setFormError('Video bukti wajib berformat MP4 atau WebM.');
      return;
    }

    if (file.size <= 0 || file.size > MAX_VIDEO_BYTES) {
      setFormError('Ukuran video bukti maksimal 30 MB.');
      return;
    }

    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }

    setVideoFile(file);
    setVideoPreviewUrl(URL.createObjectURL(file));
  };

  const trimmedReason = reason.trim();
  const canSubmit =
    Boolean(selectedOrderId) &&
    trimmedReason.length >= 15 &&
    trimmedReason.length <= 1500 &&
    Boolean(videoFile) &&
    !isSubmitting;

  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !videoFile) return;

    setIsSubmitting(true);
    setFormError(null);

    try {
      const formData = new FormData();
      formData.append('order_id', selectedOrderId);
      formData.append('claim_type', claimType);
      formData.append('reason', trimmedReason);
      formData.append('video', videoFile);

      const response = await fetch('/api/claims', {
        method: 'POST',
        body: formData,
      });

      const body = (await response.json().catch(() => ({}))) as {
        data?: AccountWarrantyClaimSummary;
        error?: string;
      };

      if (!response.ok || !body.data) {
        setFormError(body.error ?? 'Gagal mengajukan klaim garansi.');
        return;
      }

      setClaims((prev) => [body.data!, ...prev]);
      setReason('');
      clearSelectedVideo();
      setIsFormOpen(false);
      onFeedback?.(
        `Klaim garansi untuk pesanan #${body.data.orderCode} berhasil diajukan.`,
        'success'
      );
      router.refresh();
    } catch {
      setFormError('Koneksi terganggu. Mohon coba beberapa saat lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoadEvidenceVideo = async (claimId: string) => {
    setLoadingVideoClaimIds((prev) => ({ ...prev, [claimId]: true }));
    setVideoErrorByClaimId((prev) => {
      const copy = { ...prev };
      delete copy[claimId];
      return copy;
    });

    try {
      const response = await fetch(
        `/api/claims/${encodeURIComponent(claimId)}/evidence`,
        { cache: 'no-store' }
      );
      const body = (await response.json().catch(() => ({}))) as {
        signedUrl?: string;
        expiresIn?: number;
        data?: { signedUrl?: string; expiresIn?: number };
        error?: string;
      };

      const signedUrl = body.data?.signedUrl ?? body.signedUrl;
      const expiresIn = body.data?.expiresIn ?? body.expiresIn ?? 300;

      if (!response.ok || !signedUrl) {
        setVideoErrorByClaimId((prev) => ({
          ...prev,
          [claimId]:
            body.error ?? 'Gagal membuka tautan aman video bukti garansi.',
        }));
        return;
      }

      setVideoUrlsByClaimId((prev) => ({
        ...prev,
        [claimId]: {
          signedUrl,
          expiresIn,
          loadedAt: Date.now(),
        },
      }));
    } catch {
      setVideoErrorByClaimId((prev) => ({
        ...prev,
        [claimId]: 'Gagal memuat video bukti. Mohon coba beberapa saat lagi.',
      }));
    } finally {
      setLoadingVideoClaimIds((prev) => ({ ...prev, [claimId]: false }));
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1A241E] tracking-tight">
            Klaim Garansi &amp; Purna Jual ({claims.length})
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Unggah bukti video unboxing privat (MP4/WebM maks. 30 MB) dan pantau
            resolusi tim RUMA.
          </p>
        </div>

        {eligibleOrders.length > 0 && (
          <button
            type="button"
            id="toggle-new-claim-form-btn"
            onClick={() => setIsFormOpen((prev) => !prev)}
            className="px-5 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer shadow-2xs"
          >
            <PlusIcon className="w-4 h-4" />
            <span>{isFormOpen ? 'Tutup Formulir' : 'Ajukan Klaim Baru'}</span>
          </button>
        )}
      </div>

      {/* Private Storage Info / Eligibility Notice */}
      {eligibleOrders.length === 0 ? (
        <div className="rounded-3xl border border-[#F3F4F6] bg-[#FCFBF8] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] text-[#DB9558] flex items-center justify-center shrink-0">
              <LockPrivacyIcon className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#1A241E]">
                Belum Ada Pesanan Berstatus Tiba (Delivered)
              </h3>
              <p className="text-xs text-[#4B5563] leading-relaxed max-w-xl">
                Pengajuan klaim garansi berbasis video unboxing otomatis terbuka
                untuk pesanan yang telah tiba di lokasi tujuan.
              </p>
            </div>
          </div>

          <Link
            href="/track"
            className="px-5 py-2.5 rounded-full bg-white hover:bg-[#FAFAF7] border border-[#E5E7EB] text-xs font-bold text-[#1A241E] whitespace-nowrap self-start sm:self-auto"
          >
            Lacak Pesanan
          </Link>
        </div>
      ) : (
        isFormOpen && (
          <form
            onSubmit={(e) => void handleSubmitClaim(e)}
            className="rounded-3xl border border-[#FDE68A] bg-[#FCFBF8] p-5 sm:p-7 space-y-5 animate-in fade-in duration-200"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#1A241E] text-white flex items-center justify-center shrink-0">
                <VideoIcon className="w-5 h-5 text-[#DB9558]" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#1A241E]">
                  Formulir Pengajuan Klaim Garansi
                </h3>
                <p className="text-xs text-[#4B5563] mt-0.5">
                  Video bukti Anda tersimpan secara privat dan hanya dapat
                  ditinjau oleh tim garansi RUMA.
                </p>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2"
              >
                <AlertInfoIcon className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="claim-order-select"
                  className="block text-xs font-bold text-[#1A241E]"
                >
                  Pilih Pesanan Terkirim <span className="text-rose-500">*</span>
                </label>
                <select
                  id="claim-order-select"
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-white text-xs sm:text-sm text-[#1A241E] focus:outline-none focus:border-[#1A241E]"
                >
                  {eligibleOrders.map((order) => (
                    <option key={order.id} value={order.id}>
                      #{order.orderCode} • {formatRupiah(order.grandTotal)} (
                      {order.items.length} item)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="claim-type-select"
                  className="block text-xs font-bold text-[#1A241E]"
                >
                  Jenis Solusi Klaim <span className="text-rose-500">*</span>
                </label>
                <select
                  id="claim-type-select"
                  value={claimType}
                  onChange={(e) => setClaimType(e.target.value as ClaimType)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#E5E7EB] bg-white text-xs sm:text-sm text-[#1A241E] focus:outline-none focus:border-[#1A241E]"
                >
                  {CLAIM_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="claim-reason-textarea"
                  className="block text-xs font-bold text-[#1A241E]"
                >
                  Kronologi &amp; Detail Kerusakan{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <span
                  className={`text-[11px] font-medium ${
                    trimmedReason.length < 15
                      ? 'text-[#DB9558]'
                      : 'text-[#9CA3AF]'
                  }`}
                >
                  {trimmedReason.length}/1500 (min. 15)
                </span>
              </div>
              <textarea
                id="claim-reason-textarea"
                required
                rows={3}
                maxLength={1500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Jelaskan bagian mana yang rusak/kurang beserta kondisi kemasan peti saat paket dibuka..."
                className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-white text-xs sm:text-sm text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] resize-none leading-relaxed"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1A241E]">
                  Video Bukti Unboxing <span className="text-rose-500">*</span>
                </span>
                <span className="text-[11px] text-[#6B7280]">
                  MP4 atau WebM • Maks. 30 MB
                </span>
              </div>

              {videoFile && videoPreviewUrl ? (
                <div className="rounded-2xl bg-white border border-[#E5E7EB] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <VideoIcon className="w-4 h-4 text-[#DB9558] shrink-0" />
                      <span className="font-semibold text-[#1A241E] truncate">
                        {videoFile.name}
                      </span>
                      <span className="text-[#9CA3AF] shrink-0">
                        ({(videoFile.size / (1024 * 1024)).toFixed(2)} MB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={clearSelectedVideo}
                      className="text-rose-600 hover:text-rose-700 font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <TrashDeleteIcon className="w-3.5 h-3.5" />
                      <span>Ganti</span>
                    </button>
                  </div>

                  <video
                    controls
                    playsInline
                    preload="metadata"
                    src={videoPreviewUrl}
                    className="w-full max-h-64 rounded-xl bg-black"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="w-full py-7 px-4 rounded-2xl border-2 border-dashed border-[#D1D5DB] hover:border-[#DB9558] bg-white text-[#4B5563] hover:text-[#1A241E] flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <UploadIcon className="w-6 h-6 text-[#DB9558]" />
                  <span className="text-xs font-bold">
                    Pilih Video Bukti Unboxing (.mp4 / .webm)
                  </span>
                  <span className="text-[11px] text-[#9CA3AF]">
                    Format dan kelayakan video akan diperiksa otomatis sebelum
                    disimpan
                  </span>
                </button>
              )}

              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm"
                onChange={handleVideoChange}
                className="hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-xs font-semibold text-[#4B5563] cursor-pointer disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                id="submit-warranty-claim-btn"
                disabled={!canSubmit}
                className="px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting && <SpinnerIcon className="w-4 h-4 animate-spin" />}
                <span>
                  {isSubmitting
                    ? 'Mengunggah Video...'
                    : 'Kirim Klaim Garansi'}
                </span>
              </button>
            </div>
          </form>
        )
      )}

      {claims.length === 0 ? (
        <div className="py-14 px-6 text-center rounded-3xl border border-dashed border-[#E5E7EB] bg-white space-y-3">
          <ShieldWarrantyIcon className="w-10 h-10 text-[#97A87A] mx-auto" />
          <div className="text-sm sm:text-base font-bold text-[#1A241E]">
            Belum Ada Pengajuan Klaim Garansi
          </div>
          <p className="text-xs sm:text-sm text-[#6B7280] max-w-md mx-auto leading-relaxed">
            Seluruh furnitur RUMA dilindungi garansi konstruksi 2 tahun. Jika
            paket tiba dengan kendala, ajukan klaim setelah pesanan berstatus{' '}
            <em>delivered</em>.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => {
            const statusStyle = getClaimStatusMeta(claim.status);
            const videoState = videoUrlsByClaimId[claim.id];
            const isLoadingVideo = Boolean(loadingVideoClaimIds[claim.id]);
            const videoError = videoErrorByClaimId[claim.id];

            return (
              <div
                key={claim.id}
                className="rounded-2xl sm:rounded-3xl border border-[#F3F4F6] bg-white p-5 sm:p-6 space-y-3.5 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F3F4F6]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/orders/${encodeURIComponent(claim.orderCode)}`}
                      className="font-mono text-xs sm:text-sm font-bold text-[#1A241E] hover:text-[#DB9558] hover:underline"
                    >
                      #{claim.orderCode}
                    </Link>
                    <span className="text-xs text-[#9CA3AF]">•</span>
                    <span className="text-xs font-semibold text-[#97A87A]">
                      {getClaimTypeLabel(claim.claimType)}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold border ${statusStyle.className}`}
                  >
                    {statusStyle.label}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                  {claim.reason}
                </p>

                {claim.adminNotes && (
                  <div className="p-3.5 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] text-xs text-[#4B5563]">
                    <strong className="text-[#1A241E]">Catatan Tim RUMA:</strong>{' '}
                    {claim.adminNotes}
                  </div>
                )}

                {claim.hasEvidenceVideo && (
                  <div className="space-y-2.5 pt-1">
                    {!videoState ? (
                      <button
                        type="button"
                        onClick={() => void handleLoadEvidenceVideo(claim.id)}
                        disabled={isLoadingVideo}
                        className="px-4 py-2 rounded-full border border-[#E5E7EB] hover:border-[#1A241E] bg-[#FCFBF8] hover:bg-white text-xs font-semibold text-[#1A241E] inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isLoadingVideo ? (
                          <SpinnerIcon className="w-3.5 h-3.5 animate-spin text-[#DB9558]" />
                        ) : (
                          <PlayIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                        )}
                        <span>
                          {isLoadingVideo
                            ? 'Memuat Video...'
                            : 'Putar Video Bukti'}
                        </span>
                      </button>
                    ) : (
                      <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFBF8] p-3.5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5563]">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#047857]">
                            <ClockTimerIcon className="w-3.5 h-3.5 text-[#97A87A]" />
                            <span>
                              Video bukti ditampilkan secara privat untuk
                              keamanan akun Anda
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleLoadEvidenceVideo(claim.id)
                            }
                            disabled={isLoadingVideo}
                            className="inline-flex items-center gap-1 font-semibold text-[#4B5563] hover:text-[#1A241E] cursor-pointer"
                          >
                            <RefreshIcon
                              className={`w-3 h-3 ${
                                isLoadingVideo ? 'animate-spin' : ''
                              }`}
                            />
                            <span>Segarkan Tautan</span>
                          </button>
                        </div>

                        <video
                          controls
                          playsInline
                          preload="metadata"
                          src={videoState.signedUrl}
                          className="w-full max-h-72 rounded-xl bg-black"
                        />
                      </div>
                    )}

                    {videoError && (
                      <p className="text-xs text-rose-600 font-semibold">
                        {videoError}
                      </p>
                    )}
                  </div>
                )}

                <div className="text-[11px] text-[#9CA3AF] flex items-center justify-between pt-1">
                  <span>Diajukan: {formatDate(claim.createdAt)}</span>
                  <span>Diperbarui: {formatDate(claim.updatedAt)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
