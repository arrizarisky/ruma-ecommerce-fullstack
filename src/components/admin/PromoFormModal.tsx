'use client';

import { useState } from 'react';
import {
  AlertInfoIcon,
  CloseIcon,
  SpinnerIcon,
  TagDiscountIcon,
} from '@/components/ui/RumaIcons';
import type { PromoDiscountType } from '@/types/database';
import type { AdminPromoDTO } from '@/types/promo';

export type PromoModalState =
  | { mode: 'create' }
  | { mode: 'edit'; promo: AdminPromoDTO };

interface PromoFormModalProps {
  modalState: PromoModalState | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

function toLocalDateTimeInput(isoString: string | null | undefined): string {
  const d = isoString ? new Date(isoString) : new Date();
  if (!Number.isFinite(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function PromoFormModal({
  modalState,
  onClose,
  onSuccess,
}: PromoFormModalProps) {
  const existing = modalState?.mode === 'edit' ? modalState.promo : null;

  const [code, setCode] = useState<string>(existing?.code ?? '');
  const [title, setTitle] = useState<string>(existing?.title ?? '');
  const [description, setDescription] = useState<string>(
    existing?.description ?? ''
  );
  const [discountType, setDiscountType] = useState<PromoDiscountType>(
    existing?.discount_type ?? 'percentage'
  );
  const [discountValue, setDiscountValue] = useState<string>(
    existing ? String(existing.discount_value) : '15'
  );
  const [maxDiscountAmount, setMaxDiscountAmount] = useState<string>(
    existing?.max_discount_amount ? String(existing.max_discount_amount) : ''
  );
  const [minPurchaseAmount, setMinPurchaseAmount] = useState<string>(
    existing ? String(existing.min_purchase_amount) : '0'
  );
  const [usageLimit, setUsageLimit] = useState<string>(
    existing?.usage_limit ? String(existing.usage_limit) : ''
  );
  const [perUserLimit, setPerUserLimit] = useState<string>(
    existing ? String(existing.per_user_limit) : '1'
  );
  const [newUserOnly, setNewUserOnly] = useState<boolean>(
    existing?.new_user_only ?? false
  );
  const [startsAtLocal, setStartsAtLocal] = useState<string>(() =>
    toLocalDateTimeInput(existing?.starts_at)
  );
  const [expiresAtLocal, setExpiresAtLocal] = useState<string>(() =>
    existing?.expires_at ? toLocalDateTimeInput(existing.expires_at) : ''
  );
  const [isActive, setIsActive] = useState<boolean>(
    existing?.is_active ?? true
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!modalState) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMessage(null);

    const normalizedCode = code.trim().toUpperCase().replace(/\s+/g, '');
    if (!/^[A-Z0-9_-]{2,32}$/.test(normalizedCode)) {
      setErrorMessage(
        'Kode promo harus 2–32 karakter (huruf kapital, angka, - atau _) tanpa spasi.'
      );
      return;
    }

    const parsedValue = Number(discountValue);
    if (!Number.isInteger(parsedValue) || parsedValue < 1) {
      setErrorMessage('Nilai diskon wajib berupa bilangan bulat minimal 1.');
      return;
    }
    if (discountType === 'percentage' && parsedValue > 100) {
      setErrorMessage('Nilai diskon persentase harus antara 1% hingga 100%.');
      return;
    }

    const parsedMaxDiscount =
      discountType === 'percentage' && maxDiscountAmount.trim().length > 0
        ? Number(maxDiscountAmount)
        : null;
    if (
      parsedMaxDiscount !== null &&
      (!Number.isInteger(parsedMaxDiscount) || parsedMaxDiscount < 1)
    ) {
      setErrorMessage('Batas maksimal diskon harus bilangan bulat positif.');
      return;
    }

    const parsedMinPurchase = Number(minPurchaseAmount || '0');
    if (!Number.isInteger(parsedMinPurchase) || parsedMinPurchase < 0) {
      setErrorMessage('Minimal belanja harus bilangan bulat minimal 0.');
      return;
    }

    const parsedUsageLimit =
      usageLimit.trim().length > 0 ? Number(usageLimit) : null;
    if (
      parsedUsageLimit !== null &&
      (!Number.isInteger(parsedUsageLimit) || parsedUsageLimit < 1)
    ) {
      setErrorMessage('Kuota global promo harus bilangan bulat minimal 1.');
      return;
    }

    const parsedPerUser = Number(perUserLimit || '1');
    if (
      !Number.isInteger(parsedPerUser) ||
      parsedPerUser < 1 ||
      parsedPerUser > 100
    ) {
      setErrorMessage('Batas per akun harus bilangan bulat 1–100.');
      return;
    }

    const startsDate = startsAtLocal ? new Date(startsAtLocal) : new Date();
    if (!Number.isFinite(startsDate.getTime())) {
      setErrorMessage('Tanggal mulai berlaku tidak valid.');
      return;
    }

    let expiresIso: string | null = null;
    if (expiresAtLocal.trim().length > 0) {
      const expiresDate = new Date(expiresAtLocal);
      if (!Number.isFinite(expiresDate.getTime())) {
        setErrorMessage('Tanggal berakhir promo tidak valid.');
        return;
      }
      if (expiresDate <= startsDate) {
        setErrorMessage(
          'Tanggal berakhir harus lebih lambat dari tanggal mulai.'
        );
        return;
      }
      expiresIso = expiresDate.toISOString();
    }

    setIsSubmitting(true);
    try {
      const payload = {
        code: normalizedCode,
        title: title.trim(),
        description: description.trim() ? description.trim() : null,
        discount_type: discountType,
        discount_value: parsedValue,
        max_discount_amount: parsedMaxDiscount,
        min_purchase_amount: parsedMinPurchase,
        usage_limit: parsedUsageLimit,
        per_user_limit: parsedPerUser,
        new_user_only: newUserOnly,
        starts_at: startsDate.toISOString(),
        expires_at: expiresIso,
        is_active: isActive,
      };

      const isEdit = modalState.mode === 'edit';
      const endpoint = isEdit
        ? `/api/admin/promos/${encodeURIComponent(modalState.promo.id)}`
        : '/api/admin/promos';

      const res = await fetch(endpoint, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMessage(body.error ?? 'Gagal menyimpan kode promo.');
        return;
      }

      onSuccess(
        isEdit
          ? `Kode promo ${normalizedCode} berhasil diperbarui.`
          : `Kode promo ${normalizedCode} berhasil dibuat.`
      );
      onClose();
    } catch {
      setErrorMessage('Gagal menghubungi server. Coba beberapa saat lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={
        modalState.mode === 'edit'
          ? `Edit Promo ${modalState.promo.code}`
          : 'Tambah Kode Promo Baru'
      }
    >
      <div
        className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl border border-[#F3F4F6] max-h-[94vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1A241E] text-white px-5 py-4 sm:px-7 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#FCF9EA] text-[#1A241E] flex items-center justify-center shrink-0">
              <TagDiscountIcon className="w-4 h-4 text-[#DB9558]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-base sm:text-lg truncate">
                {modalState.mode === 'edit'
                  ? `Edit Kode Promo: ${modalState.promo.code}`
                  : 'Buat Kode Promo Baru'}
              </h2>
              <p className="text-[11px] text-white/75 truncate">
                Atur besaran diskon, syarat minimal belanja, kuota, dan aturan
                pengguna baru.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal promo"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5 text-xs sm:text-sm"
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

          {/* Code & Title */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFAF7] border border-[#F3F4F6] space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-5 space-y-1">
                <label
                  htmlFor="promo-form-code"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Kode Promo *
                </label>
                <input
                  id="promo-form-code"
                  type="text"
                  required
                  minLength={2}
                  maxLength={32}
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.toUpperCase().replace(/\s+/g, ''))
                  }
                  placeholder="Contoh: HEMAT50"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] font-mono font-bold uppercase text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
                <p className="text-[11px] text-[#6B7280]">
                  Otomatis kapital tanpa spasi (A–Z, 0–9, -, _).
                </p>
              </div>

              <div className="sm:col-span-7 space-y-1">
                <label
                  htmlFor="promo-form-title"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Judul Voucher *
                </label>
                <input
                  id="promo-form-title"
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Diskon Akhir Pekan Rp 50.000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="promo-form-description"
                className="block font-bold text-[#1A241E] text-xs"
              >
                Deskripsi Singkat (Opsional)
              </label>
              <textarea
                id="promo-form-description"
                rows={2}
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Penjelasan syarat & ketentuan voucher yang tampil di tooltip keranjang..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs resize-none focus:outline-none focus:border-[#1A241E]"
              />
            </div>
          </div>

          {/* Discount Configuration */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFAF7] border border-[#F3F4F6] space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#4B5563]">
              Nilai &amp; Batas Diskon
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label
                  htmlFor="promo-form-type"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Jenis Diskon *
                </label>
                <select
                  id="promo-form-type"
                  value={discountType}
                  onChange={(e) => {
                    const nextType = e.target.value as PromoDiscountType;
                    setDiscountType(nextType);
                    if (nextType === 'fixed') {
                      setMaxDiscountAmount('');
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] font-semibold text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                >
                  <option value="percentage">Persentase (%)</option>
                  <option value="fixed">Nominal Rupiah (Rp)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="promo-form-value"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  {discountType === 'percentage'
                    ? 'Nilai Persentase (1–100%) *'
                    : 'Nominal Potongan (Rp) *'}
                </label>
                <input
                  id="promo-form-value"
                  type="number"
                  required
                  min={1}
                  max={discountType === 'percentage' ? 100 : 1_000_000_000}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] font-bold text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="promo-form-max-discount"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Maks. Potongan (Rp)
                </label>
                <input
                  id="promo-form-max-discount"
                  type="number"
                  min={1}
                  disabled={discountType === 'fixed'}
                  value={discountType === 'percentage' ? maxDiscountAmount : ''}
                  onChange={(e) => setMaxDiscountAmount(e.target.value)}
                  placeholder={
                    discountType === 'percentage'
                      ? 'Kosong = tanpa batas'
                      : 'Khusus tipe %'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm focus:outline-none focus:border-[#1A241E] disabled:bg-[#F3F4F6] disabled:text-[#9CA3AF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label
                  htmlFor="promo-form-min-purchase"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Min. Belanja Produk (Rp)
                </label>
                <input
                  id="promo-form-min-purchase"
                  type="number"
                  min={0}
                  value={minPurchaseAmount}
                  onChange={(e) => setMinPurchaseAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="promo-form-usage-limit"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Kuota Global (Opsional)
                </label>
                <input
                  id="promo-form-usage-limit"
                  type="number"
                  min={1}
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  placeholder="Kosong = tak terbatas"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="promo-form-per-user"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Batas per Akun *
                </label>
                <input
                  id="promo-form-per-user"
                  type="number"
                  required
                  min={1}
                  max={100}
                  value={perUserLimit}
                  onChange={(e) => setPerUserLimit(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
              </div>
            </div>
          </div>

          {/* Validity Period & Eligibility */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFAF7] border border-[#F3F4F6] space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#4B5563]">
              Periode Berlaku &amp; Kelayakan
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label
                  htmlFor="promo-form-starts-at"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Mulai Berlaku *
                </label>
                <input
                  id="promo-form-starts-at"
                  type="datetime-local"
                  required
                  value={startsAtLocal}
                  onChange={(e) => setStartsAtLocal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="promo-form-expires-at"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Berakhir Pada (Opsional)
                </label>
                <input
                  id="promo-form-expires-at"
                  type="datetime-local"
                  value={expiresAtLocal}
                  onChange={(e) => setExpiresAtLocal(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
                <p className="text-[11px] text-[#6B7280]">
                  Kosongkan jika berlaku tanpa batas tanggal berakhir.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E5E7EB] cursor-pointer">
                <input
                  type="checkbox"
                  checked={newUserOnly}
                  onChange={(e) => setNewUserOnly(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-[#D1D5DB] text-[#1A241E] accent-[#1A241E] cursor-pointer"
                />
                <div>
                  <span className="block text-xs font-bold text-[#1A241E]">
                    Khusus Akun Baru (≤ 30 Hari)
                  </span>
                  <span className="block text-[11px] text-[#6B7280] mt-0.5">
                    Hanya berlaku untuk pesanan pertama akun yang mendaftar ≤ 30
                    hari terakhir.
                  </span>
                </div>
              </label>

              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-[#E5E7EB]">
                <button
                  type="button"
                  role="switch"
                  id="promo-form-active-switch"
                  aria-checked={isActive}
                  onClick={() => setIsActive((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    isActive ? 'bg-[#97A87A]' : 'bg-[#D1D5DB]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                      isActive ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
                <div>
                  <span className="block text-xs font-bold text-[#1A241E]">
                    Status Promo Aktif
                  </span>
                  <span className="block text-[11px] text-[#6B7280]">
                    {isActive
                      ? 'Dapat digunakan pelanggan saat checkout.'
                      : 'Dinonaktifkan sementara dari katalog voucher.'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-[#F3F4F6] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full border border-[#E5E7EB] hover:bg-[#FAFAF7] text-[#4B5563] font-semibold text-xs cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              id="promo-form-submit-btn"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting && <SpinnerIcon className="w-4 h-4 animate-spin" />}
              <span>
                {isSubmitting
                  ? 'Menyimpan...'
                  : modalState.mode === 'edit'
                    ? 'Simpan Perubahan'
                    : 'Buat Kode Promo'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
