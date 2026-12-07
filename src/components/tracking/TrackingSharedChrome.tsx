'use client';

import Link from 'next/link';
import type { OrderStatus } from '@/types/database';

export function getOrderStatusBadge(status: OrderStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'pending_payment':
      return {
        label: 'Menunggu Pembayaran',
        className: 'border-[#FDE68A] text-[#92400E] bg-[#FFFBEB]',
      };
    case 'paid':
    case 'processing':
      return {
        label: 'Sedang Dikemas',
        className: 'border-[#FDE68A] text-[#DB9558] bg-[#FCF9EA]',
      };
    case 'partially_shipped':
      return {
        label: 'Dikirim Sebagian',
        className: 'border-[#3B82F6] text-[#2563EB] bg-[#EFF6FF]',
      };
    case 'shipped':
      return {
        label: 'Dalam Pengiriman',
        className: 'border-[#3B82F6] text-[#2563EB] bg-[#EFF6FF]',
      };
    case 'delivered':
    case 'completed':
      return {
        label: 'Tiba di Tujuan',
        className: 'border-[#D1FAE5] text-[#047857] bg-[#ECFDF5]',
      };
    case 'cancelled':
    case 'refunded':
      return {
        label: status === 'refunded' ? 'Dana Dikembalikan' : 'Dibatalkan',
        className: 'border-[#EF4444] text-[#DC2626] bg-[#FEF2F2]',
      };
  }
}

interface TrackingBannerHeaderProps {
  orderCode?: string | null;
  onResetTrack?: () => void;
}

