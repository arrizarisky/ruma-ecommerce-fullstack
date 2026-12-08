import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRightIcon,
  CartBagIcon,
  CompassIcon,
  PackageSearchIcon,
} from '@/components/ui/RumaIcons';

export const metadata: Metadata = {
  title: '404 — Halaman Tidak Ditemukan | Ruma.',
  description:
    'Halaman yang Anda cari tidak tersedia atau telah dipindahkan. Jelajahi katalog furnitur multifungsi Ruma.',
};

export default function GlobalNotFound() {
  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#1A241E] flex flex-col">
      <header className="border-b border-[#F3F4F6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="font-brand font-black text-2xl sm:text-3xl tracking-tight text-[#1A241E] hover:text-[#1A241E]/85 transition-colors"
          >
            Ruma<span className="text-[#DB9558]">.</span>
          </Link>
          <Link
            href="/catalog"
            className="text-xs sm:text-sm font-semibold text-[#1A241E] hover:text-[#DB9558] hover:underline underline-offset-4"
          >
            Jelajahi Katalog
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-[#F3F4F6] shadow-xs p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#FCF9EA] border border-[#FDE68A] flex items-center justify-center mx-auto text-[#DB9558]">
            <CompassIcon className="w-8 h-8" />
          </div>

          <div className="space-y-2.5">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-[#ECFDF5] text-[#97A87A]">
              Error 404
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
              Ruang Ini Belum Tersedia
            </h1>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed max-w-md mx-auto">
              Halaman yang Anda tuju tidak ditemukan, mungkin tautannya sudah
              berubah atau produk tersebut tidak lagi aktif di katalog kami.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link
              href="/"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Kembali ke Beranda</span>
              <ArrowRightIcon className="w-4 h-4 text-[#DB9558]" />
            </Link>
            <Link
              href="/catalog"
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FCFBF8] text-[#1A241E] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <CartBagIcon className="w-4 h-4 text-[#97A87A]" />
              <span>Lihat Katalog</span>
            </Link>
          </div>

          <div className="pt-4 border-t border-[#F3F4F6]">
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#1A241E] transition-colors"
            >
              <PackageSearchIcon className="w-3.5 h-3.5 text-[#DB9558]" />
              <span>Sedang mencari pesanan? Lacak di sini</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
