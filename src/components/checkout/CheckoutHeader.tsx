'use client';

import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';

export function CheckoutHeader() {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 font-medium"
        >
          <Link href="/" className="hover:text-gray-900 transition-colors">
            Beranda
          </Link>
          <span className="text-gray-300">/</span>
          <Link href="/cart" className="hover:text-gray-900 transition-colors">
            Keranjang
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-semibold">Checkout</span>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            id="checkout-back-to-cart-btn"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 transition-colors px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Keranjang</span>
          </Link>

          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E3A2B]/6 text-[#1E3A2B] text-xs font-semibold">
            <Lock className="w-3.5 h-3.5" />
            <span>Midtrans Sandbox</span>
          </div>
        </div>
      </div>
    </div>
  );
}
