'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircleIcon,
  KeyIcon,
  LockPrivacyIcon,
  MailIcon,
  ShieldPlainIcon,
  ShieldWarrantyIcon,
  SpinnerIcon,
} from '@/components/ui/RumaIcons';
import type { UserProfileDTO } from '@/types/account';

interface ProfileTabProps {
  profile: UserProfileDTO;
  onProfileUpdated: (updated: UserProfileDTO) => void;
  onFeedback: (message: string, variant?: 'success' | 'error') => void;
}

function splitFullName(fullName: string): { first: string; last: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first: '', last: '' };
  if (parts.length === 1) return { first: parts[0], last: '' };
  return {
    first: parts[0],
    last: parts.slice(1).join(' '),
  };
}

export function ProfileTab({
  profile,
  onProfileUpdated,
  onFeedback,
}: ProfileTabProps) {
  const router = useRouter();
  const initialNames = splitFullName(profile.fullName);

  const [firstName, setFirstName] = useState(initialNames.first);
  const [lastName, setLastName] = useState(initialNames.last);
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [isSaving, setIsSaving] = useState(false);

  const [isSendingReset, setIsSendingReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const initials = (profile.fullName || profile.email || 'R')
    .charAt(0)
    .toUpperCase();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const nextFullName = [firstName.trim(), lastName.trim()]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ');
    const nextPhone = phone.trim();
    const initialPhone = (profile.phone ?? '').trim();

    // Send only fields that were filled or modified so editing `full_name`
    // while `phone` is still empty never triggers phone `min(8)` validation.
    const payload: { full_name?: string; phone?: string } = {};

    if (nextFullName !== profile.fullName.trim()) {
      if (nextFullName.length < 2) {
        onFeedback('Nama lengkap minimal 2 karakter.', 'error');
        return;
      }
      payload.full_name = nextFullName;
    }

    if (nextPhone !== initialPhone) {
      if (nextPhone.length === 0) {
        onFeedback(
          'Nomor telepon yang sudah terdaftar tidak boleh dikosongkan.',
          'error'
        );
        return;
      }
      if (nextPhone.length < 8) {
        onFeedback('Nomor telepon minimal 8 digit.', 'error');
        return;
      }
      payload.phone = nextPhone;
    }

    if (Object.keys(payload).length === 0) {
      onFeedback('Belum ada perubahan data profil untuk disimpan.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as {
        error?: string;
        data?: UserProfileDTO;
      };

      if (!res.ok || !json.data) {
        onFeedback(json.error ?? 'Gagal memperbarui informasi profil.', 'error');
        return;
      }

      onProfileUpdated(json.data);
      const updatedSplit = splitFullName(json.data.fullName);
      setFirstName(updatedSplit.first);
      setLastName(updatedSplit.last);
      setPhone(json.data.phone ?? '');
      onFeedback('Informasi pribadi berhasil diperbarui.');
      router.refresh();
    } catch {
      onFeedback('Koneksi terganggu saat menyimpan profil.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRequestPasswordReset = async () => {
    if (!profile.email) return;
    setIsSendingReset(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: profile.email }),
      });

      if (!res.ok) {
        const json = (await res.json()) as { error?: string };
        onFeedback(
          json.error ?? 'Gagal mengirim tautan pembaruan kata sandi.',
          'error'
        );
        return;
      }

      setResetSent(true);
      onFeedback(
        'Tautan pembaruan kata sandi aman telah dikirim ke email Anda.'
      );
    } catch {
      onFeedback('Koneksi terganggu saat meminta tautan kata sandi.', 'error');
    } finally {
      setIsSendingReset(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Avatar & Role Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#F3F4F6]">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#1A241E] text-white text-2xl sm:text-3xl font-extrabold flex items-center justify-center shadow-xs border-4 border-[#FAFAF7] shrink-0">
            {initials}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-[#1A241E]">
                {profile.fullName || 'Anggota RUMA'}
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  profile.role === 'admin'
                    ? 'bg-[#FCF9EA] border border-[#FDE68A] text-[#DB9558]'
                    : 'bg-[#F3F4F6] text-[#1A241E]'
                }`}
              >
                {profile.role === 'admin' ? 'Administrator' : 'Pelanggan RUMA'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6B7280] flex items-center gap-1.5">
              <MailIcon className="w-3.5 h-3.5 text-[#9CA3AF]" />
              <span>{profile.email}</span>
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#047857] bg-[#ECFDF5] px-2.5 py-0.5 rounded-full">
              <ShieldWarrantyIcon className="w-3.5 h-3.5 text-[#97A87A]" />
              <span>Kontak Terlindungi</span>
            </div>
          </div>
        </div>

        {profile.role === 'admin' && (
          <Link
            href="/admin/shipments"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-bold transition-colors self-start sm:self-auto"
          >
            <ShieldPlainIcon className="w-3.5 h-3.5 text-[#DB9558]" />
            <span>Buka Panel Admin</span>
          </Link>
        )}
      </div>

      {/* Personal Information Form */}
      <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label
              htmlFor="account-first-name"
              className="block text-sm font-semibold text-[#1A241E]"
            >
              Nama Depan <span className="text-red-500">*</span>
            </label>
            <input
              id="account-first-name"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Contoh: Arrizar"
              required
              className="w-full px-5 py-3.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="account-last-name"
              className="block text-sm font-semibold text-[#1A241E]"
            >
              Nama Belakang
            </label>
            <input
              id="account-last-name"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Contoh: Rizky"
              className="w-full px-5 py-3.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="account-email"
            className="block text-sm font-semibold text-[#1A241E]"
          >
            Alamat Email Akun
          </label>
          <input
            id="account-email"
            type="email"
            value={profile.email}
            readOnly
            disabled
            className="w-full px-5 py-3.5 rounded-full border border-[#E5E7EB] bg-[#F3F4F6] text-[#6B7280] text-sm cursor-not-allowed"
          />
          <p className="text-[11px] text-[#9CA3AF] px-2">
            Email ini terhubung langsung dengan akun RUMA Anda untuk keamanan
            akses.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="account-phone"
              className="block text-sm font-semibold text-[#1A241E]"
            >
              Nomor Telepon / WhatsApp Aktif
            </label>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#97A87A] font-semibold">
              <LockPrivacyIcon className="w-3 h-3" />
              <span>Dijaga kerahasiaannya</span>
            </span>
          </div>
          <input
            id="account-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0812-3456-7890 (opsional saat baru mendaftar)"
            className="w-full px-5 py-3.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            id="profile-save-btn"
            disabled={isSaving}
            className="py-3.5 px-9 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 disabled:opacity-60 text-white font-semibold text-sm transition-all shadow-xs hover:shadow-md active:scale-95 cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {isSaving && <SpinnerIcon className="w-4 h-4 animate-spin" />}
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
          </button>
        </div>
      </form>

      {/* Password & Account Security Box */}
      <div className="max-w-2xl rounded-3xl border border-[#F3F4F6] bg-[#FCFBF8] p-6 sm:p-7 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center text-[#DB9558] shrink-0">
            <KeyIcon className="w-5 h-5" />
          </div>
          <div className="space-y-1 flex-1">
            <h3 className="text-sm sm:text-base font-bold text-[#1A241E]">
              Keamanan Kata Sandi
            </h3>
            <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
              Demi keamanan akun, perubahan kata sandi dilakukan melalui tautan
              verifikasi resmi ke alamat email terdaftar Anda.
            </p>
          </div>
        </div>

        {resetSent ? (
          <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857] text-xs sm:text-sm font-medium flex items-center gap-2.5">
            <CheckCircleIcon className="w-4 h-4 text-[#047857] shrink-0" />
            <span>
              Tautan pemulihan telah dikirim ke{' '}
              <strong>{profile.email}</strong>. Silakan cek kotak masuk Anda.
            </span>
          </div>
        ) : (
          <button
            type="button"
            disabled={isSendingReset}
            onClick={() => void handleRequestPasswordReset()}
            className="px-6 py-2.5 rounded-full bg-white hover:bg-[#FAFAF7] border border-[#E5E7EB] text-xs sm:text-sm font-semibold text-[#1A241E] transition-colors cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
          >
            {isSendingReset && <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />}
            <span>Kirim Tautan Ubah Kata Sandi</span>
          </button>
        )}
      </div>
    </div>
  );
}