export function TrackingBannerHeader({
  orderCode,
  onResetTrack,
}: TrackingBannerHeaderProps) {
  return (
    <div className="relative w-full bg-[#FAFAF7] border-b border-[#F3F4F6] overflow-hidden py-12 sm:py-16">
      <div
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        {/* Top-Right Dot Cluster */}
        <svg
          className="absolute -top-4 right-8 sm:right-24 w-40 h-40 text-[#D1D5DB]/80"
          viewBox="0 0 160 160"
          fill="currentColor"
        >
          <circle cx="20" cy="20" r="3.5" />
          <circle cx="50" cy="18" r="3.5" />
          <circle cx="80" cy="22" r="3.5" />
          <circle cx="110" cy="15" r="3.5" />
          <circle cx="35" cy="45" r="3.5" />
          <circle cx="65" cy="42" r="3.5" />
          <circle cx="95" cy="48" r="3.5" />
          <circle cx="125" cy="38" r="3.5" />
          <circle cx="50" cy="70" r="3.5" />
          <circle cx="80" cy="68" r="3.5" />
          <circle cx="110" cy="72" r="3.5" />
          <circle cx="140" cy="62" r="3.5" />
          <circle cx="70" cy="95" r="3.5" />
          <circle cx="100" cy="92" r="3.5" />
          <circle cx="130" cy="98" r="3.5" />
        </svg>

        {/* Center-Left Dot Cluster */}
        <svg
          className="absolute top-10 sm:top-14 left-6 sm:left-24 w-36 h-36 text-[#D1D5DB]/70"
          viewBox="0 0 140 140"
          fill="currentColor"
        >
          <circle cx="15" cy="40" r="3.5" />
          <circle cx="45" cy="35" r="3.5" />
          <circle cx="75" cy="42" r="3.5" />
          <circle cx="30" cy="65" r="3.5" />
          <circle cx="60" cy="60" r="3.5" />
          <circle cx="90" cy="68" r="3.5" />
          <circle cx="120" cy="62" r="3.5" />
          <circle cx="45" cy="90" r="3.5" />
          <circle cx="75" cy="85" r="3.5" />
          <circle cx="105" cy="92" r="3.5" />
        </svg>
      </div>

      {/* Banner Content */}
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-2.5">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1A241E] tracking-tight">
          Track Your Order
        </h1>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center justify-center gap-2 text-xs sm:text-sm text-[#6B7280] font-medium pt-0.5"
        >
          <Link href="/" className="hover:text-[#1A241E] transition-colors">
            Home
          </Link>
          <span className="text-[#9CA3AF]">/</span>
          {onResetTrack ? (
            <button
              type="button"
              onClick={onResetTrack}
              className={`hover:text-[#1A241E] transition-colors cursor-pointer ${
                !orderCode ? 'text-[#1A241E] font-semibold' : 'text-[#6B7280]'
              }`}
            >
              Track Your Order
            </button>
          ) : (
            <Link
              href="/track"
              className="hover:text-[#1A241E] transition-colors text-[#6B7280]"
            >
              Track Your Order
            </Link>
          )}
          {orderCode && (
            <>
              <span className="text-[#9CA3AF]">/</span>
              <span className="text-[#1A241E] font-semibold font-mono">
                #{orderCode}
              </span>
            </>
          )}
        </nav>
      </div>
    </div>
  );
}

export function TrackingValuePropsStrip() {
  return (
    <div className="pt-8 sm:pt-14 border-t border-[#E5E7EB]">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-6 lg:gap-10">
        {/* 1: Free Shipping / Protected Cargo */}
        <div className="flex items-center gap-4">
          <div className="shrink-0 w-12 h-12 flex items-center justify-center">
            <svg
              className="w-12 h-12"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M24 6L40 15V33L24 42L8 33V15L24 6Z"
                fill="#1A241E"
                stroke="#1A241E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M24 6L40 15L24 24L8 15L24 6Z"
                fill="#DB9558"
                stroke="#1A241E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M8 15L24 24V42L8 33V15Z"
                fill="#1A241E"
                stroke="#1A241E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M40 15L24 24V42L40 33V15Z"
                fill="#97A87A"
                stroke="#1A241E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M16 10.5L32 19.5"
                stroke="#1A241E"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M24 15L32 19.5"
                stroke="#1A241E"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M16 19.5L24 24"
                stroke="#1A241E"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#1A241E] tracking-tight leading-snug">
              Free Shipping
            </h3>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
              Kargo proteksi peti kayu &amp; lacak koli real-time
            </p>
          </div>
        </div>

        {/* 2: Flexible Payment */}
        <div className="flex items-center gap-4">
          <div className="shrink-0 w-12 h-12 flex items-center justify-center">
            <svg
              className="w-12 h-12"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect
                x="7"
                y="14"
                width="34"
                height="24"
                rx="6"
                fill="#DB9558"
                stroke="#1A241E"
                strokeWidth="2.5"
              />
              <path
                d="M11 14V11C11 8.79086 12.7909 7 15 7H33C35.2091 7 37 8.79086 37 11V14"
                fill="#FCF9EA"
                stroke="#1A241E"
                strokeWidth="2.5"
              />
              <path d="M7 21H41" stroke="#1A241E" strokeWidth="2.5" />
              <rect
                x="27"
                y="22"
                width="14"
                height="9"
                rx="3"
                fill="#1A241E"
                stroke="#1A241E"
                strokeWidth="2"
              />
              <circle cx="33" cy="26.5" r="1.5" fill="#DB9558" />
            </svg>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#1A241E] tracking-tight leading-snug">
              Flexible Payment
            </h3>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
              Multiple secure payment options via Midtrans
            </p>
          </div>
        </div>

        {/* 3: 24x7 Support */}
        <div className="flex items-center gap-4">
          <div className="shrink-0 w-12 h-12 flex items-center justify-center">
            <svg
              className="w-12 h-12"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M10 24C10 16.268 16.268 10 24 10C31.732 10 38 16.268 38 24V32"
                stroke="#1A241E"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <rect
                x="7"
                y="24"
                width="7"
                height="14"
                rx="3.5"
                fill="#DB9558"
                stroke="#1A241E"
                strokeWidth="2"
              />
              <rect
                x="34"
                y="24"
                width="7"
                height="14"
                rx="3.5"
                fill="#DB9558"
                stroke="#1A241E"
                strokeWidth="2"
              />
              <path
                d="M38 31C38 36 33 39 28 39H25"
                stroke="#1A241E"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="23.5" cy="39" r="2" fill="#1A241E" />
            </svg>
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#1A241E] tracking-tight leading-snug">
              24×7 Support
            </h3>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
              We support online all days • Garansi 2 tahun
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
