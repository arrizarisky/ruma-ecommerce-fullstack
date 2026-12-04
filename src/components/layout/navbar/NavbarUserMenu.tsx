'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Loader2,
  LogOut,
  Shield,
  Truck,
  User,
} from 'lucide-react';
import type { NavbarUserSummary } from './nav-data';

interface NavbarUserMenuProps {
  user: NavbarUserSummary | null;
  isLoggingOut: boolean;
  onLogout: () => Promise<void>;
}

export function NavbarUserMenu({
  user,
  isLoggingOut,
  onLogout,
}: NavbarUserMenuProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  if (!user) {
    const isLogin = pathname === '/login';
    const isRegister = pathname === '/register';

    return (
      <>
        {/* Mobile User Icon -> Login */}
        <Link
          href="/login"
          id="header-my-account-btn"
          className={`sm:hidden p-2 rounded-full transition-colors relative flex items-center justify-center ${
            isLogin || isRegister
              ? 'text-[#1E3A2B] bg-[#1E3A2B]/10'
              : 'text-[#18181B] hover:text-[#1E3A2B] hover:bg-gray-100/80'
          }`}
          title="Masuk atau Daftar"
          aria-label="Masuk atau Daftar"
        >
          <User className="w-5 h-5" strokeWidth={1.8} />
        </Link>

        {/* Desktop & Tablet Clean Auth Links */}
        <div className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-gray-200 shrink-0">
          <Link
            href="/login"
            id="header-login-btn"
            className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isLogin
                ? 'text-[#1E3A2B] bg-[#1E3A2B]/10 font-bold'
                : 'text-[#27272A] hover:text-[#1E3A2B] hover:bg-gray-100/80'
            }`}
          >
            Masuk
          </Link>
          <Link
            href="/register"
            id="header-register-btn"
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
              isRegister
                ? 'bg-[#284E3A] text-white ring-2 ring-[#1E3A2B]/25'
                : 'bg-[#1E3A2B] hover:bg-[#284E3A] text-white shadow-2xs'
            }`}
          >
            Daftar
          </Link>
        </div>
      </>
    );
  }

  const isAccountActive = pathname.startsWith('/account');
  const initial = (user.firstName || user.email || 'R').charAt(0).toUpperCase();

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        id="header-my-account-btn"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full transition-colors relative flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
          isAccountActive || isOpen
            ? 'text-[#1E3A2B] bg-[#1E3A2B]/10'
            : 'text-[#18181B] hover:text-[#1E3A2B] hover:bg-gray-100/80'
        }`}
        title={`Akun Saya (${user.fullName || user.email})`}
        aria-label="Menu Akun Saya"
      >
        <span className="w-7 h-7 rounded-full bg-[#1E3A2B] text-white text-xs font-bold flex items-center justify-center shrink-0">
          {initial}
        </span>
        <span className="hidden lg:inline text-xs sm:text-sm font-semibold text-gray-900 max-w-[110px] truncate">
          {user.firstName}
        </span>
        <ChevronDown
          className={`hidden sm:block w-3.5 h-3.5 text-gray-500 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#1E3A2B]' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50"
          >
            {/* User Header */}
            <div className="px-4 py-2.5 border-b border-gray-100">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-gray-900 truncate">
                  {user.fullName || user.firstName}
                </p>
                {user.role === 'admin' && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FAB836]/25 text-[#1E3A2B] shrink-0">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-500 truncate mt-0.5">
                {user.email}
              </p>
            </div>

            {/* Links */}
            <div className="py-1.5 px-1.5 space-y-0.5">
              {user.role === 'admin' && (
                <Link
                  href="/admin/shipments"
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1E3A2B] hover:bg-[#1E3A2B]/8 transition-colors"
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Panel Admin RUMA</span>
                </Link>
              )}

              <Link
                href="/account"
                role="menuitem"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-[#1E3A2B] transition-colors"
              >
                <User className="w-4 h-4 shrink-0 text-gray-400" />
                <span>Akun Saya</span>
              </Link>

              <Link
                href="/track"
                role="menuitem"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-[#1E3A2B] transition-colors"
              >
                <Truck className="w-4 h-4 shrink-0 text-gray-400" />
                <span>Lacak Pesanan</span>
              </Link>
            </div>

            {/* Logout */}
            <div className="pt-1.5 mt-1 border-t border-gray-100 px-1.5">
              <button
                type="button"
                role="menuitem"
                id="header-logout-btn"
                disabled={isLoggingOut}
                onClick={async () => {
                  setIsOpen(false);
                  await onLogout();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-60"
              >
                {isLoggingOut ? (
                  <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4 shrink-0" />
                )}
                <span>{isLoggingOut ? 'Keluar...' : 'Keluar Akun'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
