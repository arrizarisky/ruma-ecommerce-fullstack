'use client';

import { useState, type FormEvent } from 'react';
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
  KeyIcon,
  ShieldWarrantyIcon,
  SparkleBadgeIcon,
  TruckDeliveryIcon,
} from '@/components/ui/RumaIcons';
import {
  AUTHENTICATED_HOME_PATH,
  sanitizeNextPath,
} from '@/lib/validators/auth';

const DEMO_ACCOUNTS = {
  customer: {
    label: 'Pelanggan Demo',
    email: 'customer@ruma.test',
    password: 'RumaDemo#2026',
  },
  admin: {
    label: 'Admin Demo',
    email: 'admin@ruma.test',
    password: 'RumaDemo#2026',
  },
} as const;

interface LoginFormProps {
  nextPath?: string | null;
}

export function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const safeNext = sanitizeNextPath(nextPath, AUTHENTICATED_HOME_PATH);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Inline Forgot Password view state
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [isResetSubmitting, setIsResetSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Mohon lengkapi alamat email dan kata sandi Anda.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setErrorMsg(
          data.error ?? 'Gagal masuk ke akun. Periksa kembali kredensial Anda.'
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

  const handleFillDemoAccount = (role: 'customer' | 'admin') => {
    setEmail(DEMO_ACCOUNTS[role].email);
    setPassword(DEMO_ACCOUNTS[role].password);
    setErrorMsg(null);
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim() || !resetEmail.includes('@')) {
      setErrorMsg(
        'Masukkan alamat email yang valid untuk menerima tautan pemulihan.'
      );
      return;
    }

    setErrorMsg(null);
    setIsResetSubmitting(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail.trim() }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setErrorMsg(data.error ?? 'Gagal mengirim tautan pemulihan.');
        return;
      }

      setResetSent(true);
    } catch {
      setErrorMsg('Koneksi terganggu. Silakan coba beberapa saat lagi.');
    } finally {
      setIsResetSubmitting(false);
    }
  };

  const registerHref = nextPath
    ? `/register?next=${encodeURIComponent(safeNext)}`
    : '/register';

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
              <span className="font-semibold text-[#DB9558]">Masuk</span>
            </nav>
          </div>

          <div className="text-xs sm:text-sm text-[#6B7280]">
            Belum punya akun?{' '}
            <Link
              href={registerHref}
              className="font-bold text-[#1A241E] hover:text-[#DB9558] hover:underline underline-offset-4 transition-colors"
            >
              Daftar di sini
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
              <div className="relative rounded-2xl overflow-hidden flex-1 min-h-[300px] sm:min-h-[380px] lg:min-h-[600px] bg-[#F3F4F6]">
                <Image
                  src="/images/auth-ruma-interior.webp"
                  alt="Sudut ruang tamu minimalis Ruma dengan kursi kayu oak solid"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#1A241E]/90 via-[#1A241E]/25 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white space-y-4">
                  <div className="font-brand font-black text-2xl sm:text-3xl tracking-tight leading-none">
                    Ruma<span className="text-[#DB9558]">.</span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl sm:text-2xl font-bold leading-snug tracking-tight text-white">
                      Desain Cerdas untuk Setiap Sudut Ruang.
                    </h2>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-md">
                      Akses kembali koleksi wishlist, rancangan Moodboard 2D,
                      dan status pengiriman kargo furnitur Anda dalam satu
                      tempat.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] sm:text-xs font-medium text-white/85">
                    <span>Garansi 2 Tahun</span>
                    <span className="text-[#DB9558]">•</span>
                    <span>Kargo Terlacak Real-Time</span>
                    <span className="text-[#DB9558]">•</span>
                    <span>Jasa Rakit Profesional</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT AUTH FORM PANEL */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="bg-white rounded-3xl border border-[#F3F4F6] p-6 sm:p-10 lg:p-12 shadow-xs flex-1 flex flex-col justify-between">
              <div className="space-y-8">
                {/* Segmented Mode Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#F3F4F6]">
                  <div className="inline-flex items-center bg-[#FCFBF8] p-1 rounded-full border border-[#F3F4F6]">
                    <button
                      type="button"
                      id="auth-tab-login"
                      onClick={() => {
                        setIsForgotMode(false);
                        setResetSent(false);
                        setErrorMsg(null);
                      }}
                      className="px-6 py-2 rounded-full text-xs sm:text-sm font-bold bg-[#1A241E] text-white shadow-xs transition-all cursor-pointer"
                    >
                      Masuk
                    </button>
                    <Link
                      href={registerHref}
                      id="auth-tab-register"
                      className="px-6 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#4B5563] hover:text-[#1A241E] transition-all"
                    >
                      Daftar Akun
                    </Link>
                  </div>

                  <span className="text-xs text-[#9CA3AF] font-medium">
                    Akses Anggota Ruma.
                  </span>
                </div>

                {!isForgotMode ? (
                  <div className="space-y-8">
                    <div className="space-y-2.5">
                      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1A241E] tracking-tight leading-tight">
                        Selamat Datang Kembali
                      </h1>
                      <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed max-w-xl">
                        Masuk menggunakan email dan kata sandi akun Anda untuk
                        melanjutkan belanja dan memantau pesanan.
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

                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Email Field */}
                      <div className="space-y-2">
                        <label
                          htmlFor="login-email-input"
                          className="block text-sm font-semibold text-[#1A241E]"
                        >
                          Alamat Email <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="login-email-input"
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

                      {/* Password Field */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="login-password-input"
                            className="block text-sm font-semibold text-[#1A241E]"
                          >
                            Kata Sandi <span className="text-red-500">*</span>
                          </label>
                          <button
                            type="button"
                            id="login-forgot-password-btn"
                            onClick={() => {
                              setIsForgotMode(true);
                              setResetEmail(email);
                              setResetSent(false);
                              setErrorMsg(null);
                            }}
                            className="text-xs sm:text-sm font-semibold text-[#DB9558] hover:underline underline-offset-4 cursor-pointer"
                          >
                            Lupa kata sandi?
                          </button>
                        </div>
                        <div className="relative">
                          <input
                            id="login-password-input"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (errorMsg) setErrorMsg(null);
                            }}
                            placeholder="Masukkan kata sandi Anda"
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
                      </div>

                      {/* Remember Me Checkbox */}
                      <div className="flex items-center justify-between pt-0.5">
                        <label className="inline-flex items-center gap-3 cursor-pointer select-none group">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={rememberMe}
                            onClick={() => setRememberMe((prev) => !prev)}
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all cursor-pointer ${
                              rememberMe
                                ? 'bg-[#1A241E] border-[#1A241E] text-white'
                                : 'bg-white border-[#D1D5DB] group-hover:border-[#1A241E]'
                            }`}
                          >
                            {rememberMe && (
                              <CheckIcon className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <span className="text-xs sm:text-sm text-[#4B5563] font-medium">
                            Tetap masuk
                          </span>
                        </label>
                      </div>

                      {/* Primary Submit CTA */}
                      <div className="pt-2 space-y-4">
                        <button
                          type="submit"
                          id="login-submit-btn"
                          disabled={isSubmitting}
                          className="w-full py-3.5 sm:py-4 px-8 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 disabled:opacity-60 text-white font-semibold text-sm sm:text-base transition-all shadow-xs hover:shadow-md active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2.5"
                        >
                          <span>
                            {isSubmitting
                              ? 'Memverifikasi Akun...'
                              : 'Masuk ke Akun'}
                          </span>
                          {!isSubmitting && <ArrowRightIcon className="w-4 h-4" />}
                        </button>

                        {/* Quick Demo Fill Helper */}
                        <div className="rounded-2xl bg-[#FCF9EA] border border-[#FDE68A]/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="text-xs text-[#4B5563] leading-relaxed">
                            <span className="font-semibold text-[#1A241E]">
                              Ingin langsung mencoba?
                            </span>{' '}
                            Pilih akun demo{' '}
                            <span className="font-mono text-[#1A241E]">
                              customer@ruma.test
                            </span>{' '}
                            atau{' '}
                            <span className="font-mono text-[#1A241E]">
                              admin@ruma.test
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              id="login-fill-demo-btn"
                              onClick={() => handleFillDemoAccount('customer')}
                              className="px-3.5 py-2 rounded-full bg-white border border-[#E5E7EB] hover:border-[#1A241E] text-xs font-semibold text-[#1A241E] transition-colors cursor-pointer"
                            >
                              Customer
                            </button>
                            <button
                              type="button"
                              id="login-fill-admin-btn"
                              onClick={() => handleFillDemoAccount('admin')}
                              className="px-3.5 py-2 rounded-full bg-white border border-[#E5E7EB] hover:border-[#1A241E] text-xs font-semibold text-[#1A241E] transition-colors cursor-pointer"
                            >
                              Admin
                            </button>
                          </div>
                        </div>
                      </div>
                    </form>
                  </div>
                ) : (
                  /* INLINE FORGOT PASSWORD VIEW */
                  <div className="space-y-7">
                    <div className="space-y-2.5">
                      <div className="w-11 h-11 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center text-[#DB9558] mb-2">
                        <KeyIcon className="w-5 h-5" />
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
                        Atur Ulang Kata Sandi
                      </h1>
                      <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed max-w-lg">
                        Masukkan alamat email yang terdaftar di Ruma. Kami akan
                        mengirimkan tautan aman untuk memperbarui kata sandi
                        Anda.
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

                    {resetSent ? (
                      <div className="p-6 rounded-2xl bg-[#ECFDF5] border border-[#D1FAE5] space-y-4">
                        <div className="flex items-start gap-3">
                          <CheckCircleIcon className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <div className="text-sm font-bold text-[#1A241E]">
                              Tautan Pemulihan Terkirim
                            </div>
                            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                              Jika email{' '}
                              <strong className="text-[#1A241E]">
                                {resetEmail}
                              </strong>{' '}
                              terdaftar, silakan periksa kotak masuk atau folder
                              spam untuk mengatur kata sandi baru.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsForgotMode(false);
                            setResetSent(false);
                          }}
                          className="py-2.5 px-6 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                        >
                          Kembali ke Halaman Masuk
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleResetSubmit} className="space-y-5">
                        <div className="space-y-2">
                          <label
                            htmlFor="reset-email-input"
                            className="block text-sm font-semibold text-[#1A241E]"
                          >
                            Alamat Email Terdaftar{' '}
                            <span className="text-red-500">*</span>
                          </label>
                          <input
                            id="reset-email-input"
                            type="email"
                            value={resetEmail}
                            onChange={(e) => setResetEmail(e.target.value)}
                            placeholder="nama@email.com"
                            required
                            className="w-full px-5 py-3.5 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-[#1A241E] text-sm sm:text-base placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1A241E] focus:ring-1 focus:ring-[#1A241E] transition-all shadow-2xs"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          <button
                            type="submit"
                            disabled={isResetSubmitting}
                            className="py-3.5 px-8 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 disabled:opacity-60 text-white font-semibold text-sm sm:text-base transition-all shadow-xs cursor-pointer"
                          >
                            {isResetSubmitting
                              ? 'Mengirim...'
                              : 'Kirim Tautan Reset'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsForgotMode(false);
                              setErrorMsg(null);
                            }}
                            className="py-3.5 px-6 rounded-full border border-[#E5E7EB] hover:border-[#D1D5DB] text-[#4B5563] font-semibold text-sm transition-colors cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Switch Link */}
              <div className="mt-10 pt-6 border-t border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#6B7280]">
                <span>Baru pertama kali mengenal Ruma.?</span>
                <Link
                  href={registerHref}
                  className="inline-flex items-center gap-1.5 font-bold text-[#1A241E] hover:text-[#DB9558] hover:underline underline-offset-4 self-start sm:self-auto transition-colors"
                >
                  <span>Buat Akun Baru &amp; Dapatkan Diskon 25%</span>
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
                  Informasi profil, alamat kirim, dan riwayat pesanan Anda
                  dilindungi sepenuhnya.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] border border-[#D1FAE5] flex items-center justify-center shrink-0 text-[#97A87A]">
                <SparkleBadgeIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#1A241E]">
                  Keuntungan Member Ruma.
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] mt-1 leading-relaxed">
                  Nikmati kode promo RUMA25 untuk potongan 25% pada pesanan
                  pertama Anda.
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
