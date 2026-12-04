'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
} from 'lucide-react';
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#1E3A2B] text-white text-2xl sm:text-3xl font-extrabold flex items-center justify-center shadow-xs border-4 border-[#F7F8FA] shrink-0">
            {initials}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                {profile.fullName || 'Anggota RUMA'}
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  profile.role === 'admin'
                    ? 'bg-[#FAB836]/25 text-[#1E3A2B]'
                    : 'bg-[#1E3A2B]/10 text-[#1E3A2B]'
                }`}
              >
                {profile.role === 'admin' ? 'Administrator' : 'Pelanggan RUMA'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gray-400" />
              <span>{profile.email}</span>
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Nomor Telepon Terenkripsi AES-256-GCM</span>
            </div>
          </div>
        </div>

        {profile.role === 'admin' && (
          <Link
            href="/admin/shipments"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-bold transition-colors self-start sm:self-auto"
          >
            <Shield className="w-3.5 h-3.5 text-[#FAB836]" />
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
              className="block text-sm font-semibold text-gray-900"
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
              className="w-full px-5 py-3.5 rounded-full border border-gray-200 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] transition-all shadow-2xs"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="account-last-name"
              className="block text-sm font-semibold text-gray-900"
            >
              Nama Belakang
            </label>
            <input
              id="account-last-name"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Contoh: Rizky"
              className="w-full px-5 py-3.5 rounded-full border border-gray-200 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] transition-all shadow-2xs"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="account-email"
            className="block text-sm font-semibold text-gray-900"
          >
            Alamat Email Akun
          </label>
          <input
            id="account-email"
            type="email"
            value={profile.email}
            readOnly
            disabled
            className="w-full px-5 py-3.5 rounded-full border border-gray-200 bg-gray-50 text-gray-500 text-sm cursor-not-allowed"
          />
          <p className="text-[11px] text-gray-400 px-2">
            Email terikat pada sesi autentikasi Supabase HttpOnly Cookie.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="account-phone"
              className="block text-sm font-semibold text-gray-900"
            >
              Nomor Telepon / WhatsApp Aktif
            </label>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#7A907C] font-semibold">
              <Lock className="w-3 h-3" />
              <span>Disimpan terenkripsi</span>
            </span>
          </div>
          <input
            id="account-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0812-3456-7890 (opsional saat baru mendaftar)"
            className="w-full px-5 py-3.5 rounded-full border border-gray-200 bg-white text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] transition-all shadow-2xs"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            id="profile-save-btn"
            disabled={isSaving}
            className="py-3.5 px-9 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] disabled:opacity-60 text-white font-semibold text-sm transition-all shadow-xs hover:shadow-md active:scale-95 cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
          </button>
        </div>
      </form>

      {/* Password & Account Security Box */}
      <div className="max-w-2xl rounded-3xl border border-gray-200/80 bg-[#F7F8FA] p-6 sm:p-7 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-white border border-gray-200 flex items-center justify-center text-[#1E3A2B] shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div className="space-y-1 flex-1">
            <h3 className="text-sm sm:text-base font-bold text-gray-900">
              Keamanan Kata Sandi
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
              Demi keamanan akun, perubahan kata sandi dilakukan melalui tautan
              verifikasi resmi ke alamat email terdaftar Anda.
            </p>
          </div>
        </div>

        {resetSent ? (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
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
            className="px-6 py-2.5 rounded-full bg-white hover:bg-gray-100 border border-gray-200 text-xs sm:text-sm font-semibold text-gray-800 transition-colors cursor-pointer inline-flex items-center gap-2 disabled:opacity-60"
          >
            {isSendingReset && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Kirim Tautan Ubah Kata Sandi</span>
          </button>
        )}
      </div>
    </div>
  );
}
