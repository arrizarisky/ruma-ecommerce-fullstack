'use client';

import { useState, type FormEvent } from 'react';
import {
  Check,
  Loader2,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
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
          ? 'Alamat pengiriman berhasil diperbarui & dienkripsi ulang.'
          : 'Alamat pengiriman baru berhasil disimpan & dienkripsi.'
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
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">
            Buku Alamat Tersimpan ({addresses.length})
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#7A907C]" />
            <span>
              Alamat lengkap &amp; nomor penerima dilindungi enkripsi AES-256-GCM
              di database.
            </span>
          </p>
        </div>
      </div>

      {/* Saved Addresses List */}
      {addresses.length > 0 ? (
        <div className="border border-gray-200/80 rounded-3xl bg-white divide-y divide-gray-100 shadow-2xs overflow-hidden">
          {addresses.map((addr) => {
            const isBusy = busyAddressId === addr.id;
            return (
              <div
                key={addr.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F6F7F9] text-gray-800 text-xs font-bold border border-gray-200">
                      <MapPin className="w-3 h-3 text-[#C27A62]" />
                      <span>{addr.label}</span>
                    </span>
                    {addr.isDefault && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1E3A2B] text-white text-[11px] font-bold">
                        <Star className="w-3 h-3 fill-[#FAB836] text-[#FAB836]" />
                        <span>Alamat Utama</span>
                      </span>
                    )}
                  </div>

                  <div className="font-bold text-sm sm:text-base text-gray-900">
                    {addr.recipientName}{' '}
                    <span className="font-medium text-xs sm:text-sm text-gray-500">
                      • {addr.phone}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {addr.address}
                  </p>
                  <p className="text-xs text-gray-400 font-medium">
                    {addr.cityName}, {addr.provinceName} {addr.postalCode}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleSetDefault(addr.id)}
                      className="px-3.5 py-1.5 rounded-full border border-gray-200 hover:border-[#1E3A2B] text-xs font-semibold text-gray-700 hover:text-[#1E3A2B] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Jadikan Utama
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => startEditing(addr)}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-gray-700 hover:text-[#1E3A2B] cursor-pointer disabled:opacity-50"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Ubah</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete(addr)}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#EF4444] hover:text-[#DC2626] cursor-pointer disabled:opacity-50"
                  >
                    {isBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 rounded-3xl border border-dashed border-gray-200 bg-[#F7F8FA] text-center space-y-2">
          <MapPin className="w-8 h-8 text-gray-400 mx-auto" />
          <p className="text-sm font-semibold text-gray-800">
            Belum ada alamat pengiriman tersimpan
          </p>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Tambahkan alamat kamar kos, apartemen, atau rumah Anda untuk
            menghitung ongkir kargo secara otomatis saat checkout.
          </p>
        </div>
      )}

      {/* Add / Edit Address Form */}
      <div className="border border-gray-200/80 rounded-3xl p-6 sm:p-8 bg-white space-y-5 shadow-2xs">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#1E3A2B]" />
            <span>
              {editingId ? 'Perbarui Alamat Pengiriman' : 'Tambah Alamat Baru'}
            </span>
          </h3>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-gray-500 hover:text-gray-900 underline cursor-pointer"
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
                className="block text-xs sm:text-sm font-bold text-gray-800"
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
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="addr-recipient"
                className="block text-xs sm:text-sm font-bold text-gray-800"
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
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="addr-phone"
                className="block text-xs sm:text-sm font-bold text-gray-800"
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
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="addr-postal"
                className="block text-xs sm:text-sm font-bold text-gray-800"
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
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="addr-city"
                className="block text-xs sm:text-sm font-bold text-gray-800"
              >
                Kota / Kabupaten Tujuan Kargo{' '}
                <span className="text-red-500">*</span>
              </label>
              <select
                id="addr-city"
                value={form.cityId}
                onChange={(e) => setForm({ ...form, cityId: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white text-gray-900 text-sm focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] cursor-pointer"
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
                className="block text-xs sm:text-sm font-bold text-gray-800"
              >
                Provinsi
              </label>
              <input
                id="addr-province"
                type="text"
                value={selectedCity.provinceName}
                readOnly
                disabled
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-gray-50 text-gray-500 text-sm cursor-not-allowed"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="addr-street"
              className="block text-xs sm:text-sm font-bold text-gray-800"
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
              className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B]"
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
                  ? 'bg-[#1E3A2B] border-[#1E3A2B] text-white'
                  : 'bg-white border-gray-300'
              }`}
            >
              {form.isDefault && <Check className="w-3.5 h-3.5 stroke-3" />}
            </button>
            <span className="text-xs sm:text-sm font-medium text-gray-700">
              Jadikan sebagai alamat pengiriman utama
            </span>
          </label>

          <div className="pt-2">
            <button
              type="submit"
              id="address-submit-btn"
              disabled={isSubmitting}
              className="py-3 px-8 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] disabled:opacity-60 text-white font-semibold text-xs sm:text-sm transition-all shadow-xs cursor-pointer active:scale-95 inline-flex items-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isSubmitting
                  ? 'Mengenkripsi & Menyimpan...'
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
