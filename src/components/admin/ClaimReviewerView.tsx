'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertInfoIcon,
  CheckIcon,
  ClockTimerIcon,
  ExternalLinkIcon,
  PlayIcon,
  RefreshIcon,
  SearchIcon,
  ShieldAlertIcon,
  SpinnerIcon,
} from '@/components/ui/RumaIcons';
import {
  CLAIM_STATUS_OPTIONS,
  getClaimStatusMeta,
  getClaimTypeLabel,
} from '@/lib/constants/claims';
import { formatDate, formatRupiah } from '@/lib/formatters';
import type { AdminWarrantyClaimDTO } from '@/types/admin-claims';
import type { ClaimStatus } from '@/types/database';

interface ClaimReviewerViewProps {
  initialClaims: AdminWarrantyClaimDTO[];
}

interface SignedVideoState {
  signedUrl: string;
  expiresIn: number;
}

export function ClaimReviewerView({ initialClaims }: ClaimReviewerViewProps) {
  const router = useRouter();
  const claims = initialClaims;

  const [statusFilter, setStatusFilter] = useState<'all' | ClaimStatus>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [drafts, setDrafts] = useState<
    Record<string, { status: ClaimStatus; admin_notes: string }>
  >({});
  const [savingClaimIds, setSavingClaimIds] = useState<Record<string, boolean>>(
    {}
  );

  const [loadingVideoIds, setLoadingVideoIds] = useState<
    Record<string, boolean>
  >({});
  const [videoStates, setVideoStates] = useState<
    Record<string, SignedVideoState>
  >({});
  const [videoErrors, setVideoErrors] = useState<Record<string, string>>({});

  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  const showToast = (
    message: string,
    variant: 'success' | 'error' = 'success'
  ) => {
    setToast({ message, variant });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  };

  const getDraft = (claim: AdminWarrantyClaimDTO) =>
    drafts[claim.id] ?? {
      status: claim.status,
      admin_notes: claim.admin_notes ?? '',
    };

  const handleLoadEvidenceVideo = async (claimId: string) => {
    setLoadingVideoIds((prev) => ({ ...prev, [claimId]: true }));
    setVideoErrors((prev) => {
      const next = { ...prev };
      delete next[claimId];
      return next;
    });

    try {
      const res = await fetch(
        `/api/claims/${encodeURIComponent(claimId)}/evidence`,
        { cache: 'no-store' }
      );
      const body = (await res.json().catch(() => ({}))) as {
        signedUrl?: string;
        expiresIn?: number;
        data?: { signedUrl?: string; expiresIn?: number };
        error?: string;
      };

      const signedUrl = body.data?.signedUrl ?? body.signedUrl;
      const expiresIn = body.data?.expiresIn ?? body.expiresIn ?? 300;

      if (!res.ok || !signedUrl) {
        setVideoErrors((prev) => ({
          ...prev,
          [claimId]:
            body.error ?? 'Gagal membuat tautan Signed URL video bukti.',
        }));
        return;
      }

      setVideoStates((prev) => ({
        ...prev,
        [claimId]: { signedUrl, expiresIn },
      }));
    } catch {
      setVideoErrors((prev) => ({
        ...prev,
        [claimId]: 'Gagal menghubungi server untuk Signed URL video.',
      }));
    } finally {
      setLoadingVideoIds((prev) => ({ ...prev, [claimId]: false }));
    }
  };

  const handleSaveDecision = async (claim: AdminWarrantyClaimDTO) => {
    const draft = getDraft(claim);
    if (draft.status === 'rejected' && draft.admin_notes.trim().length < 5) {
      showToast(
        'Catatan admin minimal 5 karakter wajib diisi saat menolak klaim.',
        'error'
      );
      return;
    }

    setSavingClaimIds((prev) => ({ ...prev, [claim.id]: true }));
    try {
      const res = await fetch('/api/admin/claims', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claim_id: claim.id,
          status: draft.status,
          admin_notes: draft.admin_notes.trim() || null,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(body.error ?? 'Gagal memperbarui status klaim.', 'error');
        return;
      }

      showToast(
        `Keputusan klaim untuk pesanan #${claim.order_code} berhasil disimpan.`,
        'success'
      );
      router.refresh();
    } catch {
      showToast('Gagal menghubungi server.', 'error');
    } finally {
      setSavingClaimIds((prev) => ({ ...prev, [claim.id]: false }));
    }
  };

  const countSubmitted = claims.filter(
    (c) => c.status === 'submitted' || c.status === 'under_review'
  ).length;
  const countApproved = claims.filter(
    (c) => c.status === 'approved' || c.status === 'resolved'
  ).length;
  const countRejected = claims.filter((c) => c.status === 'rejected').length;

  const filteredClaims = claims.filter((claim) => {
    if (statusFilter !== 'all' && claim.status !== statusFilter) {
      return false;
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hit =
        claim.order_code.toLowerCase().includes(q) ||
        claim.customer_name.toLowerCase().includes(q) ||
        claim.reason.toLowerCase().includes(q);
      if (!hit) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
          Verifikasi Klaim Garansi &amp; Video Unboxing
        </h1>
        <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
          Tinjau bukti video privat via Signed URL 300 detik dari bucket{' '}
          <code>warranty-evidence</code> dan tetapkan resolusi klaim pelanggan.
        </p>
      </div>

      {toast && (
        <div
          role="status"
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center gap-2.5 animate-in fade-in duration-200 ${
            toast.variant === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-[#ECFDF5] border-[#D1FAE5] text-[#047857]'
          }`}
        >
          {toast.variant === 'error' ? (
            <AlertInfoIcon className="w-4 h-4 text-rose-600 shrink-0" />
          ) : (
            <CheckIcon className="w-4 h-4 text-[#047857] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Total Klaim</p>
          <p className="text-2xl font-extrabold text-[#1A241E] mt-1">
            {claims.length}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Perlu Ditinjau</p>
          <p className="text-2xl font-extrabold text-[#DB9558] mt-1">
            {countSubmitted}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">
            Disetujui / Selesai
          </p>
          <p className="text-2xl font-extrabold text-[#047857] mt-1">
            {countApproved}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Ditolak</p>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">
            {countRejected}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-[#1A241E] text-white'
                : 'bg-[#FCFBF8] text-[#4B5563] hover:bg-[#F3F4F6]'
            }`}
          >
            Semua ({claims.length})
          </button>
          {CLAIM_STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === opt.value
                  ? 'bg-[#1A241E] text-white'
                  : 'bg-[#FCFBF8] text-[#4B5563] hover:bg-[#F3F4F6]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <SearchIcon className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari RUMA-2026-..., nama, keluhan..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#1A241E]"
          />
        </div>
      </div>

      {/* Claims List */}
      {filteredClaims.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-3xl border border-dashed border-[#E5E7EB] bg-white space-y-2">
          <ShieldAlertIcon className="w-10 h-10 text-[#D1D5DB] mx-auto" />
          <p className="text-sm font-bold text-[#1A241E]">
            Tidak ada klaim garansi yang cocok
          </p>
          <p className="text-xs text-[#6B7280]">
            Pengajuan klaim garansi baru dari pembeli akan tampil di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredClaims.map((claim) => {
            const statusMeta = getClaimStatusMeta(claim.status);
            const draft = getDraft(claim);
            const videoState = videoStates[claim.id];
            const isLoadingVideo = Boolean(loadingVideoIds[claim.id]);
            const videoError = videoErrors[claim.id];
            const isSaving = Boolean(savingClaimIds[claim.id]);

            return (
              <section
                key={claim.id}
                id={`admin-claim-${claim.id}`}
                className="rounded-3xl bg-white border border-[#F3F4F6] shadow-xs overflow-hidden"
              >
                {/* Header Strip */}
                <div className="p-5 sm:px-7 bg-[#FCFBF8] border-b border-[#F3F4F6] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-base sm:text-lg font-extrabold text-[#1A241E]">
                        #{claim.order_code}
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded-full text-xs font-bold border ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-white border border-[#E5E7EB] text-[#1A241E]">
                        {getClaimTypeLabel(claim.claim_type)}
                      </span>
                    </div>

                    <p className="text-xs text-[#4B5563]">
                      Pemohon: <strong>{claim.customer_name}</strong> • Tujuan:{' '}
                      <strong>{claim.shipping_city_name}</strong> • Nilai Order:{' '}
                      <strong>{formatRupiah(claim.order_grand_total)}</strong> •{' '}
                      Diajukan: {formatDate(claim.created_at)}
                    </p>
                  </div>

                  <Link
                    href={`/orders/${encodeURIComponent(claim.order_code)}`}
                    target="_blank"
                    className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-xs font-semibold text-[#1A241E] inline-flex items-center gap-1.5 self-start lg:self-auto"
                  >
                    <span>Lihat Detail Order</span>
                    <ExternalLinkIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Body */}
                <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left: Reason, Order Items & Signed URL Video Player */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="p-4 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] space-y-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                        Kronologi Pelanggan
                      </p>
                      <p className="text-xs sm:text-sm text-[#1A241E] leading-relaxed">
                        {claim.reason}
                      </p>
                    </div>

                    {claim.order_items.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                          Item Pesanan Terkait
                        </p>
                        <ul className="space-y-1 text-xs text-[#4B5563]">
                          {claim.order_items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-[#F3F4F6]"
                            >
                              <span className="truncate font-semibold text-[#1A241E]">
                                {item.product_name_snapshot}{' '}
                                <span className="font-normal text-[#6B7280]">
                                  ({item.variant_label_snapshot}) × {item.quantity}
                                </span>
                              </span>
                              <span className="font-semibold text-[#1A241E] shrink-0">
                                {formatRupiah(
                                  item.unit_price_snapshot * item.quantity
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Private Video Evidence */}
                    {claim.has_evidence_video && (
                      <div className="space-y-2.5">
                        {!videoState ? (
                          <button
                            type="button"
                            onClick={() => void handleLoadEvidenceVideo(claim.id)}
                            disabled={isLoadingVideo}
                            className="px-4 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isLoadingVideo ? (
                              <SpinnerIcon className="w-4 h-4 animate-spin" />
                            ) : (
                              <PlayIcon className="w-4 h-4 text-[#DB9558]" />
                            )}
                            <span>
                              {isLoadingVideo
                                ? 'Membuat Signed URL...'
                                : 'Putar Video Bukti (Signed URL 5 Menit)'}
                            </span>
                          </button>
                        ) : (
                          <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFBF8] p-3.5 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5563]">
                              <span className="inline-flex items-center gap-1.5 font-semibold text-[#047857]">
                                <ClockTimerIcon className="w-3.5 h-3.5 text-[#97A87A]" />
                                <span>
                                  Signed URL privat aktif ({videoState.expiresIn}{' '}
                                  detik)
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
                                <span>Segarkan</span>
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
                  </div>

                  {/* Right: Admin Decision Form */}
                  <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-[#FCFBF8] border border-[#F3F4F6] space-y-4 self-start">
                    <h3 className="text-xs sm:text-sm font-bold text-[#1A241E]">
                      Keputusan Verifikator RUMA
                    </h3>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#4B5563]">
                        Status Klaim
                      </label>
                      <select
                        value={draft.status}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [claim.id]: {
                              ...draft,
                              status: e.target.value as ClaimStatus,
                            },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-xs sm:text-sm font-semibold text-[#1A241E] focus:outline-none focus:border-[#1A241E]"
                      >
                        {CLAIM_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#4B5563]">
                        Catatan Keputusan Admin
                        {draft.status === 'rejected' && (
                          <span className="text-rose-600">
                            {' '}
                            (Wajib min. 5 karakter)
                          </span>
                        )}
                      </label>
                      <textarea
                        rows={4}
                        maxLength={1500}
                        value={draft.admin_notes}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [claim.id]: {
                              ...draft,
                              admin_notes: e.target.value,
                            },
                          }))
                        }
                        placeholder="Contoh: Penggantian engsel gas-spring dikirim terpisah via JNE Trucking paling lambat besok..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-xs text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] resize-none leading-relaxed"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => void handleSaveDecision(claim)}
                      className="w-full py-2.5 px-5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isSaving && <SpinnerIcon className="w-4 h-4 animate-spin" />}
                      <span>
                        {isSaving ? 'Menyimpan...' : 'Simpan Keputusan Klaim'}
                      </span>
                    </button>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
