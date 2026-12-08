import Link from 'next/link';
import { PackageSearchIcon } from '@/components/ui/RumaIcons';

export default function OrderNotFound() {
  return (
    <div className="min-h-[65vh] bg-[#FAFAF7] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#F3F4F6] shadow-xs p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#FCF9EA] border border-[#FDE68A] flex items-center justify-center mx-auto text-[#DB9558]">
          <PackageSearchIcon className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A241E] tracking-tight">
            Pesanan Tidak Ditemukan
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
            Kode pesanan tidak valid, tidak terdaftar di akun Anda, atau Anda
            tidak memiliki hak akses untuk melihat rincian pesanan tersebut.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <Link
            href="/account?tab=orders"
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs font-semibold transition-colors"
          >
            Lihat Pesanan Saya
          </Link>
          <Link
            href="/track"
            className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FCFBF8] text-[#1A241E] text-xs font-semibold transition-colors"
          >
            Lacak dengan Kode &amp; Email
          </Link>
        </div>
      </div>
    </div>
  );
}
