'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertInfoIcon,
  CalendarIcon,
  CheckIcon,
  CopyIcon,
  EditPenIcon,
  PlusIcon,
  SearchIcon,
  SparkleBadgeIcon,
  SpinnerIcon,
  TagDiscountIcon,
  TrashDeleteIcon,
} from '@/components/ui/RumaIcons';
import { formatDateTime, formatRupiah } from '@/lib/formatters';
import type { AdminPromoDTO } from '@/types/promo';
import { PromoFormModal, type PromoModalState } from './PromoFormModal';

interface PromoManagerViewProps {
  initialPromos: AdminPromoDTO[];
  initialNowIso: string;
}

type PromoFilterTab = 'all' | 'active' | 'inactive' | 'new_user';

export function PromoManagerView({
  initialPromos,
  initialNowIso,
}: PromoManagerViewProps) {
  const router = useRouter();
  const promos = initialPromos;

  const [filterTab, setFilterTab] = useState<PromoFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [modalState, setModalState] = useState<PromoModalState | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyMap, setBusyMap] = useState<Record<string, boolean>>({});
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

  const handleSuccessAndRefresh = (message: string) => {
    showToast(message, 'success');
    router.refresh();
  };

  const handleCopyCode = async (promo: AdminPromoDTO) => {
    try {
      await navigator.clipboard.writeText(promo.code);
      setCopiedId(promo.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === promo.id ? null : prev));
      }, 1800);
    } catch {
      showToast(`Kode promo: ${promo.code}`, 'success');
    }
  };

  const handleToggleActive = async (promo: AdminPromoDTO) => {
    const busyKey = `toggle-${promo.id}`;
    if (busyMap[busyKey]) return;

    setBusyMap((prev) => ({ ...prev, [busyKey]: true }));
    try {
      const res = await fetch(
        `/api/admin/promos/${encodeURIComponent(promo.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_active: !promo.is_active }),
        }
      );
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(body.error ?? 'Gagal mengubah status kode promo.', 'error');
        return;
      }
      handleSuccessAndRefresh(
        `Kode promo ${promo.code} ${
          !promo.is_active ? 'diaktifkan' : 'dinonaktifkan'
        }.`
      );
    } catch {
      showToast('Gagal menghubungi server.', 'error');
    } finally {
      setBusyMap((prev) => ({ ...prev, [busyKey]: false }));
    }
  };

  const handleDeletePromo = async (promo: AdminPromoDTO) => {
    const busyKey = `delete-${promo.id}`;
    if (busyMap[busyKey]) return;

    setBusyMap((prev) => ({ ...prev, [busyKey]: true }));
    try {
      const res = await fetch(
        `/api/admin/promos/${encodeURIComponent(promo.id)}`,
        { method: 'DELETE' }
      );
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(body.error ?? 'Gagal menghapus kode promo.', 'error');
        return;
      }

      setConfirmDeleteId(null);
      handleSuccessAndRefresh(`Kode promo ${promo.code} berhasil dihapus.`);
    } catch {
      showToast('Gagal menghubungi server.', 'error');
    } finally {
      setBusyMap((prev) => ({ ...prev, [busyKey]: false }));
    }
  };

  const totalCodes = promos.length;
  const activeCodes = promos.filter((p) => p.is_active).length;
  const totalRedemptions = promos.reduce((sum, p) => sum + p.used_count, 0);
  const newUserOnlyCount = promos.filter((p) => p.new_user_only).length;

  const filteredPromos = promos.filter((promo) => {
    if (filterTab === 'active' && !promo.is_active) return false;
    if (filterTab === 'inactive' && promo.is_active) return false;
    if (filterTab === 'new_user' && !promo.new_user_only) return false;

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hit =
        promo.code.toLowerCase().includes(q) ||
        promo.title.toLowerCase().includes(q) ||
        (promo.description?.toLowerCase().includes(q) ?? false);
      if (!hit) return false;
    }

    return true;
  });

  const nowMs = new Date(initialNowIso).getTime();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
            Manajemen Kode Promo &amp; Voucher
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
            Kelola voucher pengguna baru (<code>RUMA25</code>), diskon persentase
            atau nominal tetap, kuota penukaran, dan masa berlaku promo.
          </p>
        </div>

        <button
          type="button"
          id="admin-create-promo-btn"
          onClick={() => setModalState({ mode: 'create' })}
          className="px-5 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-2xs self-start sm:self-auto"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Tambah Kode Promo</span>
        </button>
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

      {/* Summary Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Total Kode Promo</p>
          <p className="text-2xl font-extrabold text-[#1A241E] mt-1">
            {totalCodes}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Kode Aktif</p>
          <p className="text-2xl font-extrabold text-[#97A87A] mt-1">
            {activeCodes}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Total Penukaran</p>
          <p className="text-2xl font-extrabold text-[#DB9558] mt-1">
            {totalRedemptions}x
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all', label: `Semua (${totalCodes})` },
            { key: 'active', label: `Aktif (${activeCodes})` },
            { key: 'inactive', label: `Nonaktif (${totalCodes - activeCodes})` },
            { key: 'new_user', label: `Akun Baru (${newUserOnlyCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterTab(tab.key as PromoFilterTab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                filterTab === tab.key
                  ? 'bg-[#1A241E] text-white'
                  : 'bg-[#FAFAF7] text-[#4B5563] hover:bg-[#F3F4F6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <SearchIcon className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode promo atau judul..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#1A241E]"
          />
        </div>
      </div>

      {/* Promo Codes Table / Cards */}
      {filteredPromos.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-3xl border border-dashed border-[#E5E7EB] bg-white space-y-2">
          <TagDiscountIcon className="w-10 h-10 text-[#D1D5DB] mx-auto" />
          <p className="text-sm font-bold text-[#1A241E]">
            Belum ada kode promo yang cocok
          </p>
          <p className="text-xs text-[#6B7280]">
            Ubah filter pencarian atau tambahkan kode promo baru untuk pelanggan.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#F3F4F6] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#FCFBF8] border-b border-[#F3F4F6] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                  <th className="py-3.5 px-5">Kode &amp; Judul</th>
                  <th className="py-3.5 px-4">Diskon</th>
                  <th className="py-3.5 px-4">Syarat &amp; Kelayakan</th>
                  <th className="py-3.5 px-4">Kuota</th>
                  <th className="py-3.5 px-4">Masa Berlaku</th>
                  <th className="py-3.5 px-4 text-center">Aktif</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {filteredPromos.map((promo) => {
                  const isToggling = Boolean(busyMap[`toggle-${promo.id}`]);
                  const isDeleting = Boolean(busyMap[`delete-${promo.id}`]);
                  const isConfirmingDelete = confirmDeleteId === promo.id;
                  const isCopied = copiedId === promo.id;

                  const usagePct =
                    promo.usage_limit && promo.usage_limit > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (promo.used_count / promo.usage_limit) * 100
                          )
                        )
                      : null;

                  const isExpired =
                    promo.expires_at !== null &&
                    new Date(promo.expires_at).getTime() <= nowMs;
                  const isUpcoming =
                    new Date(promo.starts_at).getTime() > nowMs;

                  return (
                    <tr
                      key={promo.id}
                      className="hover:bg-[#FAFAF7]/70 transition-colors align-top"
                    >
                      {/* Code + Copy + Title */}
                      <td className="py-4 px-5 min-w-[230px]">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-1 rounded-lg bg-[#FCF9EA] border border-[#FDE68A] font-mono font-extrabold text-xs text-[#1A241E]">
                            {promo.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopyCode(promo)}
                            title={`Salin kode ${promo.code}`}
                            aria-label={`Salin kode ${promo.code}`}
                            className="px-2 py-1 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-[11px] font-semibold text-[#4B5563] inline-flex items-center gap-1 cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <CheckIcon className="w-3 h-3 text-[#047857]" />
                                <span className="text-[#047857]">Disalin</span>
                              </>
                            ) : (
                              <>
                                <CopyIcon className="w-3 h-3 text-[#DB9558]" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                        </div>

                        <p className="font-bold text-[#1A241E] text-xs sm:text-sm mt-1.5">
                          {promo.title}
                        </p>
                        {promo.description && (
                          <p className="text-[11px] text-[#6B7280] mt-0.5 line-clamp-2">
                            {promo.description}
                          </p>
                        )}
                      </td>

                      {/* Discount Type & Value */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857] text-xs font-extrabold">
                          {promo.discount_type === 'percentage'
                            ? `${promo.discount_value}%`
                            : formatRupiah(promo.discount_value)}
                        </span>
                        <div className="text-[11px] text-[#6B7280] mt-1">
                          {promo.discount_type === 'percentage'
                            ? promo.max_discount_amount
                              ? `Maks. ${formatRupiah(promo.max_discount_amount)}`
                              : 'Tanpa batas maks.'
                            : 'Potongan tetap'}
                        </div>
                      </td>

                      {/* Eligibility & Min Purchase */}
                      <td className="py-4 px-4 min-w-[190px] space-y-1.5">
                        <div className="text-xs text-[#1A241E] font-semibold">
                          {promo.min_purchase_amount > 0
                            ? `Min. ${formatRupiah(promo.min_purchase_amount)}`
                            : 'Tanpa min. belanja'}
                        </div>
                        <div className="text-[11px] text-[#6B7280]">
                          Maks. {promo.per_user_limit}x / akun
                        </div>
                        {promo.new_user_only && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FCF9EA] border border-[#FDE68A] text-[#92400E] text-[10px] font-bold">
                            <SparkleBadgeIcon className="w-3 h-3 text-[#DB9558]" />
                            <span>Akun Baru ≤ 30 Hari</span>
                          </span>
                        )}
                      </td>

                      {/* Usage Progress */}
                      <td className="py-4 px-4 min-w-[140px]">
                        <div className="text-xs font-bold text-[#1A241E]">
                          {promo.used_count} /{' '}
                          {promo.usage_limit !== null ? promo.usage_limit : '∞'}
                        </div>
                        {usagePct !== null ? (
                          <div className="mt-1.5 w-28 h-1.5 rounded-full bg-[#F3F4F6] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#DB9558] transition-all"
                              style={{ width: `${usagePct}%` }}
                            />
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#6B7280]">
                            Kuota global bebas
                          </span>
                        )}
                      </td>

                      {/* Validity Window */}
                      <td className="py-4 px-4 min-w-[175px] text-[11px] text-[#4B5563] space-y-1">
                        <div className="inline-flex items-center gap-1 font-medium text-[#1A241E]">
                          <CalendarIcon className="w-3 h-3 text-[#97A87A] shrink-0" />
                          <span>{formatDateTime(promo.starts_at)}</span>
                        </div>
                        <div className="text-[#6B7280]">
                          s/d{' '}
                          {promo.expires_at
                            ? formatDateTime(promo.expires_at)
                            : 'Tanpa Batas Akhir'}
                        </div>
                        {isExpired && (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold">
                            Kedaluwarsa
                          </span>
                        )}
                        {!isExpired && isUpcoming && (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                            Terjadwal
                          </span>
                        )}
                      </td>

                      {/* Active Switch */}
                      <td className="py-4 px-4 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={promo.is_active}
                          aria-label={`Ubah status aktif ${promo.code}`}
                          disabled={isToggling}
                          onClick={() => void handleToggleActive(promo)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:opacity-50 ${
                            promo.is_active ? 'bg-[#97A87A]' : 'bg-[#D1D5DB]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                              promo.is_active
                                ? 'translate-x-5'
                                : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </td>

                      {/* Edit & Delete */}
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setModalState({ mode: 'edit', promo })
                            }
                            className="px-3 py-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-xs font-bold text-[#1A241E] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <EditPenIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                            <span>Edit</span>
                          </button>

                          {!isConfirmingDelete ? (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(promo.id)}
                              className="px-3 py-1.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <TrashDeleteIcon className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => void handleDeletePromo(promo)}
                                className="px-3 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                {isDeleting && (
                                  <SpinnerIcon className="w-3 h-3 animate-spin" />
                                )}
                                <span>Konfirmasi</span>
                              </button>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white text-xs font-semibold text-[#4B5563] cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PromoFormModal
        key={
          modalState
            ? modalState.mode === 'edit'
              ? `edit-${modalState.promo.id}-${modalState.promo.updated_at}`
              : 'create-promo'
            : 'closed-promo-modal'
        }
        modalState={modalState}
        onClose={() => setModalState(null)}
        onSuccess={handleSuccessAndRefresh}
      />
    </div>
  );
}
