'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertInfoIcon, CheckIcon, SpinnerIcon } from '@/components/ui/RumaIcons';
import type {
  AccountOrderSummary,
  AccountWarrantyClaimSummary,
  UserAddressDTO,
  UserProfileDTO,
} from '@/types/account';
import { AddressesTab } from './AddressesTab';
import { ClaimsTab } from './ClaimsTab';
import { OrdersTab } from './OrdersTab';
import { ProfileTab } from './ProfileTab';

export type AccountTabKey =
  | 'profile'
  | 'orders'
  | 'addresses'
  | 'claims'
  | 'logout';

interface AccountShellProps {
  initialTab?: AccountTabKey;
  highlightOrderCode?: string | null;
  initialProfile: UserProfileDTO;
  initialAddresses: UserAddressDTO[];
  initialOrders: AccountOrderSummary[];
  initialClaims: AccountWarrantyClaimSummary[];
}

const MENU_ITEMS: { key: AccountTabKey; label: string }[] = [
  { key: 'profile', label: 'Informasi Pribadi' },
  { key: 'orders', label: 'Riwayat Pesanan' },
  { key: 'addresses', label: 'Buku Alamat' },
  { key: 'claims', label: 'Klaim Garansi' },
  { key: 'logout', label: 'Keluar Akun' },
];

