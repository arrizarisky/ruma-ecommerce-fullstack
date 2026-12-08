'use client';

import { useState, type FormEvent } from 'react';
import {
  CheckIcon,
  EditPenIcon,
  LockPrivacyIcon,
  MapPinIcon,
  PlusIcon,
  SpinnerIcon,
  StarRatingIcon,
  TrashDeleteIcon,
} from '@/components/ui/RumaIcons';
import {
  findShippingCityById,
  SHIPPING_CITIES,
} from '@/lib/constants/cities';
import type { UserAddressDTO } from '@/types/account';

interface AddressesTabProps {
  initialAddresses: UserAddressDTO[];
  onFeedback: (message: string, variant?: 'success' | 'error') => void;
}

interface AddressFormState {
  label: string;
  recipientName: string;
  phone: string;
  cityId: string;
  postalCode: string;
  address: string;
  isDefault: boolean;
}

const DEFAULT_CITY = SHIPPING_CITIES[0];

const EMPTY_FORM: AddressFormState = {
  label: 'Kos / Apartemen',
  recipientName: '',
  phone: '',
  cityId: DEFAULT_CITY.cityId,
  postalCode: '',
  address: '',
  isDefault: false,
};

export function AddressesTab({
  initialAddresses,
  onFeedback,
}: AddressesTabProps) {
  const [addresses, setAddresses] =
    useState<UserAddressDTO[]>(initialAddresses);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressFormState>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyAddressId, setBusyAddressId] = useState<string | null>(null);

  const selectedCity = findShippingCityById(form.cityId) ?? DEFAULT_CITY;

  const sortAddresses = (list: UserAddressDTO[]): UserAddressDTO[] => {
    return [...list].sort((a, b) => {
      if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const startEditing = (addr: UserAddressDTO) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label,
      recipientName: addr.recipientName,
      phone: addr.phone,
      cityId: findShippingCityById(addr.cityId)?.cityId ?? DEFAULT_CITY.cityId,
      postalCode: addr.postalCode,
      address: addr.address,
      isDefault: addr.isDefault,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      label: form.label.trim(),
      recipient_name: form.recipientName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      city_id: selectedCity.cityId,
      city_name: selectedCity.cityName,
      province_name: selectedCity.provinceName,
      postal_code: form.postalCode.trim(),
      is_default: form.isDefault,
    };

    try {
      const endpoint = editingId
        ? `/api/addresses/${encodeURIComponent(editingId)}`
        : '/api/addresses';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as {
        error?: string;
        data?: UserAddressDTO;
      };

      if (!res.ok || !json.data) {
        onFeedback(
          json.error ?? 'Gagal menyimpan alamat pengiriman.',
          'error'
        );
        return;
      }

      const saved = json.data;
      setAddresses((prev) => {
        const filtered = prev.filter((item) => item.id !== saved.id);
        const normalized = saved.isDefault
          ? filtered.map((item) => ({ ...item, isDefault: false }))
          : filtered;
        return sortAddresses([saved, ...normalized]);
      });

      onFeedback(
        editingId
          ? 'Alamat pengiriman berhasil diperbarui dengan aman.'
          : 'Alamat pengiriman baru berhasil disimpan dengan aman.'
      );
      resetForm();
    } catch {
      onFeedback('Koneksi terganggu saat menyimpan alamat.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetDefault = async (addressId: string) => {
    setBusyAddressId(addressId);
    try {
      const res = await fetch(
        `/api/addresses/${encodeURIComponent(addressId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_default: true }),
        }
      );

      const json = (await res.json()) as {
        error?: string;
        data?: UserAddressDTO;
      };

      if (!res.ok || !json.data) {
        onFeedback(json.error ?? 'Gagal mengubah alamat utama.', 'error');
        return;
      }

      const updated = json.data;
      setAddresses((prev) =>
        sortAddresses(
          prev.map((item) =>
            item.id === updated.id
              ? updated
              : { ...item, isDefault: false }
          )
        )
      );
      onFeedback(`"${updated.label}" dijadikan alamat pengiriman utama.`);
    } catch {
      onFeedback('Gagal mengatur alamat utama.', 'error');
    } finally {
      setBusyAddressId(null);
    }
  };

  const handleDelete = async (addr: UserAddressDTO) => {
    setBusyAddressId(addr.id);
    try {
      const res = await fetch(`/api/addresses/${encodeURIComponent(addr.id)}`, {
        method: 'DELETE',
      });

      const json = (await res.json()) as {
        error?: string;
        data?: { id: string; deleted: boolean; promotedDefaultId: string | null };
      };

      if (!res.ok || !json.data) {
        onFeedback(json.error ?? 'Gagal menghapus alamat.', 'error');
        return;
      }

      const promotedId = json.data.promotedDefaultId;
      setAddresses((prev) =>
        sortAddresses(
          prev
            .filter((item) => item.id !== addr.id)
            .map((item) =>
              promotedId && item.id === promotedId
                ? { ...item, isDefault: true }
                : item
            )
        )
      );

      if (editingId === addr.id) {
        resetForm();
      }
      onFeedback('Alamat berhasil dihapus.');
    } catch {
      onFeedback('Gagal menghapus alamat.', 'error');
    } finally {
      setBusyAddressId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Saved Addresses Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#1A241E]">
            Buku Alamat Tersimpan ({addresses.length})
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5 flex items-center gap-1.5">
            <LockPrivacyIcon className="w-3.5 h-3.5 text-[#97A87A]" />
            <span>
              Data alamat dan nomor kontak Anda dijaga kerahasiaannya dan hanya
              digunakan untuk keperluan pengiriman.
            </span>
          </p>
        </div>
      </div>

      {/* Saved Addresses List */}
      {addresses.length > 0 ? (
        <div className="border border-[#F3F4F6] rounded-3xl bg-white divide-y divide-[#F3F4F6] shadow-2xs overflow-hidden">
          {addresses.map((addr) => {
            const isBusy = busyAddressId === addr.id;
            return (
              <div
                key={addr.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FCFBF8] transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FCFBF8] text-[#1A241E] text-xs font-bold border border-[#E5E7EB]">
                      <MapPinIcon className="w-3 h-3 text-[#DB9558]" />
                      <span>{addr.label}</span>
                    </span>
                    {addr.isDefault && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1A241E] text-white text-[11px] font-bold">
                        <StarRatingIcon filled className="w-3 h-3 text-[#DB9558]" />
                        <span>Alamat Utama</span>
                      </span>
                    )}
                  </div>

                  <div className="font-bold text-sm sm:text-base text-[#1A241E]">
                    {addr.recipientName}{' '}
                    <span className="font-medium text-xs sm:text-sm text-[#6B7280]">
                      • {addr.phone}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                    {addr.address}
                  </p>
                  <p className="text-xs text-[#9CA3AF] font-medium">
                    {addr.cityName}, {addr.provinceName} {addr.postalCode}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleSetDefault(addr.id)}
                      className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] hover:border-[#1A241E] text-xs font-semibold text-[#4B5563] hover:text-[#1A241E] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Jadikan Utama
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => startEditing(addr)}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#4B5563] hover:text-[#1A241E] cursor-pointer disabled:opacity-50"
                  >
                    <EditPenIcon className="w-3.5 h-3.5" />
                    <span>Ubah</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete(addr)}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#EF4444] hover:text-[#DC2626] cursor-pointer disabled:opacity-50"
                  >
                    {isBusy ? (
                      <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <TrashDeleteIcon className="w-3.5 h-3.5" />
                    )}
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 rounded-3xl border border-dashed border-[#E5E7EB] bg-[#FCFBF8] text-center space-y-2">
          <MapPinIcon className="w-8 h-8 text-[#9CA3AF] mx-auto" />
          <p className="text-sm font-semibold text-[#1A241E]">
            Belum ada alamat pengiriman tersimpan
          </p>
          <p className="text-xs text-[#6B7280] max-w-md mx-auto">
            Tambahkan alamat kamar kos, apartemen, atau rumah Anda untuk
            menghitung ongkir kargo secara otomatis saat checkout.
          </p>
        </div>
      )}

      {/* Add / Edit Address Form */}
      <div className="border border-[#F3F4F6] rounded-3xl p-6 sm:p-8 bg-white space-y-5 shadow-2xs">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base sm:text-lg font-bold text-[#1A241E] flex items-center gap-2">
            <PlusIcon className="w-4 h-4 text-[#DB9558]" />
            <span>
              {editingId ? 'Perbarui Alamat Pengiriman' : 'Tambah Alamat Baru'}
            </span>
          </h3>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-[#6B7280] hover:text-[#1A241E] underline cursor-pointer"
            >
              Batal Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="addr-label"
                className="block text-xs sm:text-sm font-bold text-[#1A241E]"
              >
                Label Alamat <span className="text-red-500">*</span>
              </label>
              <input
                id="addr-label"
                type="text"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="Contoh: Kos / Apartemen"
                required
                className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="addr-recipient"
                className="block text-xs sm:text-sm font-bold text-[#1A241E]"
              >
                Nama Penerima <span className="text-red-500">*</span>
              </label>
              <input
                id="addr-recipient"
                type="text"
                value={form.recipientName}
                onChange={(e) =>
                  setForm({ ...form, recipientName: e.target.value })
                }
                placeholder="Nama lengkap penerima paket"
                required
                className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="addr-phone"
                className="block text-xs sm:text-sm font-bold text-[#1A241E]"
              >
                Nomor HP / WhatsApp <span className="text-red-500">*</span>
              </label>
              <input
                id="addr-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="081234567890"
                required
                className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="addr-postal"
                className="block text-xs sm:text-sm font-bold text-[#1A241E]"
              >
                Kode Pos (5 digit) <span className="text-red-500">*</span>
              </label>
              <input
                id="addr-postal"
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={form.postalCode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    postalCode: e.target.value.replace(/\D/g, ''),
                  })
                }
                placeholder="12150"
                required
                className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="addr-city"
                className="block text-xs sm:text-sm font-bold text-[#1A241E]"
              >
                Kota / Kabupaten Tujuan Kargo{' '}
                <span className="text-red-500">*</span>
              </label>
              <select
                id="addr-city"
                value={form.cityId}
                onChange={(e) => setForm({ ...form, cityId: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] cursor-pointer"
              >
                {SHIPPING_CITIES.map((city) => (
                  <option key={city.cityId} value={city.cityId}>
                    {city.cityName} — {city.provinceName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="addr-province"
                className="block text-xs sm:text-sm font-bold text-[#1A241E]"
              >
                Provinsi
              </label>
              <input
                id="addr-province"
                type="text"
                value={selectedCity.provinceName}
                readOnly
                disabled
                className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F3F4F6] text-[#6B7280] text-sm cursor-not-allowed"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="addr-street"
              className="block text-xs sm:text-sm font-bold text-[#1A241E]"
            >
              Alamat Lengkap &amp; Catatan Akses Kargo{' '}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              id="addr-street"
              rows={3}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Contoh: Jl. Senopati No. 42, Apartemen Bellezza Lt. 8 Unit 8B (Tersedia lift barang, loading dock 08:00-17:00)"
              required
              className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E]"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none pt-1">
            <button
              type="button"
              role="checkbox"
              aria-checked={form.isDefault}
              onClick={() =>
                setForm((prev) => ({ ...prev, isDefault: !prev.isDefault }))
              }
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                form.isDefault
                  ? 'bg-[#1A241E] border-[#1A241E] text-white'
                  : 'bg-white border-[#D1D5DB]'
              }`}
            >
              {form.isDefault && <CheckIcon className="w-3.5 h-3.5" />}
            </button>
            <span className="text-xs sm:text-sm font-medium text-[#4B5563]">
              Jadikan sebagai alamat pengiriman utama
            </span>
          </label>

          <div className="pt-2">
            <button
              type="submit"
              id="address-submit-btn"
              disabled={isSubmitting}
              className="py-3 px-8 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm transition-all shadow-xs cursor-pointer active:scale-95 inline-flex items-center gap-2"
            >
              {isSubmitting && <SpinnerIcon className="w-4 h-4 animate-spin" />}
              <span>
                {isSubmitting
                  ? 'Menyimpan Alamat...'
                  : editingId
                    ? 'Simpan Perubahan Alamat'
                    : 'Tambah Alamat'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
