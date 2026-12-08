'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  AlertTriangleIcon,
  HomeIcon,
  RotateCcwIcon,
} from '@/components/ui/RumaIcons';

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
    <div className="min-h-screen bg-[#FAFAF7] text-[#1A241E] flex flex-col">
      <header className="border-b border-[#F3F4F6] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="font-brand font-black text-2xl sm:text-3xl tracking-tight text-[#1A241E]"
          >
            Ruma<span className="text-[#DB9558]">.</span>
          </Link>
          <span className="text-xs font-medium text-[#6B7280]">
            Pemulihan Halaman
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-[#F3F4F6] shadow-xs p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center mx-auto text-[#DB9558]">
            <AlertTriangleIcon className="w-8 h-8" />
          </div>

          <div className="space-y-2.5">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-[#FCF9EA] text-[#DB9558]">
              Gangguan Sementara
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
              Terjadi Kendala Memuat Halaman
            </h1>
            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed max-w-md mx-auto">
              Maaf, permintaan Anda belum dapat diselesaikan saat ini. Silakan
              muat ulang halaman atau kembali ke beranda utama Ruma.
            </p>
            {digest ? (
              <p className="text-[11px] font-mono text-[#9CA3AF] pt-1">
                Kode Referensi: {digest}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => retry()}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcwIcon className="w-4 h-4 text-[#DB9558]" />
              <span>Coba Muat Ulang</span>
            </button>
            <Link
              href="/"
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FCFBF8] text-[#1A241E] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <HomeIcon className="w-4 h-4 text-[#97A87A]" />
              <span>Kembali ke Beranda</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