export function AccountShell({
  initialTab = 'profile',
  highlightOrderCode = null,
  initialProfile,
  initialAddresses,
  initialOrders,
  initialClaims,
}: AccountShellProps) {
  const router = useRouter();
  const [activeMenu, setActiveMenu] = useState<AccountTabKey>(initialTab);
  const [profile, setProfile] = useState<UserProfileDTO>(initialProfile);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  const showToast = (
    message: string,
    variant: 'success' | 'error' = 'success'
  ) => {
    setToast({ message, variant });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3400);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
      router.refresh();
    } catch {
      showToast('Gagal keluar dari akun. Coba beberapa saat lagi.', 'error');
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="w-full bg-white min-h-screen text-[#1A241E]">
      {/* Header Banner with Polka Dot Motif matching legacy MyAccountPage */}
      <div className="relative w-full bg-[#FAFAF7] border-b border-[#F3F4F6] overflow-hidden py-12 sm:py-16">
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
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

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-2.5">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1A241E] tracking-tight">
            Akun Saya
          </h1>

          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-2 text-xs sm:text-sm text-[#6B7280] font-medium pt-0.5"
          >
            <Link href="/" className="hover:text-[#1A241E] transition-colors">
              Beranda
            </Link>
            <span className="text-[#9CA3AF]">/</span>
            <span className="text-[#1A241E] font-semibold">Akun Saya</span>
          </nav>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {toast && (
          <div
            role="status"
            className={`mb-6 p-4 rounded-2xl border text-sm font-semibold flex items-center gap-3 animate-in fade-in duration-200 ${
              toast.variant === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-[#ECFDF5] border-[#D1FAE5] text-[#047857]'
            }`}
          >
            {toast.variant === 'error' ? (
              <AlertInfoIcon className="w-5 h-5 text-red-500 shrink-0" />
            ) : (
              <CheckIcon className="w-5 h-5 text-[#047857] shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row items-start gap-8 lg:gap-12">
          {/* Left Sidebar Menu Pills */}
          <aside className="w-full md:w-64 lg:w-72 shrink-0 space-y-3">
            {MENU_ITEMS.map((item) => {
              const isActive = activeMenu === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  id={`account-tab-${item.key}`}
                  onClick={() => setActiveMenu(item.key)}
                  className={`w-full text-left py-3.5 px-6 rounded-2xl text-sm sm:text-base font-semibold transition-all cursor-pointer flex items-center justify-between ${
                    isActive
                      ? 'bg-[#DB9558] text-[#1A241E] shadow-xs'
                      : 'bg-white border border-[#F3F4F6] hover:border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#4B5563]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Right Panel */}
          <div className="flex-1 w-full bg-white min-w-0">
            {activeMenu === 'profile' && (
              <ProfileTab
                profile={profile}
                onProfileUpdated={setProfile}
                onFeedback={showToast}
              />
            )}

            {activeMenu === 'orders' && (
              <OrdersTab
                orders={initialOrders}
                highlightOrderCode={highlightOrderCode}
              />
            )}

            {activeMenu === 'addresses' && (
              <AddressesTab
                initialAddresses={initialAddresses}
                onFeedback={showToast}
              />
            )}

            {activeMenu === 'claims' && (
              <ClaimsTab
                initialClaims={initialClaims}
                eligibleOrders={initialOrders.filter(
                  (order) =>
                    order.status === 'delivered' ||
                    order.status === 'completed'
                )}
                preselectedOrderCode={highlightOrderCode}
                onFeedback={showToast}
              />
            )}

            {activeMenu === 'logout' && (
              <div className="space-y-3 animate-in fade-in duration-200 max-w-lg py-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#1A241E]">
                  Keluar dari Akun
                </h2>
                <p className="text-sm text-[#6B7280] leading-relaxed">
                  Apakah Anda yakin ingin keluar dari akun RUMA Anda? Keranjang
                  belanja, wishlist, dan alamat pengiriman Anda tetap tersimpan
                  dengan aman.
                </p>

                <div className="pt-3 flex items-center gap-3">
                  <button
                    type="button"
                    id="account-confirm-logout-btn"
                    disabled={isLoggingOut}
                    onClick={() => void handleLogout()}
                    className="py-3 px-8 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm transition-all shadow-xs cursor-pointer active:scale-95 inline-flex items-center gap-2"
                  >
                    {isLoggingOut && (
                      <SpinnerIcon className="w-4 h-4 animate-spin" />
                    )}
                    <span>
                      {isLoggingOut ? 'Mengeluarkan...' : 'Ya, Keluar Sekarang'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMenu('profile')}
                    className="py-3 px-6 rounded-full border border-[#E5E7EB] hover:bg-[#FCFBF8] text-[#4B5563] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            {/* Bottom 3-Column Trust Strip matching legacy MyAccountPage */}
            <div className="mt-14 pt-10 border-t border-[#E5E7EB]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center shrink-0">
                    <svg
                      className="w-7 h-7"
                      viewBox="0 0 48 48"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M24 6L8 15V33L24 42L40 33V15L24 6Z"
                        fill="#DB9558"
                        fillOpacity="0.25"
                        stroke="#1A241E"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M24 6L40 15L24 24L8 15L24 6Z"
                        fill="#DB9558"
                        stroke="#1A241E"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M24 24V42"
                        stroke="#1A241E"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-[#1A241E]">
                      Kargo Terlindungi
                    </h4>
                    <p className="text-xs text-[#6B7280] mt-0.5 leading-relaxed">
                      Packing kayu &amp; pelacakan koli real-time ke kota Anda.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] border border-[#D1FAE5] flex items-center justify-center shrink-0">
                    <svg
                      className="w-7 h-7"
                      viewBox="0 0 48 48"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <rect
                        x="6"
                        y="12"
                        width="36"
                        height="26"
                        rx="8"
                        fill="#97A87A"
                        fillOpacity="0.25"
                        stroke="#1A241E"
                        strokeWidth="2.5"
                      />
                      <rect
                        x="6"
                        y="18"
                        width="36"
                        height="20"
                        rx="6"
                        fill="#97A87A"
                        stroke="#1A241E"
                        strokeWidth="2.5"
                      />
                      <circle cx="33" cy="28" r="3.5" fill="#1A241E" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-[#1A241E]">
                      Privasi &amp; Data Terjamin
                    </h4>
                    <p className="text-xs text-[#6B7280] mt-0.5 leading-relaxed">
                      Informasi alamat, kontak, dan transaksi Anda dilindungi
                      sepenuhnya.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFFBEB] border border-[#FEF3C7] flex items-center justify-center shrink-0">
                    <svg
                      className="w-7 h-7"
                      viewBox="0 0 48 48"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M11 24V20C11 12.82 16.82 7 24 7C31.18 7 37 12.82 37 20V24"
                        stroke="#1A241E"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <rect
                        x="7"
                        y="24"
                        width="8"
                        height="14"
                        rx="4"
                        fill="#DB9558"
                        stroke="#1A241E"
                        strokeWidth="2.5"
                      />
                      <rect
                        x="33"
                        y="24"
                        width="8"
                        height="14"
                        rx="4"
                        fill="#DB9558"
                        stroke="#1A241E"
                        strokeWidth="2.5"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-[#1A241E]">
                      Garansi 2 Tahun
                    </h4>
                    <p className="text-xs text-[#6B7280] mt-0.5 leading-relaxed">
                      Dukungan purna jual &amp; klaim garansi transparan.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
