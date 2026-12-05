import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Compass, PackageSearch, ShoppingBag } from 'lucide-react';

export const metadata: Metadata = {
  title: '404 — Halaman Tidak Ditemukan | Ruma.',
  description:
    'Halaman yang Anda cari tidak tersedia atau telah dipindahkan. Jelajahi katalog furnitur multifungsi Ruma.',
};

export default function GlobalNotFound() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#222222] flex flex-col">
      <header className="border-b border-[#EAEAEA] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="font-brand font-black text-2xl sm:text-3xl tracking-tight text-[#18181B] hover:text-[#1E3A2B] transition-colors"
          >
            Ruma<span className="text-[#FAB836]">.</span>
          </Link>
          <Link
            href="/catalog"
            className="text-xs sm:text-sm font-semibold text-[#1E3A2B] hover:underline underline-offset-4"
          >
            Jelajahi Katalog
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-gray-200/90 shadow-xs p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#F2F2F2] border border-gray-200/70 flex items-center justify-center mx-auto text-[#1E3A2B]">
            <Compass className="w-8 h-8" />
          </div>

          <div className="space-y-2.5">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-[#7A907C]/15 text-[#1E3A2B]">
              Error 404
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Ruang Ini Belum Tersedia
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
              Halaman yang Anda tuju tidak ditemukan, mungkin tautannya sudah
              berubah atau produk tersebut tidak lagi aktif di katalog kami.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link
              href="/"
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Kembali ke Beranda</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/catalog"
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-[#7A907C]" />
              <span>Lihat Katalog</span>
            </Link>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-[#1E3A2B] transition-colors"
            >
              <PackageSearch className="w-3.5 h-3.5" />
              <span>Sedang mencari pesanan? Lacak di sini</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
