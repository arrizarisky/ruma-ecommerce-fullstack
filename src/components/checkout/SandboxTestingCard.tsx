'use client';

import { ExternalLink, Info } from 'lucide-react';

export function SandboxTestingCard() {
  return (
    <div className="p-4 sm:p-5 rounded-2xl border border-[#7A907C]/35 bg-[#7A907C]/8 space-y-2.5 text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 font-bold text-[#1E3A2B]">
          <Info className="w-4 h-4 shrink-0" />
          <span>Mode Pengujian Midtrans Sandbox</span>
        </div>
        <a
          href="https://simulator.sandbox.midtrans.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-[#1E3A2B] underline hover:text-[#284E3A] shrink-0"
        >
          <span>Payment Simulator</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <p className="text-[11px] text-gray-600 leading-relaxed">
        Transaksi berjalan di lingkungan Sandbox (tanpa penagihan uang nyata).
        Anda dapat menguji Virtual Account / QRIS melalui{' '}
        <a
          href="https://simulator.sandbox.midtrans.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#1E3A2B] underline"
        >
          simulator.sandbox.midtrans.com
        </a>{' '}
        atau Kartu Kredit uji:
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono bg-white/80 p-2.5 rounded-xl border border-gray-200/80 text-gray-800">
        <div>
          <span className="text-gray-400">Card:</span> 4811 1111 1111 1114
        </div>
        <div>
          <span className="text-gray-400">Exp/CVV:</span> 12/30 · 123
        </div>
        <div>
          <span className="text-gray-400">OTP:</span> 112233
        </div>
      </div>
    </div>
  );
}
