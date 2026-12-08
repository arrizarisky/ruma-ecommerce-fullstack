'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertInfoIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  EyeOffIcon,
  EyeQuickViewIcon,
  ShieldWarrantyIcon,
  SparkleBadgeIcon,
  TruckDeliveryIcon,
} from '@/components/ui/RumaIcons';
import {
  AUTHENTICATED_HOME_PATH,
  sanitizeNextPath,
} from '@/lib/validators/auth';

interface RegisterFormProps {
  nextPath?: string | null;
}

export function RegisterForm({ nextPath }: RegisterFormProps) {
  const router = useRouter();
  const safeNext = sanitizeNextPath(nextPath, AUTHENTICATED_HOME_PATH);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [subscribePromo, setSubscribePromo] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmationMsg, setConfirmationMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordStrength = useMemo(() => {
    if (!password) return { level: 0, label: '', color: 'bg-[#E5E7EB]' };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8 && /[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) return { level: 1, label: 'Lemah', color: 'bg-amber-500' };
    if (score === 2)
      return { level: 2, label: 'Sedang', color: 'bg-[#DB9558]' };
    return { level: 3, label: 'Kuat', color: 'bg-[#97A87A]' };
  }, [password]);

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setConfirmationMsg(null);

    if (!firstName.trim() || !lastName.trim()) {
      setErrorMsg('Mohon lengkapi nama depan dan nama belakang Anda.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Mohon masukkan alamat email yang valid.');
      return;
    }

    if (!phone.trim() || phone.trim().length < 8) {
      setErrorMsg(
        'Mohon masukkan nomor telepon aktif untuk keperluan pengiriman kargo.'
      );
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal terdiri dari 6 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg(
        'Konfirmasi kata sandi tidak cocok. Silakan periksa kembali.'
      );
      return;
    }

    if (!acceptTerms) {
      setErrorMsg(
        'Mohon setujui Syarat & Ketentuan serta Kebijakan Privasi Ruma. untuk melanjutkan.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          subscribePromo,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        requiresEmailConfirmation?: boolean;
        message?: string;
      };

      if (!response.ok) {
        setErrorMsg(
          data.error ?? 'Gagal membuat akun. Periksa kembali data Anda.'
        );
        return;
      }

      if (data.requiresEmailConfirmation) {
        setConfirmationMsg(
          data.message ??
            'Pendaftaran berhasil. Silakan periksa email Anda untuk mengonfirmasi akun.'
        );
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch {
      setErrorMsg('Koneksi terganggu. Silakan coba beberapa saat lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const loginHref = nextPath
    ? `/login?next=${encodeURIComponent(safeNext)}`
    : '/login';

  return (
    <div className="bg-[#FAFAF7] text-[#1A241E] flex flex-col">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[#F3F4F6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-3 text-[#6B7280]">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-semibold text-[#4B5563] hover:text-[#1A241E] transition-colors"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </Link>
            <span className="text-[#D1D5DB]">|</span>
            <nav
              className="hidden sm:flex items-center gap-2"
              aria-label="Breadcrumb"
            >
              <Link href="/" className="hover:text-[#1A241E] transition-colors">
                Beranda
              </Link>
              <span className="text-[#D1D5DB]">/</span>
              <span className="font-semibold text-[#DB9558]">Daftar Akun</span>
            </nav>
          </div>

          <div className="text-xs sm:text-sm text-[#6B7280]">
            Sudah punya akun?{' '}
            <Link
              href={loginHref}
              className="font-bold text-[#1A241E] hover:text-[#DB9558] hover:underline underline-offset-4 transition-colors"
            >
              Masuk di sini
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* LEFT EDITORIAL VISUAL PANEL */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="bg-[#FCFBF8] p-3 sm:p-4 rounded-3xl border border-[#F3F4F6] flex-1 flex flex-col">
              <div className="relative rounded-2xl overflow-hidden flex-1 min-h-[300px] sm:min-h-[380px] lg:min-h-[660px] bg-[#F3F4F6]">
                <Image
                  src="/images/auth-ruma-interior.webp"
                  alt="Inspirasi furnitur multifungsi kayu oak Ruma"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#1A241E]/92 via-[#1A241E]/30 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white space-y-4">
                  <div className="font-brand font-black text-2xl sm:text-3xl tracking-tight leading-none">
                    Ruma<span className="text-[#DB9558]">.</span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl sm:text-2xl font-bold leading-snug tracking-tight text-white">
                      Mulai Rancang Hunian Kompak Impian Anda.
                    </h2>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-md">
                      Buat akun gratis untuk menyimpan kombinasi furnitur
                      favorit, menyusun tata letak 2D, dan nikmati penawaran
                      khusus anggota baru.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/15 space-y-2.5 text-xs sm:text-sm text-white/90">
                    <div className="flex items-center justify-between">
                      <span className="text-white/75">
                        Diskon Pesanan Pertama
                      </span>
                      <span className="font-bold text-[#DB9558]">
                        25% OFF • Kode RUMA25
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white/75">Layanan Anggota</span>
                      <span className="font-semibold text-white">
                        Simpan Moodboard &amp; Alamat
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT REGISTER FORM PANEL */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="bg-white rounded-3xl border border-[#F3F4F6] p-6 sm:p-10 lg:p-12 shadow-xs flex-1 flex flex-col justify-between">
              <div className="space-y-8">
                {/* Segmented Mode Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#F3F4F6]">
                  <div className="inline-flex items-center bg-[#FCFBF8] p-1 rounded-full border border-[#F3F4F6]">
                    <Link
                      href={loginHref}
                      id="register-tab-login"
                      className="px-6 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#4B5563] hover:text-[#1A241E] transition-all"
                    >
                      Masuk
                    </Link>
                    <button
                      type="button"
                      id="register-tab-register"
                      className="px-6 py-2 rounded-full text-xs sm:text-sm font-bold bg-[#1A241E] text-white shadow-xs transition-all cursor-pointer"
                    >
                      Daftar Akun
                    </button>
                  </div>

                  <span className="text-xs text-[#9CA3AF] font-medium">
                    Pendaftaran Gratis
                  </span>
                </div>

                {/* Headline & Intro */}
                <div className="space-y-2.5">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1A241E] tracking-tight leading-tight">
                    Buat Akun Ruma. Baru
                  </h1>
                  <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed max-w-xl">
                    Lengkapi data singkat di bawah ini untuk bergabung dan klaim
                    voucher potongan 25% untuk pembelian pertama Anda.
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-4 rounded-2xl bg-red-50/80 border border-red-200/80 text-red-700 text-xs sm:text-sm font-medium flex items-start gap-3"
                  >
                    <AlertInfoIcon className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {confirmationMsg ? (
                  <div className="p-6 rounded-2xl bg-[#ECFDF5] border border-[#D1FAE5] space-y-4">
                    <div className="flex items-start gap-3">
                      <CheckCircleIcon className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <div className="text-sm font-bold text-[#1A241E]">
                          Periksa Email Anda
                        </div>
                        <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                          {confirmationMsg}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={loginHref}
                      className="inline-flex items-center gap-2 py-2.5 px-6 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs sm:text-sm transition-colors"
                    >
                      <span>Lanjut ke Halaman Masuk</span>
                      <ArrowRightIcon className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* First Name & Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label
                          htmlFor="register-first-name"
                          className="block text-sm font-semibold text-[#1A241E]"
                        >
                          Nama Depan <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="register-first-name"
                          type="text"
                          autoComplete="given-name"
                          value={firstName}
                          onChange={(e) => {
                            setFirstName(e.target.value);
                            if (errorMsg) setErrorMsg(null);
                          }}
                          placeholder="Contoh: Nadya"
                          required
                          className="w-full px-5 py-3.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm sm:text-base placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="register-last-name"
                          className="block text-sm font-semibold text-[#1A241E]"
                        >
                          Nama Belakang <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="register-last-name"
                          type="text"
                          autoComplete="family-name"
                          value={lastName}
                          onChange={(e) => {
                            setLastName(e.target.value);
                            if (errorMsg) setErrorMsg(null);
                          }}
                          placeholder="Contoh: Pratama"
                          required
                          className="w-full px-5 py-3.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm sm:text-base placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
                        />
                      </div>
                    </div>

                    {/* Email & Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label
                          htmlFor="register-email"
                          className="block text-sm font-semibold text-[#1A241E]"
                        >
                          Alamat Email <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="register-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errorMsg) setErrorMsg(null);
                          }}
                          placeholder="nama@email.com"
                          required
                          className="w-full px-5 py-3.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm sm:text-base placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="register-phone"
                          className="block text-sm font-semibold text-[#1A241E]"
                        >
                          Nomor Telepon / WhatsApp{' '}
                          <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="register-phone"
                          type="tel"
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (errorMsg) setErrorMsg(null);
                          }}
                          placeholder="0812-3456-7890"
                          required
                          className="w-full px-5 py-3.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm sm:text-base placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
                        />
                      </div>
                    </div>

                    {/* Password & Confirm Password */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label
                          htmlFor="register-password"
                          className="block text-sm font-semibold text-[#1A241E]"
                        >
                          Kata Sandi <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="register-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (errorMsg) setErrorMsg(null);
                            }}
                            placeholder="Minimal 6 karakter"
                            required
                            className="w-full pl-5 pr-12 py-3.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm sm:text-base placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 text-[#9CA3AF] hover:text-[#1A241E] transition-colors cursor-pointer"
                            aria-label={
                              showPassword
                                ? 'Sembunyikan kata sandi'
                                : 'Lihat kata sandi'
                            }
                          >
                            {showPassword ? (
                              <EyeOffIcon className="w-4 h-4" />
                            ) : (
                              <EyeQuickViewIcon className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {password.length > 0 && (
                          <div className="px-2 pt-1 space-y-1">
                            <div className="grid grid-cols-3 gap-1.5">
                              {[1, 2, 3].map((step) => (
                                <div
                                  key={step}
                                  className={`h-1 rounded-full transition-colors ${
                                    passwordStrength.level >= step
                                      ? passwordStrength.color
                                      : 'bg-[#E5E7EB]'
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="text-[11px] text-[#6B7280]">
                              Kekuatan sandi:{' '}
                              <span className="font-semibold text-[#1A241E]">
                                {passwordStrength.label}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="register-confirm-password"
                          className="block text-sm font-semibold text-[#1A241E]"
                        >
                          Konfirmasi Kata Sandi{' '}
                          <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="register-confirm-password"
                            type={showConfirmPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              if (errorMsg) setErrorMsg(null);
                            }}
                            placeholder="Ulangi kata sandi"
                            required
                            className={`w-full pl-5 pr-12 py-3.5 rounded-full border bg-[#F9FAFB] text-[#1A241E] text-sm sm:text-base placeholder:text-[#9CA3AF] focus:outline-none focus:ring-1 transition-all shadow-2xs ${
                              confirmPassword.length > 0 && !passwordsMatch
                                ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                                : 'border-[#E5E7EB] focus:border-[#1A241E] focus:ring-[#1A241E]'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 text-[#9CA3AF] hover:text-[#1A241E] transition-colors cursor-pointer"
                            aria-label={
                              showConfirmPassword
                                ? 'Sembunyikan konfirmasi sandi'
                                : 'Lihat konfirmasi sandi'
                            }
                          >
                            {showConfirmPassword ? (
                              <EyeOffIcon className="w-4 h-4" />
                            ) : (
                              <EyeQuickViewIcon className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {confirmPassword.length > 0 && (
                          <div
                            className={`px-2 pt-0.5 text-[11px] font-medium ${
                              passwordsMatch ? 'text-[#047857]' : 'text-red-600'
                            }`}
                          >
                            {passwordsMatch
                              ? 'Kata sandi cocok.'
                              : 'Kata sandi belum cocok.'}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Consent & Promo Checkboxes */}
                    <div className="space-y-3 pt-2">
                      <label className="flex items-start gap-3 cursor-pointer select-none group">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={acceptTerms}
                          onClick={() => setAcceptTerms((prev) => !prev)}
                          className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                            acceptTerms
                              ? 'bg-[#1A241E] border-[#1A241E] text-white'
                              : 'bg-white border-[#D1D5DB] group-hover:border-[#1A241E]'
                          }`}
                        >
                          {acceptTerms && (
                            <CheckIcon className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <span className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                          Saya menyetujui{' '}
                          <span className="font-semibold text-[#1A241E]">
                            Syarat &amp; Ketentuan
                          </span>{' '}
                          serta{' '}
                          <span className="font-semibold text-[#1A241E]">
                            Kebijakan Privasi
                          </span>{' '}
                          Ruma.
                        </span>
                      </label>

                      <label className="flex items-start gap-3 cursor-pointer select-none group">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={subscribePromo}
                          onClick={() => setSubscribePromo((prev) => !prev)}
                          className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                            subscribePromo
                              ? 'bg-[#1A241E] border-[#1A241E] text-white'
                              : 'bg-white border-[#D1D5DB] group-hover:border-[#1A241E]'
                          }`}
                        >
                          {subscribePromo && (
                            <CheckIcon className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <span className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                          Kirimkan inspirasi penataan ruang kompak dan informasi
                          voucher eksklusif ke email saya.
                        </span>
                      </label>
                    </div>

                    {/* Primary Submit CTA */}
                    <div className="pt-3">
                      <button
                        type="submit"
                        id="register-submit-btn"
                        disabled={isSubmitting}
                        className="w-full py-3.5 sm:py-4 px-8 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 disabled:opacity-60 text-white font-semibold text-sm sm:text-base transition-all shadow-xs hover:shadow-md active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2.5"
                      >
                        <span>
                          {isSubmitting
                            ? 'Membuat Akun...'
                            : 'Buat Akun Sekarang'}
                        </span>
                        {!isSubmitting && <ArrowRightIcon className="w-4 h-4" />}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Bottom Switch Link */}
              <div className="mt-10 pt-6 border-t border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#6B7280]">
                <span>Sudah memiliki akun Ruma.?</span>
                <Link
                  href={loginHref}
                  className="inline-flex items-center gap-1.5 font-bold text-[#1A241E] hover:text-[#DB9558] hover:underline underline-offset-4 self-start sm:self-auto transition-colors"
                >
                  <span>Masuk ke Akun Anda</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Trust Strip */}
        <div className="mt-14 sm:mt-20 pt-10 border-t border-[#F3F4F6]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-10">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center shrink-0 text-[#DB9558]">
                <ShieldWarrantyIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#1A241E]">
                  Privasi &amp; Data Terjaga
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] mt-1 leading-relaxed">
                  Data alamat, nomor kontak, dan transaksi Anda dilindungi
                  sepenuhnya.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] border border-[#D1FAE5] flex items-center justify-center shrink-0 text-[#97A87A]">
                <SparkleBadgeIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#1A241E]">
                  Diskon Member Baru 25%
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] mt-1 leading-relaxed">
                  Gunakan kode RUMA25 setelah pendaftaran untuk potongan pesanan
                  perdana.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center shrink-0 text-[#DB9558]">
                <TruckDeliveryIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#1A241E]">
                  Pantau Kargo Real-Time
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] mt-1 leading-relaxed">
                  Lacak setiap koli pengiriman furnitur hingga tiba di depan
                  pintu hunian Anda.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
