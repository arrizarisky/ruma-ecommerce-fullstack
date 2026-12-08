'use client';

import { useState, type FormEvent } from 'react';
import { CloseIcon, LockPrivacyIcon, SpinnerIcon } from '@/components/ui/RumaIcons';
import {
  findShippingCityById,
  SHIPPING_CITIES,
} from '@/lib/constants/cities';
import type { UserAddressDTO } from '@/types/account';

interface CheckoutAddressQuickFormProps {
  isFirstAddress: boolean;
  onCancel?: () => void;
  onCreated: (address: UserAddressDTO) => void;
}

const DEFAULT_CITY = SHIPPING_CITIES[0];

export function CheckoutAddressQuickForm({
  isFirstAddress,
  onCancel,
  onCreated,
}: CheckoutAddressQuickFormProps) {
  const [label, setLabel] = useState('Kos / Apartemen');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [cityId, setCityId] = useState(DEFAULT_CITY.cityId);
  const [postalCode, setPostalCode] = useState('');
  const [address, setAddress] = useState('');
  const [isDefault, setIsDefault] = useState(isFirstAddress);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCity = findShippingCityById(cityId) ?? DEFAULT_CITY;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: label.trim(),
          recipient_name: recipientName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city_id: selectedCity.cityId,
          city_name: selectedCity.cityName,
          province_name: selectedCity.provinceName,
          postal_code: postalCode.trim(),
          is_default: isFirstAddress ? true : isDefault,
        }),
      });

      const json = (await res.json()) as {
        error?: string;
        data?: UserAddressDTO;
      };

      if (!res.ok || !json.data) {
        setError(json.error ?? 'Gagal menyimpan alamat pengiriman.');
        return;
      }

      onCreated(json.data);
    } catch {
      setError('Koneksi terganggu saat menyimpan alamat.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="p-5 sm:p-6 rounded-2xl border border-[#FDE68A] bg-[#FCFBF8] space-y-4 animate-in fade-in duration-200"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#1A241E]">
            Tambah Alamat Pengiriman Baru
          </h3>
          <p className="text-[11px] text-[#6B7280] flex items-center gap-1 mt-0.5">
            <LockPrivacyIcon className="w-3 h-3 text-[#97A87A]" />
            <span>
              Data alamat dan nomor kontak Anda dijaga kerahasiaannya dan hanya
              digunakan untuk pengiriman.
            </span>
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup form alamat"
            className="w-8 h-8 rounded-full bg-white border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] hover:text-[#1A241E] cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label
            htmlFor="quick-addr-label"
            className="block text-xs font-semibold text-[#1A241E] mb-1"
          >
            Label Alamat
          </label>
          <input
            id="quick-addr-label"
            type="text"
            required
            minLength={2}
            maxLength={40}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Rumah / Apartemen Studio"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs sm:text-sm text-[#1A241E] focus:outline-hidden focus:border-[#1A241E]"
          />
        </div>

        <div>
          <label
            htmlFor="quick-addr-recipient"
            className="block text-xs font-semibold text-[#1A241E] mb-1"
          >
            Nama Penerima
          </label>
          <input
            id="quick-addr-recipient"
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={recipientName}
            onChange={(e) => setRecipientName(e.target.value)}
            placeholder="Nama lengkap penerima"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs sm:text-sm text-[#1A241E] focus:outline-hidden focus:border-[#1A241E]"
          />
        </div>

        <div>
          <label
            htmlFor="quick-addr-phone"
            className="block text-xs font-semibold text-[#1A241E] mb-1"
          >
            Nomor HP / WhatsApp
          </label>
          <input
            id="quick-addr-phone"
            type="tel"
            required
            minLength={8}
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="081234567890"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs sm:text-sm text-[#1A241E] focus:outline-hidden focus:border-[#1A241E]"
          />
        </div>

        <div>
          <label
            htmlFor="quick-addr-postal"
            className="block text-xs font-semibold text-[#1A241E] mb-1"
          >
            Kode Pos (5 Digit)
          </label>
          <input
            id="quick-addr-postal"
            type="text"
            required
            pattern="\d{5}"
            maxLength={5}
            value={postalCode}
            onChange={(e) =>
              setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 5))
            }
            placeholder="12190"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs sm:text-sm text-[#1A241E] focus:outline-hidden focus:border-[#1A241E]"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="quick-addr-city"
            className="block text-xs font-semibold text-[#1A241E] mb-1"
          >
            Kota / Kabupaten Tujuan Kargo
          </label>
          <select
            id="quick-addr-city"
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs sm:text-sm text-[#1A241E] focus:outline-hidden focus:border-[#1A241E]"
          >
            {SHIPPING_CITIES.map((city) => (
              <option key={city.cityId} value={city.cityId}>
                {city.cityName} — {city.provinceName}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="quick-addr-street"
            className="block text-xs font-semibold text-[#1A241E] mb-1"
          >
            Alamat Lengkap (Jalan, Nomor, Lantai / Akses Lift Barang)
          </label>
          <textarea
            id="quick-addr-street"
            rows={2}
            required
            minLength={10}
            maxLength={500}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Jl. Senopati No. 42, Kebayoran Baru, Gedung A Lt. 5"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] text-xs sm:text-sm text-[#1A241E] focus:outline-hidden focus:border-[#1A241E]"
          />
        </div>
      </div>

      {!isFirstAddress && (
        <label className="inline-flex items-center gap-2 text-xs text-[#4B5563] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
            className="rounded border-[#D1D5DB] text-[#1A241E] accent-[#1A241E]"
          />
          <span>Jadikan alamat pengiriman utama</span>
        </label>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-full border border-[#E5E7EB] bg-white text-xs font-semibold text-[#4B5563] hover:bg-[#FAFAF7] cursor-pointer"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          id="quick-addr-submit-btn"
          disabled={isSubmitting}
          className="px-5 py-2 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          {isSubmitting && <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />}
          <span>Simpan &amp; Gunakan Alamat</span>
        </button>
      </div>
    </form>
  );
}
