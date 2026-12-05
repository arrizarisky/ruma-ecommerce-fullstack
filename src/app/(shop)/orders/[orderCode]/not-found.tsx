import Link from 'next/link';
import { PackageSearch } from 'lucide-react';

export default function OrderNotFound() {
  return (
    <div className="min-h-[65vh] bg-[#FAFAFA] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-3xl border border-gray-200 shadow-xs p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#F7F8FA] border border-gray-200 flex items-center justify-center mx-auto text-[#1E3A2B]">
          <PackageSearch className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
            Pesanan Tidak Ditemukan
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            Kode pesanan tidak valid, tidak terdaftar di akun Anda, atau Anda
            tidak memiliki hak akses untuk melihat rincian pesanan tersebut.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <Link
            href="/account?tab=orders"
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#1E3A2B] hover:bg-[#284E3A] text-white text-xs font-semibold transition-colors"
          >
            Lihat Pesanan Saya
          </Link>
          <Link
            href="/track"
            className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-semibold transition-colors"
          >
            Lacak dengan Kode &amp; Email
          </Link>
        </div>
      </div>
    </div>
  );
}
