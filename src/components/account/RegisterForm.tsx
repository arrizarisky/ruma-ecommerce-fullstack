'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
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
    if (!password) return { level: 0, label: '', color: 'bg-gray-200' };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8 && /[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) return { level: 1, label: 'Lemah', color: 'bg-amber-500' };
    if (score === 2)
      return { level: 2, label: 'Sedang', color: 'bg-[#FAB836]' };
    return { level: 3, label: 'Kuat', color: 'bg-[#1E3A2B]' };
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
    <div className="bg-white text-[#18181B] flex flex-col">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-3 text-gray-500">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-semibold text-gray-700 hover:text-[#1E3A2B] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Beranda</span>
            </Link>
            <span className="text-gray-300">|</span>
            <nav
              className="hidden sm:flex items-center gap-2"
              aria-label="Breadcrumb"
            >
              <Link href="/" className="hover:text-gray-900 transition-colors">
                Beranda
              </Link>
              <span className="text-gray-300">/</span>
              <span className="font-semibold text-[#1E3A2B]">Daftar Akun</span>
            </nav>
          </div>

          <div className="text-xs sm:text-sm text-gray-500">
            Sudah punya akun?{' '}
            <Link
              href={loginHref}
              className="font-bold text-[#1E3A2B] hover:underline underline-offset-4"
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
            <div className="bg-[#F6F7F9] p-3 sm:p-4 rounded-3xl border border-gray-100 flex-1 flex flex-col">
              <div className="relative rounded-2xl overflow-hidden flex-1 min-h-[300px] sm:min-h-[380px] lg:min-h-[660px] bg-[#E8EAE6]">
                <Image
                  src="/images/auth-ruma-interior.webp"
                  alt="Inspirasi furnitur multifungsi kayu oak Ruma"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#1E3A2B]/92 via-[#1E3A2B]/30 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white space-y-4">
                  <div className="font-brand font-black text-2xl sm:text-3xl tracking-tight leading-none">
                    Ruma<span className="text-[#FAB836]">.</span>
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
                      <span className="font-bold text-[#FAB836]">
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
            <div className="bg-white rounded-3xl border border-gray-200/80 p-6 sm:p-10 lg:p-12 shadow-xs flex-1 flex flex-col justify-between">
              <div className="space-y-8">
                {/* Segmented Mode Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-gray-100">
                  <div className="inline-flex items-center bg-[#F6F7F9] p-1 rounded-full border border-gray-100">
                    <Link
                      href={loginHref}
                      id="register-tab-login"
                      className="px-6 py-2 rounded-full text-xs sm:text-sm font-semibold text-gray-600 hover:text-gray-900 transition-all"
                    >
                      Masuk
                    </Link>
                    <button
                      type="button"
                      id="register-tab-register"
                      className="px-6 py-2 rounded-full text-xs sm:text-sm font-bold bg-[#1E3A2B] text-white shadow-xs transition-all cursor-pointer"
                    >
                      Daftar Akun
                    </button>
                  </div>

                  <span className="text-xs text-gray-400 font-medium">
                    Pendaftaran Gratis
                  </span>
                </div>

                {/* Headline & Intro */}
                <div className="space-y-2.5">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                    Buat Akun Ruma. Baru
                  </h1>
                  <p className="text-sm sm:text-base text-gray-500 leading-relaxed max-w-xl">
                    Lengkapi data singkat di bawah ini untuk bergabung dan klaim
                    voucher potongan 25% untuk pembelian pertama Anda.
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-4 rounded-2xl bg-red-50/80 border border-red-200/80 text-red-700 text-xs sm:text-sm font-medium flex items-start gap-3"
                  >
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {confirmationMsg ? (
                  <div className="p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <div className="text-sm font-bold text-gray-900">
                          Periksa Email Anda
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                          {confirmationMsg}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={loginHref}
                      className="inline-flex items-center gap-2 py-2.5 px-6 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white font-semibold text-xs sm:text-sm transition-colors"
                    >
                      <span>Lanjut ke Halaman Masuk</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* First Name & Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label
                          htmlFor="register-first-name"
                          className="block text-sm font-semibold text-gray-900"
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
                          className="w-full px-5 py-3.5 rounded-full border border-gray-200 bg-white text-gray-900 text-sm sm:text-base placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] transition-all shadow-2xs"
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="register-last-name"
                          className="block text-sm font-semibold text-gray-900"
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
                          className="w-full px-5 py-3.5 rounded-full border border-gray-200 bg-white text-gray-900 text-sm sm:text-base placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] transition-all shadow-2xs"
                        />
                      </div>
                    </div>

                    {/* Email & Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label
                          htmlFor="register-email"
                          className="block text-sm font-semibold text-gray-900"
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
                          className="w-full px-5 py-3.5 rounded-full border border-gray-200 bg-white text-gray-900 text-sm sm:text-base placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] transition-all shadow-2xs"
                        />
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="register-phone"
                          className="block text-sm font-semibold text-gray-900"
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
                          className="w-full px-5 py-3.5 rounded-full border border-gray-200 bg-white text-gray-900 text-sm sm:text-base placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] transition-all shadow-2xs"
                        />
                      </div>
                    </div>

                    {/* Password & Confirm Password */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label
                          htmlFor="register-password"
                          className="block text-sm font-semibold text-gray-900"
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
                            className="w-full pl-5 pr-12 py-3.5 rounded-full border border-gray-200 bg-white text-gray-900 text-sm sm:text-base placeholder:text-gray-400 focus:outline-none focus:border-[#1E3A2B] focus:ring-1 focus:ring-[#1E3A2B] transition-all shadow-2xs"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            aria-label={
                              showPassword
                                ? 'Sembunyikan kata sandi'
                                : 'Lihat kata sandi'
                            }
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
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
                                      : 'bg-gray-200'
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="text-[11px] text-gray-500">
                              Kekuatan sandi:{' '}
                              <span className="font-semibold text-gray-800">
                                {passwordStrength.label}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="register-confirm-password"
                          className="block text-sm font-semibold text-gray-900"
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
                            className={`w-full pl-5 pr-12 py-3.5 rounded-full border bg-white text-gray-900 text-sm sm:text-base placeholder:text-gray-400 focus:outline-none focus:ring-1 transition-all shadow-2xs ${
                              confirmPassword.length > 0 && !passwordsMatch
                                ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                                : 'border-gray-200 focus:border-[#1E3A2B] focus:ring-[#1E3A2B]'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            aria-label={
                              showConfirmPassword
                                ? 'Sembunyikan konfirmasi sandi'
                                : 'Lihat konfirmasi sandi'
                            }
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {confirmPassword.length > 0 && (
                          <div
                            className={`px-2 pt-0.5 text-[11px] font-medium ${
                              passwordsMatch ? 'text-[#1E3A2B]' : 'text-red-600'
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
                              ? 'bg-[#1E3A2B] border-[#1E3A2B] text-white'
                              : 'bg-white border-gray-300 group-hover:border-[#1E3A2B]'
                          }`}
                        >
                          {acceptTerms && (
                            <Check className="w-3.5 h-3.5 stroke-3" />
                          )}
                        </button>
                        <span className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                          Saya menyetujui{' '}
                          <span className="font-semibold text-gray-900">
                            Syarat &amp; Ketentuan
                          </span>{' '}
                          serta{' '}
                          <span className="font-semibold text-gray-900">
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
                              ? 'bg-[#1E3A2B] border-[#1E3A2B] text-white'
                              : 'bg-white border-gray-300 group-hover:border-[#1E3A2B]'
                          }`}
                        >
                          {subscribePromo && (
                            <Check className="w-3.5 h-3.5 stroke-3" />
                          )}
                        </button>
                        <span className="text-xs sm:text-sm text-gray-600 leading-relaxed">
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
                        className="w-full py-3.5 sm:py-4 px-8 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] disabled:opacity-60 text-white font-semibold text-sm sm:text-base transition-all shadow-xs hover:shadow-md active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2.5"
                      >
                        <span>
                          {isSubmitting
                            ? 'Membuat Akun...'
                            : 'Buat Akun Sekarang'}
                        </span>
                        {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Bottom Switch Link */}
              <div className="mt-10 pt-6 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-gray-500">
                <span>Sudah memiliki akun Ruma.?</span>
                <Link
                  href={loginHref}
                  className="inline-flex items-center gap-1.5 font-bold text-[#1E3A2B] hover:underline underline-offset-4 self-start sm:self-auto"
                >
                  <span>Masuk ke Akun Anda</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Trust Strip */}
        <div className="mt-14 sm:mt-20 pt-10 border-t border-gray-100">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-10">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#F6F7F9] border border-gray-100 flex items-center justify-center shrink-0 text-[#1E3A2B]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-gray-900">
                  Privasi &amp; Data Terjaga
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-relaxed">
                  Nomor telepon dan alamat Anda dienkripsi AES-256-GCM sebelum
                  disimpan.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#F6F7F9] border border-gray-100 flex items-center justify-center shrink-0 text-[#1E3A2B]">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-gray-900">
                  Diskon Member Baru 25%
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-relaxed">
                  Gunakan kode RUMA25 setelah pendaftaran untuk potongan pesanan
                  perdana.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#F6F7F9] border border-gray-100 flex items-center justify-center shrink-0 text-[#1E3A2B]">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-gray-900">
                  Pantau Kargo Real-Time
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-relaxed">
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
