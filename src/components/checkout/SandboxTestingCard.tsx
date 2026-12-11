'use client';

import { ExternalLinkIcon, InfoCircleIcon } from '@/components/ui/RumaIcons';

export function SandboxTestingCard() {
  return (
    <div className="p-4 sm:p-5 rounded-2xl border border-[#D1FAE5] bg-[#ECFDF5]/60 space-y-2.5 text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 font-bold text-[#1A241E]">
          <InfoCircleIcon className="w-4 h-4 text-[#97A87A] shrink-0" />
          <span>Mode Pengujian Midtrans Sandbox</span>
        </div>
        <a
          href="https://simulator.sandbox.midtrans.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-[#1A241E] underline hover:text-[#DB9558] shrink-0 transition-colors"
        >
          <span>Payment Simulator</span>
          <ExternalLinkIcon className="w-3 h-3" />
        </a>
      </div>

      <p className="text-[11px] text-[#4B5563] leading-relaxed">
        Transaksi berjalan di lingkungan Sandbox (tanpa penagihan uang nyata).
        Anda dapat menguji Virtual Account / QRIS melalui{' '}
        <a
          href="https://simulator.sandbox.midtrans.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#1A241E] underline hover:text-[#DB9558]"
        >
          simulator.sandbox.midtrans.com
        </a>{' '}
        atau Kartu Kredit uji:
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono bg-white/90 p-2.5 rounded-xl border border-[#E5E7EB] text-[#1A241E]">
        <div>
          <span className="text-[#9CA3AF]">Card:</span> 4811 1111 1111 1114
        </div>
        <div>
          <span className="text-[#9CA3AF]">Exp/CVV:</span> 12/30 · 123
        </div>
        <div>
          <span className="text-[#9CA3AF]">OTP:</span> 112233
        </div>
      </div>

      <p className="text-[11px] text-[#4B5563] leading-relaxed bg-white/75 px-3 py-2 rounded-xl border border-[#D1FAE5]">
        <strong className="text-[#1A241E]">Uji Cicilan 0%:</strong> Pilih
        metode <strong>Kartu Kredit</strong>, gunakan nomor kartu uji Midtrans (
        <span className="font-mono font-semibold text-[#1A241E]">
          4811 1111 1111 1114
        </span>
        ), lalu pilih tenor <strong>3 / 6 / 12 Bulan</strong> di dalam popup
        Snap (min. transaksi Rp 500.000).
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#4B5563] leading-relaxed bg-white/75 px-3 py-2 rounded-xl border border-[#D1FAE5]">
        <div>
          <strong className="text-[#1A241E]">Kode Promo Uji:</strong>{' '}
          <span className="font-mono font-bold text-[#047857] bg-[#ECFDF5] px-1.5 py-0.5 rounded-md">
            RUMA25
          </span>{' '}
          (diskon 25% pesanan pertama akun baru)
        </div>
        <div>
          <strong className="text-[#1A241E]">Akun Demo:</strong>{' '}
          <span className="font-mono text-[#1A241E]">customer@ruma.test</span>{' '}
          / <span className="font-mono text-[#1A241E]">admin@ruma.test</span>{' '}
          (Sandi:{' '}
          <span className="font-mono font-semibold text-[#1A241E]">
            RumaDemo#2026
          </span>
          )
        </div>
      </div>
    </div>
  );
}
