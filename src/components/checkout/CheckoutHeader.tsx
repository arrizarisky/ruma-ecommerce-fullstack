'use client';

import Link from 'next/link';
import { ArrowLeftIcon, LockPrivacyIcon } from '@/components/ui/RumaIcons';

export function CheckoutHeader() {
  return (
    <div className="bg-white border-b border-[#F3F4F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs sm:text-sm text-[#6B7280] font-medium"
        >
          <Link href="/" className="hover:text-[#1A241E] transition-colors">
            Beranda
          </Link>
          <span className="text-[#D1D5DB]">/</span>
          <Link href="/cart" className="hover:text-[#1A241E] transition-colors">
            Keranjang
          </Link>
          <span className="text-[#D1D5DB]">/</span>
          <span className="text-[#1A241E] font-semibold">Checkout</span>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            id="checkout-back-to-cart-btn"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5563] hover:text-[#1A241E] transition-colors px-3 py-1.5 rounded-lg border border-[#E5E7EB] hover:bg-[#FCFBF8]"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            <span>Kembali ke Keranjang</span>
          </Link>

          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ECFDF5] text-[#047857] border border-[#D1FAE5] text-xs font-semibold">
            <LockPrivacyIcon className="w-3.5 h-3.5 text-[#97A87A]" />
            <span>Pembayaran Aman Midtrans</span>
          </div>
        </div>
      </div>
    </div>
  );
}
