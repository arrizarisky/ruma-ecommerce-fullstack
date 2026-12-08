'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArmchairRoomIcon,
  CartBagIcon,
  CatalogGridIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  FilterSlidersIcon,
  HeartIcon,
  HomeIcon,
  LayersIcon,
  LogOutIcon,
  MapPinIcon,
  MoodboardIcon,
  ScaleCompareIcon,
  SearchIcon,
  ShieldPlainIcon,
  SpinnerIcon,
  TruckDeliveryIcon,
} from '@/components/ui/RumaIcons';
import {
  MEGA_MENU_COLUMNS,
  POPULAR_CITIES,
  type NavbarUserSummary,
} from './nav-data';

interface NavbarMobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSubmitSearch: (e: FormEvent) => void;
  selectedCity: string;
  onSelectCity: (city: string) => void;
  user: NavbarUserSummary | null;
  cartCount: number;
  wishlistCount: number;
  isLoggingOut: boolean;
  onLogout: () => Promise<void>;
  onContactClick: () => void;
  onOpenDimensionFilter: () => void;
  hasActiveFilters: boolean;
}

export function NavbarMobileDrawer({
  isOpen,
  onClose,
  searchQuery,
  onSearchChange,
  onSubmitSearch,
  selectedCity,
  onSelectCity,
  user,
  cartCount,
  wishlistCount,
  isLoggingOut,
  onLogout,
  onContactClick,
  onOpenDimensionFilter,
  hasActiveFilters,
}: NavbarMobileDrawerProps) {
  const pathname = usePathname();
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

  const isHome = pathname === '/';
  const isCatalog = pathname.startsWith('/catalog');
  const isMoodboard = pathname.startsWith('/moodboard');
  const isOrders = pathname.startsWith('/track') || pathname.startsWith('/orders');
  const isAbout = pathname.startsWith('/about');
  const isBlog = pathname.startsWith('/blog');
  const isAccount = pathname.startsWith('/account');

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Dark Overlay Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onClose}
            aria-label="Tutup Menu"
          />

          {/* Sliding Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative w-full max-w-sm h-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto z-10 border-l border-[#F3F4F6]"
          >
            <div>
              {/* Drawer Header */}
              <div className="p-4 border-b border-[#F3F4F6] flex items-center justify-between bg-[#FCFBF8]">
                <Link
                  href="/"
                  onClick={onClose}
                  className="text-left focus:outline-none"
                  aria-label="Ruma. Beranda"
                >
                  <span className="font-brand font-black text-2xl tracking-tight text-[#1A241E] leading-none select-none inline-block">
                    Ruma<span className="text-[#DB9558]">.</span>
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#1A241E] hover:bg-[#F9FAFB] transition-colors cursor-pointer"
                  aria-label="Tutup Menu"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Search Bar */}
              <form
                onSubmit={(e) => {
                  onSubmitSearch(e);
                  onClose();
                }}
                className="p-3.5 border-b border-[#F3F4F6] bg-white"
              >
                <div className="relative">
                  <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" />
                  <input
                    type="text"
                    placeholder="Cari meja, lemari, sofa bed..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#F9FAFB] text-[#1A241E] rounded-xl border border-[#E5E7EB] focus:border-[#DB9558] focus:bg-white focus:outline-none"
                  />
                </div>
              </form>

              {/* Main Navigation Items */}
              <div className="p-3 space-y-1">
                <div className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider px-2 py-1">
                  Menu Utama
                </div>

                <Link
                  href="/"
                  onClick={onClose}
                  className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-all ${
                    isHome
                      ? 'bg-[#1A241E] text-white shadow-xs'
                      : 'hover:bg-[#FCFBF8] text-[#1A241E]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isHome
                          ? 'bg-white/15 text-[#DB9558]'
                          : 'bg-[#F3F4F6] text-[#1A241E]'
                      }`}
                    >
                      <HomeIcon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold leading-tight">
                        Home (Beranda)
                      </div>
                      <div
                        className={`text-[10px] ${
                          isHome ? 'text-[#D1D5DB]' : 'text-[#6B7280]'
                        }`}
                      >
                        Pengenalan, flash sale &amp; best sellers
                      </div>
                    </div>
                  </div>
                  <ChevronRightIcon
                    className={`w-4 h-4 ${
                      isHome ? 'text-white' : 'text-[#9CA3AF]'
                    }`}
                  />
                </Link>

                <Link
                  href="/catalog"
                  onClick={onClose}
                  className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-all ${
                    isCatalog
                      ? 'bg-[#1A241E] text-white shadow-xs'
                      : 'hover:bg-[#FCFBF8] text-[#1A241E]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isCatalog
                          ? 'bg-white/15 text-[#DB9558]'
                          : 'bg-[#F3F4F6] text-[#1A241E]'
                      }`}
                    >
                      <CatalogGridIcon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold leading-tight">
                        Shop (Katalog Furnitur)
                      </div>
                      <div
                        className={`text-[10px] ${
                          isCatalog ? 'text-[#D1D5DB]' : 'text-[#6B7280]'
                        }`}
                      >
                        Semua koleksi furnitur minimalis &amp; multifungsi
                      </div>
                    </div>
                  </div>
                  <ChevronRightIcon
                    className={`w-4 h-4 ${
                      isCatalog ? 'text-white' : 'text-[#9CA3AF]'
                    }`}
                  />
                </Link>

                {/* Categories Accordion */}
                <div className="border border-[#F3F4F6] rounded-xl overflow-hidden bg-[#FCFBF8]">
                  <button
                    type="button"
                    onClick={() => setIsCategoriesOpen((prev) => !prev)}
                    className="w-full p-2.5 flex items-center justify-between text-left hover:bg-[#F3F4F6] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#FFFBEB] text-[#DB9558] flex items-center justify-center shrink-0">
                        <LayersIcon className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[#1A241E] leading-tight">
                          Categories (Submenu)
                        </div>
                        <div className="text-[10px] text-[#6B7280]">
                          Home, Office &amp; Outdoor
                        </div>
                      </div>
                    </div>
                    <ChevronDownIcon
                      className={`w-4 h-4 text-[#6B7280] transition-transform ${
                        isCategoriesOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isCategoriesOpen && (
                    <div className="p-3 bg-white border-t border-[#F3F4F6] space-y-4">
                      {MEGA_MENU_COLUMNS.map((col) => (
                        <div key={col.title}>
                          <div className="text-[11px] font-bold text-[#1A241E] mb-1.5 uppercase tracking-wide">
                            {col.title}
                          </div>
                          <div className="grid grid-cols-2 gap-1">
                            {col.items.map((item) => (
                              <Link
                                key={item}
                                href={`/catalog?q=${encodeURIComponent(item)}`}
                                onClick={onClose}
                                className="text-left text-xs text-[#4B5563] hover:text-[#1A241E] py-1 px-1.5 rounded hover:bg-[#FCFBF8]"
                              >
                                • {item}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}

                      <div className="bg-[#FCF9EA] ring-1 ring-[#FDE68A] rounded-2xl p-3.5 text-center">
                        <div className="text-[10px] font-semibold text-[#DB9558] tracking-wide">
                          — Latest Offers
                        </div>
                        <div className="font-bold text-sm text-[#1A241E]">
                          15% Off on Furniture
                        </div>
                        <Link
                          href="/catalog"
                          onClick={onClose}
                          className="mt-2 text-[11px] bg-[#1A241E] text-white px-4 py-1.5 rounded-full font-bold inline-block"
                        >
                          Shop Now
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  href="/?view=rooms"
                  onClick={onClose}
                  className="w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-all hover:bg-[#FCFBF8] text-[#1A241E]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-[#FFFBEB] text-[#DB9558]">
                      <ArmchairRoomIcon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold leading-tight">
                        Shop by Room
                      </div>
                      <div className="text-[10px] text-[#6B7280]">
                        Inspirasi kamar kos &amp; apartemen studio
                      </div>
                    </div>
                  </div>
                  <ChevronRightIcon className="w-4 h-4 text-[#9CA3AF]" />
                </Link>

                <Link
                  href="/moodboard"
                  onClick={onClose}
                  className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-all ${
                    isMoodboard
                      ? 'bg-[#1A241E] text-white shadow-xs'
                      : 'hover:bg-[#FCFBF8] text-[#1A241E]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isMoodboard
                          ? 'bg-white/15 text-[#97A87A]'
                          : 'bg-[#ECFDF5] text-[#97A87A]'
                      }`}
                    >
                      <MoodboardIcon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold leading-tight">
                          Moodboard 2D
                        </span>
                        <span className="text-[9px] bg-[#97A87A] text-white px-1.5 py-0.5 rounded-full font-bold">
                          Kanvas
                        </span>
                      </div>
                      <div
                        className={`text-[10px] ${
                          isMoodboard ? 'text-[#D1D5DB]' : 'text-[#6B7280]'
                        }`}
                      >
                        Rancang tata letak ruangan interaktif
                      </div>
                    </div>
                  </div>
                  <ChevronRightIcon
                    className={`w-4 h-4 ${
                      isMoodboard ? 'text-white' : 'text-[#9CA3AF]'
                    }`}
                  />
                </Link>

                <Link
                  href="/track"
                  onClick={onClose}
                  className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-all ${
                    isOrders
                      ? 'bg-[#1A241E] text-white shadow-xs'
                      : 'hover:bg-[#FCFBF8] text-[#1A241E]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isOrders
                          ? 'bg-white/15 text-[#DB9558]'
                          : 'bg-[#FFFBEB] text-[#DB9558]'
                      }`}
                    >
                      <TruckDeliveryIcon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold leading-tight">
                        Lacak Pesanan Kargo
                      </div>
                      <div
                        className={`text-[10px] ${
                          isOrders ? 'text-[#D1D5DB]' : 'text-[#6B7280]'
                        }`}
                      >
                        Status koli gabungan &amp; live tracking
                      </div>
                    </div>
                  </div>
                  <ChevronRightIcon
                    className={`w-4 h-4 ${
                      isOrders ? 'text-white' : 'text-[#9CA3AF]'
                    }`}
                  />
                </Link>

                {/* Secondary Links */}
                <div className="pt-2 border-t border-[#F3F4F6] flex items-center justify-around text-xs font-semibold text-[#4B5563]">
                  <Link
                    href="/about"
                    onClick={onClose}
                    className={`py-1.5 px-2 transition-colors ${
                      isAbout
                        ? 'text-[#1A241E] font-bold underline underline-offset-4'
                        : 'hover:text-[#1A241E]'
                    }`}
                  >
                    About Us
                  </Link>
                  <span className="text-[#D1D5DB]">|</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onContactClick();
                    }}
                    className="py-1.5 px-2 hover:text-[#1A241E] cursor-pointer"
                  >
                    Contact Us
                  </button>
                  <span className="text-[#D1D5DB]">|</span>
                  <Link
                    href="/blog"
                    onClick={onClose}
                    className={`py-1.5 px-2 transition-colors ${
                      isBlog
                        ? 'text-[#1A241E] font-bold underline underline-offset-4'
                        : 'hover:text-[#1A241E]'
                    }`}
                  >
                    Blog
                  </Link>
                </div>

                {/* Account / Auth Section */}
                {user ? (
                  <div className="pt-2 space-y-1.5">
                    <Link
                      href="/account"
                      id="mobile-nav-account-btn"
                      onClick={onClose}
                      className={`w-full p-2.5 rounded-xl flex items-center justify-between text-left transition-all ${
                        isAccount
                          ? 'bg-[#1A241E] text-white shadow-xs'
                          : 'hover:bg-[#FCFBF8] text-[#1A241E]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs ${
                            isAccount
                              ? 'bg-[#DB9558] text-white'
                              : 'bg-[#1A241E] text-white'
                          }`}
                        >
                          {(user.firstName || user.email).charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold leading-tight truncate">
                            {user.fullName || user.firstName}
                          </div>
                          <div
                            className={`text-[10px] truncate ${
                              isAccount ? 'text-[#D1D5DB]' : 'text-[#6B7280]'
                            }`}
                          >
                            {user.email}
                          </div>
                        </div>
                      </div>
                      <ChevronRightIcon
                        className={`w-4 h-4 shrink-0 ${
                          isAccount ? 'text-white' : 'text-[#9CA3AF]'
                        }`}
                      />
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        href="/admin/shipments"
                        onClick={onClose}
                        className="w-full py-2 px-3 rounded-xl bg-[#FCF9EA] text-[#1A241E] text-xs font-bold flex items-center justify-center gap-2"
                      >
                        <ShieldPlainIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                        <span>Buka Panel Admin</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      id="mobile-nav-logout-btn"
                      disabled={isLoggingOut}
                      onClick={async () => {
                        onClose();
                        await onLogout();
                      }}
                      className="w-full py-2 px-3 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isLoggingOut ? (
                        <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <LogOutIcon className="w-3.5 h-3.5" />
                      )}
                      <span>{isLoggingOut ? 'Keluar...' : 'Keluar Akun'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="pt-2">
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/login"
                        id="mobile-nav-login-btn"
                        onClick={onClose}
                        className="py-2.5 px-4 rounded-full border border-[#E5E7EB] hover:border-[#1A241E] text-[#1A241E] font-semibold text-xs text-center transition-colors"
                      >
                        Masuk
                      </Link>
                      <Link
                        href="/register"
                        id="mobile-nav-register-btn"
                        onClick={onClose}
                        className="py-2.5 px-4 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-semibold text-xs text-center transition-colors"
                      >
                        Daftar Akun
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Tools Section */}
              <div className="p-3 border-t border-[#F3F4F6] mt-1">
                <div className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-wider px-2 mb-2">
                  Fitur Unggulan &amp; Pintasan
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDimensionFilter();
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                      hasActiveFilters
                        ? 'border-[#97A87A] bg-[#ECFDF5] text-[#1A241E]'
                        : 'border-[#E5E7EB] hover:border-[#97A87A] hover:bg-[#FCFBF8] text-[#1A241E]'
                    }`}
                  >
                    <FilterSlidersIcon className="w-4 h-4 text-[#97A87A] mb-1" />
                    <span className="text-[11px] font-semibold leading-tight whitespace-nowrap">
                      Filter Dimensi
                    </span>
                  </button>

                  <Link
                    href="/catalog"
                    onClick={onClose}
                    className="p-2.5 rounded-xl border border-[#E5E7EB] hover:border-[#1A241E] hover:bg-[#FCFBF8] flex flex-col items-center justify-center text-center transition-all text-[#1A241E]"
                  >
                    <ScaleCompareIcon className="w-4 h-4 text-[#1A241E] mb-1" />
                    <span className="text-[11px] font-semibold leading-tight whitespace-nowrap">
                      Komparasi
                    </span>
                  </Link>

                  <Link
                    href="/wishlist"
                    onClick={onClose}
                    className="p-2.5 rounded-xl border border-[#E5E7EB] hover:border-[#DB9558] hover:bg-[#FCFBF8] flex flex-col items-center justify-center text-center transition-all text-[#1A241E]"
                  >
                    <div className="relative mb-1">
                      <HeartIcon className="w-4 h-4 text-[#DB9558]" />
                      {wishlistCount > 0 && (
                        <span className="absolute -top-1 -right-2 bg-[#DB9558] text-white text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                          {wishlistCount}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold leading-tight whitespace-nowrap">
                      Wishlist
                    </span>
                  </Link>
                </div>
              </div>

              {/* Location Picker */}
              <div className="p-3.5 border-t border-[#F3F4F6] bg-[#FCFBF8]">
                <div className="flex items-center gap-2 mb-1.5">
                  <MapPinIcon className="w-4 h-4 text-[#DB9558]" />
                  <span className="text-xs font-bold text-[#1A241E]">
                    Kota Pengiriman Kargo:
                  </span>
                </div>
                <select
                  aria-label="Pilih Kota Pengiriman Kargo"
                  value={selectedCity}
                  onChange={(e) => onSelectCity(e.target.value)}
                  className="w-full bg-white border border-[#E5E7EB] rounded-xl px-3 py-2 text-xs font-medium text-[#1A241E] focus:outline-none focus:border-[#DB9558]"
                >
                  {POPULAR_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sticky Bottom Cart CTA */}
            <div className="p-3.5 border-t border-[#F3F4F6] bg-white sticky bottom-0">
              <Link
                href="/cart"
                onClick={onClose}
                className="w-full py-2.5 px-3.5 rounded-xl bg-[#1A241E] hover:bg-[#1A241E]/90 text-white flex items-center justify-between font-semibold text-xs shadow-md transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <CartBagIcon className="w-4 h-4 text-[#DB9558]" />
                  <span className="whitespace-nowrap">
                    Lihat Keranjang Belanja
                  </span>
                </div>
                <span className="bg-[#DB9558] text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                  {cartCount} item
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
