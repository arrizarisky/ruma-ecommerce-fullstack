'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

export default function GlobalSegmentError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error('[app/error] Unhandled segment error:', error);
  }, [error]);

  const digest =
    error &&
    typeof error === 'object' &&
    'digest' in error &&
    typeof (error as { digest?: unknown }).digest === 'string'
      ? (error as { digest: string }).digest
      : null;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#222222] flex flex-col">
      <header className="border-b border-[#EAEAEA] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="font-brand font-black text-2xl sm:text-3xl tracking-tight text-[#18181B]"
          >
            Ruma<span className="text-[#FAB836]">.</span>
          </Link>
          <span className="text-xs font-medium text-gray-500">
            Pemulihan Halaman
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-gray-200/90 shadow-xs p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#C27A62]/12 border border-[#C27A62]/25 flex items-center justify-center mx-auto text-[#C27A62]">
            <AlertTriangle className="w-8 h-8" />
          </div>

          <div className="space-y-2.5">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-[#C27A62]/12 text-[#A05B45]">
              Gangguan Sementara
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Terjadi Kendala Memuat Halaman
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
              Maaf, permintaan Anda belum dapat diselesaikan saat ini. Silakan
              muat ulang halaman atau kembali ke beranda utama Ruma.
            </p>
            {digest ? (
              <p className="text-[11px] font-mono text-gray-400 pt-1">
                Kode Referensi: {digest}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => retry()}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Coba Muat Ulang</span>
            </button>
            <Link
              href="/"
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Home className="w-4 h-4 text-[#7A907C]" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
